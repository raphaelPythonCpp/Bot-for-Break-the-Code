// Serveur de Break the Code (Cloudflare Pages + D1) : entrée par mot de passe et page « Améliorations ».
// Toutes les adresses passent ici (_routes.json, sans aucune exclusion : une exclusion couvre aussi « adresse/ »,
// où Pages répond avec le jeu). Sans mot de passe saisi, le site ne montre que l'écran d'entrée (entree.html) et,
// à leur adresse exacte, les règles chinoises en PDF ; le jeu reste un fichier statique.
//
//   GET    /api/idees            liste des idées, et si la personne est connectée en administrateur
//   POST   /api/idees            { texte, nom, tactile }
//   PATCH  /api/idees/<n>        { faite }                     administrateur
//   DELETE /api/idees/<n>                                      administrateur
//   POST   /api/connexion        { mdp }                        visiteur ou administrateur
//   POST   /api/deconnexion
//   POST   /api/mdp              { actuel, nouveau }           administrateur
//
// Secrets du projet Pages : CLE (32 caractères au moins) et MDP_ADMIN (mot de passe de départ ; un mot de passe
// changé depuis le site est gardé dans la table btc_mdp et le remplace).

const HOTE = 'bot-for-break-the-code.pages.dev';
const COOKIE = 'btc_session';
const DUREE = 7 * 86400;
// Le mot de passe visiteur est public (affiché sur GitHub) : il n'ouvre que ce qui peut être montré à tout le monde.
const MDP_VISITEUR = 'botforbreakthecode_visiteur';
const VISITE = 'btc_visite';
const DUREE_VISITE = 30 * 86400;
const LIBRE = '/regles_zh-CN.pdf'; // le README y renvoie directement
const LIMITE_TEXTE = 1000, LIMITE_NOM = 30, NOUVEAU_MIN = 8;
const CORPS_VISITEUR = 20000, CORPS_ADMIN = 1000000; // la base refuse de toute façon un texte de 2 Mo
const PROPOSEES = 300, FAITES = 200, GARDE = 30; // idées montrées par pile ; secondes de cache de la liste
const APPAREIL = 'btc_appareil';
// [nombre, durée en secondes] : par adresse, puis pour tout le site (les écritures gratuites de D1 sont comptées)
// [portée, nombre, durée] : « ip » et « jour » par adresse, « site » pour tout le monde
const LIMITES = { idee: [['ip', 5, 900], ['jour', 20, 86400], ['site', 200, 86400]],
  mdp: [['ip', 5, 900], ['site', 40, 3600]], connu: [['ip', 5, 900]] };

const encodeur = new TextEncoder();
const maintenant = () => Math.floor(Date.now() / 1000);

const ENTETES = { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' };
const repondre = (status, corps, entetes = {}) => new Response(JSON.stringify(corps), { status, headers: { ...ENTETES, ...entetes } });
const avecCookies = (corps, ...cookies) => {
  const h = new Headers(ENTETES);
  for (const c of cookies) h.append('set-cookie', c);
  return new Response(JSON.stringify(corps), { headers: h });
};
const erreur = (status, code, plus = {}, entetes = {}) => repondre(status, { erreur: code, ...plus }, entetes);

const base64 = octets => btoa(String.fromCharCode(...new Uint8Array(octets)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

async function hmac(env, message) {
  const cle = await crypto.subtle.importKey('raw', encodeur.encode(env.CLE), { name: 'HMAC', hash: 'SHA-256' },
    false, ['sign']);
  return base64(await crypto.subtle.sign('HMAC', cle, encodeur.encode(message)));
}

// Comparaison en temps constant de deux empreintes.
function egal(a, b) {
  let d = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// Empreinte du mot de passe administrateur en vigueur : celui changé sur le site, sinon celui de départ.
async function attendu(env) {
  const r = await env.DB.prepare("SELECT empreinte FROM btc_mdp WHERE niveau = 'admin'").first();
  return r ? r.empreinte : hmac(env, 'mdp|' + env.MDP_ADMIN);
}

const jetonRecu = request => {
  const m = new RegExp(`(?:^|;)\\s*${COOKIE}=([A-Za-z0-9_-]{43})(?:;|$)`).exec(request.headers.get('cookie') || '');
  return m ? m[1] : null;
};

async function estAdmin(request, env) {
  const jeton = jetonRecu(request);
  if (!jeton) return false;
  const r = await env.DB.prepare('SELECT fin FROM btc_sessions WHERE empreinte = ?1')
    .bind(await hmac(env, 'session|' + jeton)).first();
  return Boolean(r) && r.fin >= maintenant();
}

const cookie = (valeur, duree) => `${COOKIE}=${valeur}; Path=/api; Max-Age=${duree}; HttpOnly; Secure; SameSite=Strict`;

async function appareilConnu(request, env, empreinte) {
  const m = new RegExp(`(?:^|;)\\s*${APPAREIL}=([A-Za-z0-9_-]{22})\\.([A-Za-z0-9_-]{43})(?:;|$)`).exec(request.headers.get('cookie') || '');
  return m && egal(m[2], await hmac(env, `appareil|${m[1]}|${empreinte}`)) ? m[1] : null;
}
async function cookieAppareil(env, empreinte) {
  const id = base64(crypto.getRandomValues(new Uint8Array(16)));
  return `${APPAREIL}=${id}.${await hmac(env, `appareil|${id}|${empreinte}`)}; Path=/api; Max-Age=31536000; HttpOnly; Secure; SameSite=Strict`;
}

async function ouvrirSession(env) {
  const jeton = base64(crypto.getRandomValues(new Uint8Array(32)));
  const t = maintenant();
  await env.DB.batch([
    env.DB.prepare('DELETE FROM btc_sessions WHERE fin < ?1').bind(t),
    env.DB.prepare('INSERT INTO btc_sessions (empreinte, fin) VALUES (?1, ?2)')
      .bind(await hmac(env, 'session|' + jeton), t + DUREE),
  ]);
  return cookie(jeton, DUREE);
}

// Le droit d'entrer est un cookie signé (échéance et signature) : rien à écrire dans la base pour un visiteur.
async function cookieVisite(env) {
  const fin = maintenant() + DUREE_VISITE;
  return `${VISITE}=${fin}.${await hmac(env, 'visite|' + fin)}; Path=/; Max-Age=${DUREE_VISITE}; HttpOnly; Secure; SameSite=Lax`;
}
async function aVisite(request, env) {
  const m = new RegExp(`(?:^|;)\\s*${VISITE}=(\\d{1,12})\\.([A-Za-z0-9_-]{43})(?:;|$)`).exec(request.headers.get('cookie') || '');
  return Boolean(m) && Number(m[1]) >= maintenant() && egal(m[2], await hmac(env, 'visite|' + m[1]));
}

// Une adresse IPv6 change facilement à l'intérieur de son préfixe /64 : on limite le préfixe entier.
function prefixeIp(ip) {
  if (!ip.includes(':')) return ip;
  if (ip.includes('.')) return ip.slice(ip.lastIndexOf(':') + 1);
  const [debut, fin] = ip.split('::');
  let groupes = debut ? debut.split(':') : [];
  if (fin !== undefined) {
    const queue = fin ? fin.split(':') : [];
    groupes = [...groupes, ...Array(Math.max(0, 8 - groupes.length - queue.length)).fill('0'), ...queue];
  }
  return groupes.slice(0, 4).map(g => (parseInt(g, 16) || 0).toString(16)).join(':') + '::/64';
}

const COMPTER = 'INSERT INTO btc_essais (cle, n, debut) VALUES (?1, 1, ?2) ' +
  'ON CONFLICT(cle) DO UPDATE SET n = CASE WHEN ?2 - debut >= ?3 THEN 1 ELSE n + 1 END, ' +
  'debut = CASE WHEN ?2 - debut >= ?3 THEN ?2 ELSE debut END RETURNING n, debut';

// Compte un essai AVANT de répondre (des requêtes simultanées ne passent pas la limite). Rend les clés comptées,
// ou le nombre de secondes à attendre.
async function compter(env, request, quoi, connu = null) {
  const t = maintenant();
  const ip = prefixeIp(request.headers.get('cf-connecting-ip') || 'inconnue');
  const limites = LIMITES[connu ? 'connu' : quoi];
  const cles = limites.map(([p]) => connu ? `${quoi}|a|${connu}` : p === 'site' ? `${quoi}|*` : `${quoi}|${p === 'jour' ? 'j|' : ''}${ip}`);
  // Déjà bloqué : réponse sans rien écrire, pour qu'un flot de requêtes n'épuise pas les écritures.
  const { results } = await env.DB.prepare('SELECT cle, n, debut FROM btc_essais WHERE cle IN (SELECT value FROM json_each(?1))')
    .bind(JSON.stringify(cles)).all();
  for (const [i, [, max, fenetre]] of limites.entries()) {
    const r = results.find(x => x.cle === cles[i]);
    if (r && r.n >= max && t - r.debut < fenetre) return { attente: Math.max(1, r.debut + fenetre - t) };
  }
  await env.DB.prepare('DELETE FROM btc_essais WHERE debut < ?1').bind(t - 86400).run();
  for (const [i, [, max, fenetre]] of limites.entries()) {
    const r = await env.DB.prepare(COMPTER).bind(cles[i], t, fenetre).first();
    if (r.n > max) return { attente: Math.max(1, r.debut + fenetre - t) };
  }
  return { cles };
}

const trop = attente => erreur(429, 'trop', { attente }, { 'retry-after': String(attente) });

async function lire(request, max) {
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) return null;
  if (Number(request.headers.get('content-length') || 0) > max) return null;
  const texte = await request.text();
  if (texte.length > max) return null;
  try {
    const corps = JSON.parse(texte);
    return corps && typeof corps === 'object' ? corps : null;
  } catch {
    return null;
  }
}

// Le navigateur dit quel appareil envoie ; un iPad récent se présente comme un Mac, mais il est tactile.
function appareil(agent, tactile) {
  if (/iPhone|iPod/.test(agent)) return 'iPhone';
  if (/iPad/.test(agent) || (/Macintosh/.test(agent) && tactile)) return 'iPad';
  if (/Android/.test(agent)) return 'Android';
  if (/Windows/.test(agent)) return 'Windows';
  if (/Macintosh|Mac OS X/.test(agent)) return 'Mac';
  if (/CrOS/.test(agent)) return 'ChromeOS';
  if (/Linux|X11/.test(agent)) return 'Linux';
  return '';
}

// Caractères de contrôle et retournements de sens de lecture retirés ; les retours à la ligne restent.
const nettoyer = s => s.replace(/\r\n?/g, '\n')
  .replace(/[\u0000-\u0008\u000B-\u001F\u007F\u202A-\u202E\u2066-\u2069]/g, '').trim();

const longueur = s => [...s].length;

const idee = r => ({ id: r.id, texte: r.texte, nom: r.nom, appareil: r.appareil, cree: r.cree, faite: r.faite === 1 });

const cleListe = request => new Request(new URL('/api/idees', request.url));
const oublier = request => caches.default.delete(cleListe(request));

async function piles(env) {
  const pile = 'SELECT * FROM (SELECT * FROM btc_idees WHERE faite = ?1 ORDER BY id DESC LIMIT ?2)';
  const r = await env.DB.batch([env.DB.prepare(pile).bind(0, PROPOSEES), env.DB.prepare(pile).bind(1, FAITES)]);
  return JSON.stringify(r.flatMap(x => x.results).sort((a, b) => b.id - a.id).map(idee));
}

async function lister(request, env) {
  const admin = await estAdmin(request, env);
  let liste = null;
  const garde = admin ? null : await caches.default.match(cleListe(request));
  if (garde) liste = await garde.text();
  else {
    liste = await piles(env);
    if (!admin) await caches.default.put(cleListe(request), new Response(liste, { headers: { 'cache-control': `max-age=${GARDE}` } }));
  }
  return new Response(`{"admin":${admin},"idees":${liste}}`, { headers: ENTETES });
}

async function ajouter(request, env) {
  const admin = await estAdmin(request, env);
  // la page se croit en administrateur mais la session a pris fin : le dire, au lieu de traiter en visiteur
  if (!admin && request.headers.has('x-btc-admin')) return erreur(403, 'interdit');
  const corps = await lire(request, admin ? CORPS_ADMIN : CORPS_VISITEUR);
  if (!corps) return erreur(413, 'demande');
  if (typeof corps.texte !== 'string' || (corps.nom !== undefined && typeof corps.nom !== 'string'))
    return erreur(400, 'demande');
  let texte = nettoyer(corps.texte);
  const nom = nettoyer(corps.nom || '').replace(/\s+/g, ' ');
  if (!texte.replace(/[\p{Cf}\s]/gu, '')) return erreur(400, 'vide');
  if (!admin) {
    if (longueur(texte) > LIMITE_TEXTE || longueur(nom) > LIMITE_NOM) return erreur(400, 'long');
    const lignes = texte.replace(/\n{3,}/g, '\n\n').split('\n'); // 30 lignes au plus : une carte reste lisible
    texte = [...lignes.slice(0, 29), lignes.slice(29).join(' ')].join('\n').trim();
    const limite = await compter(env, request, 'idee');
    if (limite.attente) return trop(limite.attente);
  }
  const r = await env.DB.prepare('INSERT INTO btc_idees (texte, nom, appareil, cree) VALUES (?1, ?2, ?3, ?4) RETURNING *')
    .bind(texte, nom, appareil(request.headers.get('user-agent') || '', corps.tactile === true), maintenant()).first();
  await oublier(request);
  return repondre(201, { idee: idee(r) });
}

async function connexion(request, env) {
  const corps = await lire(request, 2000);
  if (!corps || typeof corps.mdp !== 'string' || !corps.mdp || corps.mdp.length > 200) return erreur(400, 'demande');
  // avant tout décompte : les visiteurs n'entament pas les essais réservés à l'administrateur
  if (egal(await hmac(env, 'mdp|' + corps.mdp), await hmac(env, 'mdp|' + MDP_VISITEUR)))
    return avecCookies({ admin: false }, await cookieVisite(env));
  const empreinte = await attendu(env);
  const limite = await compter(env, request, 'mdp', await appareilConnu(request, env, empreinte));
  if (limite.attente) return trop(limite.attente);
  if (!egal(await hmac(env, 'mdp|' + corps.mdp), empreinte)) return erreur(401, 'incorrect');
  // Une réussite rend son essai, sans effacer les échecs.
  await env.DB.batch(limite.cles.map(c => env.DB.prepare('UPDATE btc_essais SET n = n - 1 WHERE cle = ?1 AND n > 0').bind(c)));
  return avecCookies({ admin: true }, await cookieAppareil(env, empreinte), await ouvrirSession(env), await cookieVisite(env));
}

async function deconnexion(request, env) {
  const jeton = jetonRecu(request);
  if (jeton) await env.DB.prepare('DELETE FROM btc_sessions WHERE empreinte = ?1').bind(await hmac(env, 'session|' + jeton)).run();
  return repondre(200, { admin: false }, { 'set-cookie': cookie('', 0) });
}

async function changer(request, env) {
  if (!await estAdmin(request, env)) return erreur(403, 'interdit');
  const corps = await lire(request, 2000);
  if (!corps || typeof corps.actuel !== 'string' || typeof corps.nouveau !== 'string') return erreur(400, 'demande');
  if (corps.nouveau.length < NOUVEAU_MIN || corps.nouveau.length > 200) return erreur(400, 'court');
  if (corps.nouveau === MDP_VISITEUR) return erreur(400, 'reserve');
  const empreinte = await attendu(env);
  const limite = await compter(env, request, 'mdp', await appareilConnu(request, env, empreinte));
  if (limite.attente) return trop(limite.attente);
  if (!egal(await hmac(env, 'mdp|' + corps.actuel), empreinte)) return erreur(401, 'incorrect');
  const neuve = await hmac(env, 'mdp|' + corps.nouveau);
  // Le nouveau mot de passe ferme toutes les sessions, puis en rouvre une ici.
  await env.DB.batch([
    env.DB.prepare("INSERT INTO btc_mdp (niveau, empreinte, maj) VALUES ('admin', ?1, ?2) " +
      'ON CONFLICT(niveau) DO UPDATE SET empreinte = ?1, maj = ?2').bind(neuve, maintenant()),
    env.DB.prepare('DELETE FROM btc_sessions'),
    ...limite.cles.map(c => env.DB.prepare('UPDATE btc_essais SET n = n - 1 WHERE cle = ?1 AND n > 0').bind(c)),
  ]);
  return avecCookies({ admin: true }, await cookieAppareil(env, neuve), await ouvrirSession(env), await cookieVisite(env));
}

async function modifier(request, env, id) {
  if (!await estAdmin(request, env)) return erreur(403, 'interdit');
  if (request.method === 'DELETE') {
    const r = await env.DB.prepare('DELETE FROM btc_idees WHERE id = ?1 RETURNING id').bind(id).first();
    await oublier(request);
    return r ? repondre(200, { id: r.id }) : erreur(404, 'absente');
  }
  const corps = await lire(request, 200);
  if (!corps || typeof corps.faite !== 'boolean') return erreur(400, 'demande');
  const r = await env.DB.prepare('UPDATE btc_idees SET faite = ?2 WHERE id = ?1 RETURNING *')
    .bind(id, corps.faite ? 1 : 0).first();
  await oublier(request);
  return r ? repondre(200, { idee: idee(r) }) : erreur(404, 'absente');
}

async function api(request, env) {
  const url = new URL(request.url);
  // Seule l'adresse de production répond : les anciens déploiements restent en ligne avec leur ancien code.
  if (url.hostname !== (env.HOTE || HOTE)) return erreur(404, 'absente');
  if (!env.DB || typeof env.CLE !== 'string' || env.CLE.length < 32 || !env.MDP_ADMIN) return erreur(503, 'indisponible');
  const methode = request.method;
  if (methode !== 'GET' && request.headers.get('origin') !== url.origin) return erreur(403, 'interdit');

  const chemin = url.pathname;
  if (chemin.startsWith('/api/idees') && !await aVisite(request, env)) return erreur(403, 'ferme');
  if (chemin === '/api/idees') {
    if (methode === 'GET') return lister(request, env);
    if (methode === 'POST') return ajouter(request, env);
  }
  const m = /^\/api\/idees\/([1-9]\d{0,14})$/.exec(chemin);
  if (m && (methode === 'PATCH' || methode === 'DELETE')) return modifier(request, env, Number(m[1]));
  if (methode === 'POST') {
    if (chemin === '/api/connexion') return connexion(request, env);
    if (chemin === '/api/deconnexion') return deconnexion(request, env);
    if (chemin === '/api/mdp') return changer(request, env);
  }
  return erreur(404, 'absente');
}

// Le jeu pour qui a saisi un mot de passe, sinon l'écran d'entrée, à la même adresse.
async function page(request, env) {
  const url = new URL(request.url);
  if (url.pathname === LIBRE) return env.ASSETS.fetch(request);
  if (env.CLE && await aVisite(request, env)) {
    const r = await env.ASSETS.fetch(request);
    const h = new Headers(r.headers);
    h.set('cache-control', 'private, no-cache'); // le navigateur revérifie : il ne garde pas le jeu une fois l'accès fini
    return new Response(r.body, { status: r.status, headers: h });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') return new Response(null, { status: 405 });
  const entree = await env.ASSETS.fetch(new URL('/entree', url));
  return new Response(entree.body, { status: 200, headers: { 'content-type': 'text/html; charset=utf-8',
    'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
}

export default {
  async fetch(request, env) {
    if (!new URL(request.url).pathname.startsWith('/api/')) return page(request, env);
    try {
      return await api(request, env);
    } catch (e) {
      console.error(e);
      return erreur(500, 'panne');
    }
  },
};
