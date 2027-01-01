// Interface de Break the Code (textes dans langues.js). Les réponses, les déductions et les choix des bots viennent du code C++ (moteur).

const CHIFFRES = { 3: [1, 2], 4: [3, 4], 5: [6, 7], 6: [8, 9] };
const L = "ABCDE";

const reglages = {
  simulation: false, n: 4, tuilesAuto: true, piocheAuto: true, repondre: true, auto: false,
  nbParties: 1000, toursMax: 100,
  sieges: [0, 1, 2, 3].map(i => ({ nom: "", bot: i > 0, type: 2 })),
};
let langue = "fr", T = LANGUES.fr;
let ecran = "accueil";
let moteur = null;      // { n, f... } pour le nombre de joueurs en cours
let P = null;           // partie en cours
let prep = null;        // étapes avant le premier tour
let sim = null;         // simulation en cours
let confirmation = null, occupe = false;
let livreOuvert = false; // règles en chinois
let vue = ""; // « ameliorations » ou « reglages », par-dessus le jeu qui reste en l'état

// ---------------------------------------------------------------- outils

const $ = s => document.querySelector(s);
const app = () => $("#app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nomDefaut = (bot, i) => bot ? T.nomBot(i + 1) : T.nomJoueur(i + 1);
const nomSiege = i => reglages.sieges[i].nom.trim() || nomDefaut(reglages.sieges[i].bot || reglages.simulation, i);
// largeur d'un nom pour qu'il tienne dans sa case : un caractère chinois est bien plus large qu'une lettre
const largeur = nom => Math.max(6, [...nom].reduce((a, c) => a + (c.charCodeAt(0) > 0x2e7f ? 1.7 : 1), 0));
const bits = c => [...Array(20).keys()].filter(i => c >> i & 1);
const graine = () => crypto.getRandomValues(new Uint32Array(1))[0];

function tuile(t, classe = "") {
  if (t === "dos") return `<span class="tu dos ${classe}" title="${T.cachee}"></span>`;
  if (t === null || t < 0) return `<span class="tu inc ${classe}">?</span>`;
  const couleur = t === 10 || t === 11 ? "vert" : t % 2 ? "blanc" : "noir";
  return `<span class="tu ${couleur} ${classe}" title="${T.infobulle(Math.floor(t / 2), T.couleurs[couleur])}">${Math.floor(t / 2)}</span>`;
}
const tuiles = (liste, classe = "", lettres = true) =>
  `<div class="mn">${liste.map((t, k) => `<span class="pos">${tuile(t, classe)}${lettres ? `<i>${L[k]}</i>` : ""}</span>`).join("")}</div>`;

async function chargerMoteur(n) {
  if (moteur?.n === n) return moteur;
  moteur = null;
  const M = await [null, null, creerMoteur2, creerMoteur3, creerMoteur4][n]();
  const w = (nom, ret, nb) => M.cwrap(nom, ret, Array(nb).fill("number"));
  const json = f => (...a) => JSON.parse(f(...a));
  moteur = {
    n, preparer: w("preparer", null, 1), distribuer: w("distribuer", null, 0), main: w("main_joueur", "number", 1),
    oublier: w("oublier_mains", null, 0), definir: w("definir_main", "number", 2),
    commencer: w("commencer", null, 4), poser: w("poser_carte", null, 2), etat: json(w("etat", "string", 0)),
    choix: w("choix_bot", "number", 1), reponse: w("reponse_bot", "number", 3), reponseMain: w("reponse_de_main", "number", 3),
    possibles: json(w("reponses_possibles", "string", 2)), appliquer: w("appliquer_tour", "number", 8),
    annuler: w("annuler", null, 0), simDebut: w("simulation_debut", null, 1), simParties: w("simulation_parties", null, 3),
  };
  moteur.preparer(graine());
  return moteur;
}

// ---------------------------------------------------------------- réponses

const aPositions = q => q <= 6;
const aVoisins = q => q === 19 || q === 20;
const demandeChiffre = q => q >= 3 && q <= 6;

// positions <-> entier, comme dans le terminal : (posA+1)*(nbTuiles+2) + (posB+1)
const coderPositions = (pos, nbT) => ((pos[0] ?? -1) + 1) * (nbT + 2) + (pos[1] ?? -1) + 1;
const decoderPositions = (r, nbT) => [Math.floor(r / (nbT + 2)) - 1, r % (nbT + 2) - 1].filter(p => p >= 0);

function texteReponse(q, r, nbT) {
  if (r === null || r < 0) return "—";
  if (aPositions(q)) return decoderPositions(r, nbT).map(p => L[p]).join(T.et) || T.aucune;
  if (aVoisins(q)) return [...Array(nbT - 1).keys()].filter(i => r >> i & 1).map(i => `${L[i]}–${L[i + 1]}`).join(T.liste) || T.aucun;
  if (q === 21) return r ? T.oui : T.non;
  return String(r);
}

// ---------------------------------------------------------------- tour en cours

const demandeur = () => P.etat.tour % P.n;
const repond = i => !(i === demandeur() && (P.n < 4 || !P.regle));
const carte = () => P.saisie.index === null ? null : P.etat.cartes[P.saisie.index];
const pret = q => q !== null && (!demandeChiffre(q) || P.saisie.k >= 0);
const reponseBot = i => moteur.reponse(i, carte(), P.saisie.k);
// joueur humain dont le programme a distribué la main : sa réponse est connue
const connue = i => !P.bots[i] && !!P.mains[i];
const differe = i => P.saisie.posee && repond(i) && connue(i) && pret(carte()) && P.saisie.rep[i] !== null && P.saisie.rep[i] !== moteur.reponseMain(i, carte(), P.saisie.k);

// Comme dans le terminal, on s'engage sur la question avant d'entendre les réponses : « Poser la question » la fige,
// puis les réponses des bots s'affichent et celles des mains connues sont préremplies.
function poser() {
  if (!pret(carte())) return;
  P.saisie.posee = true;
  for (let i = 0; i < P.n; i++)
    if (repond(i) && connue(i) && P.saisie.rep[i] === null) {
      P.saisie.rep[i] = moteur.reponseMain(i, carte(), P.saisie.k);
      P.saisie.prerempli[i] = true;
    }
}
const valide = r => r !== null && moteur.possibles(carte(), P.saisie.k).includes(r);

function manques() {
  const q = carte(), m = [];
  if (q === null) return [T.manqueQuestion];
  if (!pret(q)) return [T.manqueChiffre];
  if (!P.piocheAuto && !P.saisie.carte) m.push(T.manqueCarte);
  for (let i = 0; i < P.n; i++) {
    if (!repond(i) || P.bots[i]) continue;
    if (connue(i) && !P.saisie.posee) continue;
    const r = P.saisie.rep[i];
    if (r === null || !valide(r)) m.push(T.manqueReponse(P.noms[i]));
  }
  return m;
}

function choisirCarte(index) {
  const s = P.saisie, q = P.etat.cartes[index];
  if (s.posee || s.index === index) return; // question posée : figée ; recliquer la carte choisie ne change rien
  s.rep = Array(P.n).fill(null);
  s.prerempli = [];
  s.index = index;
  s.k = q === 1 ? 0 : q === 2 ? 5 : -1;
}

function nouvelleSaisie() {
  P.saisie = { index: null, k: -1, rep: Array(P.n).fill(null), prerempli: [], carte: null, posee: false };
  P.erreur = "";
  const d = demandeur();
  if (P.bots[d]) {
    const c = moteur.choix(d);
    P.saisie.index = Math.floor(c / 100);
    P.saisie.k = c % 100 - 1;
    poser(); // un bot qui demande a déjà choisi
  }
}

function desarmer() {
  clearTimeout(confirmation);
  confirmation = null;
}

function validerTour() {
  if (!P.saisie.posee || manques().length) return;
  desarmer();
  const s = P.saisie, q = carte(), d = demandeur();
  const reps = [0, 1, 2, 3].map(i => i >= P.n || !repond(i) ? -1 : P.bots[i] ? reponseBot(i) : s.rep[i]);
  const bug = moteur.appliquer(s.index, q, s.k, P.piocheAuto ? 0 : s.carte, ...reps);
  if (bug) {
    P.bloque = true;
    P.erreur = true;
    return rendre();
  }
  P.bloque = false;
  P.historique.push({ tour: P.etat.tour + 1, dem: d, q, k: s.k, reps: reps.slice(0, P.n), saisie: structuredClone(s) });
  P.etat = moteur.etat();
  if (P.etat.fini) ecran = "fin";
  else nouvelleSaisie();
  rendre();
}

function annulerTour() {
  if (!P.etat.annulable) return;
  moteur.annuler();
  const t = P.historique.pop();
  P.etat = moteur.etat();
  P.saisie = t.saisie;
  // tour annulé : le joueur peut corriger sa question
  if (!P.bots[demandeur()]) P.saisie.posee = false;
  P.erreur = "";
  rendre();
}

// ---------------------------------------------------------------- écrans

const ENGRENAGE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>`;
// bandeau : à gauche ce qui concerne l'écran, au centre le nom du jeu, à droite les règles et les réglages
function entete(gauche = "") {
  // les règles s'ouvrent directement dans la langue choisie ; en chinois, résumé dans la page
  const regles = langue === "zh" ? `<button class="b" data-a="regles" aria-haspopup="dialog">${T.regles}</button>`
    : `<a class="b" href="${langue === "fr" ? PDF_FR : PDF_EN}" target="_blank" rel="noopener noreferrer" title="${T.reglesPdf}">${T.regles}</a>`;
  return `<header><div class="gauche">${gauche}</div><div class="br">Break the Code</div><div class="droite">${regles}
    <button class="b rond ${vue === "reglages" ? "on" : ""}" data-a="reglages" aria-label="${T.reglages}" title="${T.reglages}" aria-pressed="${vue === "reglages"}">${ENGRENAGE}</button></div></header>`;
}
// règles en chinois, par-dessus la page
const livre = () => `<div class="voile"><div class="box livre" role="dialog" aria-modal="true" aria-label="${REGLES_ZH.titre}" lang="zh-CN">
  <div class="tete"><h2>${REGLES_ZH.titre}</h2><button class="b" data-a="fermerLivre">${REGLES_ZH.fermer}</button></div>
  <p>${REGLES_ZH.avis}</p><p><a href="${PDF_ZH}" target="_blank" rel="noopener noreferrer">${REGLES_ZH.complet}</a></p>
  <p><a href="${PDF_EN}" target="_blank" rel="noopener noreferrer">${REGLES_ZH.officiel}</a></p>${
  REGLES_ZH.sections.map(([titre, points]) => `<h3>${titre}</h3><ul>${points.map(p => `<li>${p}</li>`).join("")}</ul>`).join("")}</div></div>`;
const contexte = texte => `<span class="contexte">${esc(texte)}</span>`;
const bouton = (texte, a, v = "", on = false, classe = "") =>
  `<button class="b ${classe} ${on ? "on" : ""}" data-a="${a}" data-v="${v}" aria-pressed="${on}">${texte}</button>`;
const interrupteur = (texte, cle, cache = false) =>
  `<button class="box opt ${cache ? "cache" : ""}" data-a="option" data-v="${cle}" aria-pressed="${reglages[cle]}" ${cache ? "disabled" : ""}><span>${texte}</span><span class="sw"></span></button>`;

function ecranAccueil() {
  const R = reglages, sim = R.simulation;
  const sieges = R.sieges.slice(0, R.n).map((s, i) => `<div class="box s">
    <div class="nom"><input data-nom="${i}" value="${esc(nomSiege(i))}" maxlength="18" aria-label="${T.champNom(i + 1)}" autocomplete="off" spellcheck="false" style="--len:${largeur(nomSiege(i))}"></div>
    ${sim ? "" : `<div class="g">${bouton(T.humain, "humain", i, !s.bot)}${bouton(T.bot, "bot", i, s.bot)}</div>`}
    <div class="niv">${s.bot || sim ? T.types.map((t, v) => bouton(t, "niveau", `${i}-${v}`, s.type === v, "sm")).join("") : ""}</div></div>`).join("");
  const options = sim
    ? `<label class="box opt"><span>${T.nbParties}</span><input type="number" data-num="nbParties" min="1" max="1000000" value="${R.nbParties}"></label>
       <label class="box opt"><span>${T.toursMax}</span><input type="number" data-num="toursMax" min="15" max="1000" value="${R.toursMax}"></label>`
    : interrupteur(T.distribue, "tuilesAuto") + interrupteur(T.gere, "piocheAuto")
      + interrupteur(T.avancent, "auto")
      // à 2 ou 3 joueurs l'option garde sa place, invisible : rien ne bouge quand on change le nombre de joueurs
      + interrupteur(T.sienne, "repondre", R.n !== 4);
  return entete(onglets()) + `<main>
    <div class="ch"><span class="sp"></span>
      <label>${T.joueurs}</label>${[2, 3, 4].map(n => bouton(n, "nb", n, R.n === n)).join("")}</div>
    <div class="sieges" style="--n:${R.n}">${sieges}</div>
    <div class="opts">${options}</div>
    <button class="b go lancer" data-a="lancer" ${occupe ? "disabled" : ""}>${occupe ? T.preparation : sim ? T.lancerSimulation : T.commencer}</button></main>`;
}

function ecranPreparation() {
  const e = prep.etapes[0];
  const annuler = bouton(T.retour, "accueil", "", false, "go second");
  if (e.type === "saisie") {
    const prises = P.mains.reduce((a, c, i) => i === e.i ? a : a | c, 0);
    const nb5 = P.mains.reduce((a, c, i) => i === e.i ? a : a + (c >> 10 & 1) + (c >> 11 & 1), 0);
    const boutons = [...Array(20).keys()].map(t => {
      const choisi = e.choix.includes(t);
      const pris = !choisi && (t >= 10 && t <= 11
        ? nb5 + e.choix.filter(x => x === 10 || x === 11).length >= 2 : prises >> t & 1);
      return `<button class="${pris ? "pris" : ""}" data-a="tuile" data-v="${t}" ${pris || (!choisi && e.choix.length >= P.nbT) ? "disabled" : ""} aria-pressed="${choisi}">${tuile(t)}</button>`;
    }).join("");
    const main = [...e.choix].sort((a, b) => a - b);
    while (main.length < P.nbT) main.push(null);
    return entete(contexte(T.mainDuBot)) + `<main class="prep"><div class="box"><h1>${esc(P.noms[e.i])}</h1>
      <div class="choix-tuiles">${boutons}</div>${tuiles(main, "grand")}
      <div class="act">${annuler}<button class="b go" data-a="mainBot" ${e.choix.length === P.nbT ? "" : "disabled"}>${T.validerMain}</button></div></div></main>`;
  }
  if (e.type === "voir") {
    return entete(contexte(T.tuilesDepart)) + `<main class="prep"><div class="box"><h1>${esc(P.noms[e.i])}</h1>
      <div class="grand" data-main="${e.i}">${tuiles(Array(P.nbT).fill("dos"), "grand")}</div>
      <div class="act">${annuler}<button class="b go second" data-voir="${e.i}">${T.maintenir}</button>
      <button class="b go" data-a="suivant">${T.suivant}</button></div></div></main>`;
  }
  const choisies = e.choix;
  return entete(contexte(T.cartesTable)) + `<main class="prep"><div class="box"><h1>${T.cartesSur6(choisies.length)}</h1>
    <div class="cartes21">${T.questions.slice(1).map((t, i) => {
      const c = i + 1, rang = choisies.indexOf(c);
      return `<button class="box q ${rang >= 0 ? "sel" : ""}" data-a="carte21" data-v="${c}" aria-pressed="${rang >= 0}"><span class="no">${c}</span><p>${t}</p>${rang >= 0 ? `<span class="cons">${T.rang(rang + 1)}</span>` : ""}</button>`;
    }).join("")}</div>
    <div class="act">${annuler}<button class="b go" data-a="cartesPosees" ${choisies.length === 6 ? "" : "disabled"}>${T.validerCartes}</button></div></div></main>`;
}

function widget(i) {
  const q = carte(), r = P.saisie.rep[i];
  if (q === null) return `<span class="valeur">…</span>`;
  const k = (texte, v, on, classe = "") => `<button class="k ${classe} ${on ? "on" : ""}" data-a="rep" data-v="${i}:${v}" aria-pressed="${on}">${texte}</button>`;
  if (aPositions(q)) {
    const pos = r === null ? [] : decoderPositions(r, P.nbT);
    return [...L.slice(0, P.nbT)].map((l, p) => k(l, p, pos.includes(p))).join("") + k(T.boutonAucune, "x", r === 0, "mot");
  }
  if (aVoisins(q))
    return [...Array(P.nbT - 1).keys()].map(b => k(`${L[b]}–${L[b + 1]}`, b, r !== null && !!(r >> b & 1))).join("") + k(T.boutonAucun, "x", r === 0, "mot");
  if (q === 21) return k(T.boutonOui, 1, r === 1) + k(T.boutonNon, 0, r === 0);
  const possibles = moteur.possibles(q, -1);
  if (q >= 12 && q <= 17) {
    const min = Math.min(...possibles), max = Math.max(...possibles);
    return `<input class="nombre ${r !== null && !possibles.includes(r) ? "faux" : ""}" data-somme="${i}" inputmode="numeric" autocomplete="off" value="${r ?? ""}" placeholder="${T.bornes(min, max)}" aria-label="${esc(T.reponseDe(P.noms[i]))}">`;
  }
  return possibles.map(v => k(v, v, r === v)).join("");
}

function saisirReponse(i, v) {
  // premier clic sur une réponse préremplie : on repart de zéro, pour que cliquer ce que le joueur annonce
  // donne exactement cette réponse (au lieu de désélectionner ce qui était déjà rempli)
  const q = carte(), s = P.saisie, r = s.prerempli[i] ? null : s.rep[i];
  s.prerempli[i] = false;
  if (aPositions(q)) {
    if (v === "x") s.rep[i] = r === 0 ? null : 0;
    else {
      const p = +v;
      let pos = r === null ? [] : decoderPositions(r, P.nbT);
      if (pos.includes(p)) pos = pos.filter(x => x !== p);
      // deux tuiles de même chiffre sont forcément voisines
      else pos = pos.length === 1 && Math.abs(pos[0] - p) === 1 ? [pos[0], p].sort() : [p];
      s.rep[i] = pos.length ? coderPositions(pos, P.nbT) : null;
    }
  } else if (aVoisins(q)) {
    const nv = v === "x" ? 0 : (r ?? 0) ^ (1 << +v);
    s.rep[i] = (v === "x" && r === 0) || (v !== "x" && nv === 0) ? null : nv;
  } else s.rep[i] = r === +v && !connue(i) ? null : +v;
}

// ligne sous les réponses : ce qui manque, sinon les réponses qui ne correspondent pas à la main
function avis(m) {
  const faux = P.noms.filter((_, i) => differe(i));
  const texte = m.length ? T.ilManque(m) : faux.length ? T.ecart(faux) : "";
  return `<small id="manque" class="${!m.length && faux.length ? "erreur" : ""}">${esc(texte)}</small>`;
}

function panneauTour() {
  const s = P.saisie, q = carte(), d = demandeur(), botDemande = P.bots[d];
  let chiffre = "";
  if (q !== null && demandeChiffre(q))
    chiffre = `<div class="rangee"><span>${T.chiffreDemande}</span>${CHIFFRES[q].map(v =>
      `<button class="k ${s.k === v ? "on" : ""}" data-a="chiffre" data-v="${v}" aria-pressed="${s.k === v}" ${botDemande || s.posee ? "disabled" : ""}>${v}</button>`).join("")}</div>`;
  const lignes = P.noms.map((nom, i) => {
    if (!repond(i)) return `<div class="rep absent"><span class="qui"><b>${esc(nom)}</b></span><span class="saisie">${T.pose}</span></div>`;
    const contenu = P.bots[i]
      ? `<span class="valeur">${s.posee ? texteReponse(q, reponseBot(i), P.nbT) : "…"}</span>`
      : connue(i) && !s.posee ? `<span class="valeur">…</span>` : widget(i);
    const voir = connue(i) ? `<button class="b sm" data-voir="${i}">${T.voirMain}</button>` : "";
    return `<div class="rep"><span class="qui"><b>${esc(nom)}</b><small>${P.bots[i] ? T.botStrategie(strategie(i)) : connue(i) ? T.prerempli : T.humain}</small>${voir}</span><span class="saisie">${contenu}${
      differe(i) ? `<b class="erreur ecart" role="alert">${T.mainDonne(texteReponse(q, moteur.reponseMain(i, q, s.k), P.nbT))}</b>` : ""}</span>${voir ? `<div data-main="${i}"></div>` : ""}</div>`;
  }).join("");
  const libres = T.questions.map((t, c) => c).filter(c => c > 0 && !P.etat.interdites.includes(c));
  const remplacement = P.piocheAuto ? "" : `<div class="rangee"><label for="remplacement">${T.remplacement}</label>
    <select id="remplacement"><option value="">${T.choisir}</option>${libres.map(c => `<option value="${c}" ${s.carte === c ? "selected" : ""}>${c} · ${T.questions[c]}</option>`).join("")}</select></div>`;
  const m = s.posee ? manques() : pret(q) ? [] : manques().slice(0, 1);
  return `<section class="box tour"><h2>${q === null ? esc(T.choisit(P.noms[d])) : T.questions[q]}</h2>${chiffre}
    <div class="reps">${lignes}</div>${remplacement}
    ${P.erreur ? `<p class="erreur" role="alert">${T.incompatible(!botDemande, !P.auto && P.etat.annulable)}</p>` : ""}
    ${P.bloque && !botDemande && s.posee ? `<button class="b sm changer" data-a="changer">${T.changer}</button>` : ""}
    <div class="valider">${avis(m)}
    ${s.posee ? `<button class="b go" id="valider" data-a="valider" ${m.length ? "disabled" : ""}>${T.tourSuivant} ↵</button>`
      : `<button class="b go" id="valider" data-a="poser" ${pret(q) ? "" : "disabled"}>${T.poser} ↵</button>`}</div></section>`;
}

// pendant la partie, toutes les tuiles restent cachées : comme dans le terminal, on ne voit que les nombres de
// possibilités, et les déductions à la fin
function plateau() {
  const E = P.etat.externe;
  const lignes = P.noms.map((nom, i) => {
    return `<div class="box j ${i === demandeur() ? "demande" : ""}"><div><h3>${esc(nom)}</h3><small>${T.possibilites(E.possibles[i])}</small>
      ${P.mains[i] && !P.bots[i] ? `<div><button class="b sm" data-voir="${i}" data-cible="plateau">${T.maintenir}</button></div>` : ""}</div>
      <div data-main="plateau${i}">${tuiles(Array(P.nbT).fill("dos"))}</div></div>`;
  }).join("");
  const nbCentre = 20 - P.n * P.nbT;
  return `<section class="plateau">${lignes}<div class="box j"><div><h3>${T.centre}</h3></div>${tuiles(Array(nbCentre).fill("dos"), nbCentre > 5 ? "pt" : "", nbCentre <= 5)}</div></section>`;
}

function tableHistorique() {
  if (!P.historique.length) return `<p class="vide">${T.aucunTour}</p>`;
  return `<table><tr><th class="col">${T.tour}</th>${P.noms.map(n => `<th>${esc(n)}</th>`).join("")}</tr>${P.historique.map(t =>
    `<tr><td rowspan="2" class="col">${t.tour}</td><td colspan="${P.n}" class="hq">${esc(P.noms[t.dem])} · ${T.questions[t.q]}${demandeChiffre(t.q) ? ` → ${t.k}` : ""}</td></tr>
     <tr>${t.reps.map(r => `<td><b>${texteReponse(t.q, r, P.nbT)}</b></td>`).join("")}</tr>`).join("")}</table>`;
}

const nomObservateur = o => o.qui < 0 ? T.externe : P.noms[o.qui];
const strategie = i => T.types[P.types >> 2 * i & 3];

function tablePossibilites() {
  return `<table><tr><th>${T.dapres}</th>${P.noms.map(n => `<th>${esc(n)}</th>`).join("")}</tr>${
    [...P.etat.bots, P.etat.externe].map(o => `<tr><td>${esc(nomObservateur(o))}</td>${o.possibles.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;
}

function boutonArret() {
  return bouton(confirmation ? T.confirmerArret : T.arreter, "arreter", "", !!confirmation, "go second arret");
}

function ecranJeu() {
  const d = demandeur(), s = P.saisie;
  const cartes = P.etat.cartes.map((c, i) => `<button class="box q ${s.index === i ? "sel" : ""}" data-a="carte" data-v="${i}" aria-pressed="${s.index === i}" ${P.bots[d] || s.posee ? "disabled" : ""}><span class="no">${c}</span><p>${T.questions[c]}</p></button>`).join("");
  // « les tours avancent seuls » : comme dans le terminal, ni arrêt ni retour en arrière
  // (seul l'arrêt revient quand des réponses sont incompatibles, pour ne pas rester bloqué)
  const actions = !P.auto ? `${boutonArret()}<button class="b go second" data-a="annuler" ${P.etat.annulable ? "" : "disabled"}>${T.annulerTour}</button>`
    : P.bloque ? boutonArret() : "";
  return entete(contexte(T.titreTour(P.etat.tour + 1, P.noms[d]))) + `<main class="jeu ${P.bots[d] ? "bot-demande" : ""}">
    <section class="cartes">${cartes}</section>${panneauTour()}${plateau()}
    <section class="box histo">${tableHistorique()}</section><section class="box poss">${tablePossibilites()}</section>
    <div class="act actions">${actions}</div></main>`;
}

function ecranFin() {
  const rangs = [P.etat.externe, ...P.etat.bots].sort((a, b) => (a.fini ? a.tourFin : 1e9) - (b.fini ? b.tourFin : 1e9));
  const meilleur = rangs[0].fini ? rangs[0].tourFin : null;
  const cartesRang = rangs.map(o => {
    const centre = bits(~o.commun & 0xfffff);
    const mains = o.positions.map((pos, i) => `<div class="main-j"><span>${esc(P.noms[i])}</span>${
      o.possibles[i] === 1 ? tuiles(pos, "pt") : `<small>${T.possibilites(o.possibles[i])}</small>`}</div>`).join("");
    return `<div class="box r ${o.fini && o.tourFin === meilleur ? "premier" : ""}"><div class="tete"><h3>${esc(nomObservateur(o))}${o.qui >= 0 && P.bots[o.qui] ? ` <small>${strategie(o.qui)}</small>` : ""}</h3>
      <span class="cons ${o.fini ? "" : "non"}">${o.fini ? T.trouveAu(o.tourFin + 1) : T.pasTrouve}</span></div>${mains}
      <div class="main-j"><span>${T.centreOu}</span>${tuiles(centre, "pt", false)}</div></div>`;
  }).join("");
  const trouve = P.etat.fini;
  return entete() + `<main class="fin">
    <div class="box hero"><h1>${trouve ? T.codeTrouve : T.arretee}</h1><small>${T.toursJoues(P.historique.length)}</small></div>
    <div class="rangs">${cartesRang}</div>
    <section class="box fin-histo">${tableHistorique()}</section>
    <div class="act"><button class="b go second" data-a="accueil">${T.nouvelle}</button><button class="b go" data-a="lancer">${T.rejouer}</button></div></main>`;
}

// virgule ou point selon la langue
const decimal = (x, n) => x.toLocaleString(T.locale, { minimumFractionDigits: n, maximumFractionDigits: n });

function ecranSimulation() {
  const fini = sim.faites >= sim.total || sim.arret;
  // comme dans jeu.cpp : du meilleur au pire sur la moyenne de tours pour trouver, qui n'a jamais trouvé en dernier
  const moyenne = o => o.nbParties ? o.somme / o.nbParties : Infinity;
  const lignes = [sim.etat.externe, ...sim.etat.bots].sort((a, b) => (moyenne(a) > moyenne(b)) - (moyenne(a) < moyenne(b))).map(o => {
    const pct = sim.faites ? Math.round(100 * o.pasTerminees / sim.faites) : 0;
    const nom = o.qui < 0 ? T.externe : `${esc(nomSiege(o.qui))} <small>${T.types[reglages.sieges[o.qui].type]}</small>`;
    return `<tr><td>${nom}</td><td><b>${o.nbParties ? decimal(o.somme / o.nbParties, 2) : "—"}</b></td><td>${o.pasTerminees} (${T.pourcent(pct)})</td></tr>`;
  }).join("");
  const s = sim.duree / 1000;
  return entete(contexte(T.simulation)) + `<main>
    <div class="box hero"><h1>${T.partieSur(sim.faites.toLocaleString(T.locale), sim.total.toLocaleString(T.locale))}</h1>
      <div class="barre"><i style="width:${100 * sim.faites / sim.total}%"></i></div>
      <small>${T.secondes(decimal(s, 1))}${s > 0 ? ` · ${T.parSeconde(Math.round(sim.faites / s).toLocaleString(T.locale))}` : ""} · ${T.nbJoueurs(reglages.n)} · ${T.auMaximum(sim.toursMax)}</small></div>
    <section class="box classement"><table><tr><th>${T.classement}</th><th>${T.toursMoyenne}</th><th>${T.aPasTrouve}</th></tr>${sim.faites ? lignes : ""}</table></section>
    <div class="act">${fini ? `<button class="b go second" data-a="accueil">${T.retour}</button><button class="b go" data-a="lancer">${T.relancer}</button>`
      : `<button class="b go second" data-a="arretSim">${T.stopper}</button>`}</div></main>`;
}

// Met la page à jour sans recréer ce qui ne change pas : un bouton en cours de clic reste le même élément.
function ajuster(a, b) {
  if (a.nodeName !== b.nodeName || a.dataset?.cle !== b.dataset?.cle) return a.replaceWith(b);
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  ajusterEnfants(a, b);
  if (a.nodeName === "INPUT" && !("libre" in a.dataset) && a.value !== (a.getAttribute("value") ?? "")) a.value = a.getAttribute("value") ?? "";
  if (a.nodeName === "TEXTAREA" && a.value !== a.defaultValue) a.value = a.defaultValue;
  if (a.nodeName === "SELECT") a.value = a.querySelector("[selected]")?.value ?? "";
}
function ajusterEnfants(a, b) {
  const anciens = [...a.childNodes], nouveaux = [...b.childNodes];
  nouveaux.forEach((n, i) => i < anciens.length ? ajuster(anciens[i], n) : a.appendChild(n));
  anciens.slice(nouveaux.length).forEach(n => n.remove());
}

function rendre() {
  const h = $(".histo");
  const bas = !h || h.scrollTop + h.clientHeight >= h.scrollHeight - 4;
  const haut = h?.scrollTop;
  const page = document.createElement("div");
  const ecrans = { accueil: ecranAccueil, preparation: ecranPreparation, jeu: ecranJeu, fin: ecranFin, simulation: ecranSimulation,
    ameliorations: ecranAmeliorations, reglages: ecranReglages };
  page.innerHTML = ecrans[vue || ecran]() + (livreOuvert ? livre() : "");
  cacher();
  ajusterEnfants(app(), page);
  // derrière les règles, la page ne reçoit ni clic ni clavier
  for (const e of app().children) e.inert = livreOuvert && !e.classList.contains("voile");
  const h2 = $(".histo");
  if (h2) h2.scrollTop = bas ? h2.scrollHeight : haut;
  grandir();
}

// ---------------------------------------------------------------- déroulement

async function lancer() {
  if (occupe) return;
  occupe = true;
  const R = reglages;
  if (ecran === "accueil") rendre();
  await new Promise(ok => setTimeout(ok, 30)); // laisser s'afficher « Préparation… »
  try {
    await chargerMoteur(R.n);
    const types = R.sieges.slice(0, R.n).reduce((a, s, i) => a | s.type << 2 * i, 0);
    if (R.simulation) return lancerSimulation(types);
    const bots = R.sieges.slice(0, R.n).map(s => s.bot);
    P = {
      n: R.n, nbT: R.n === 4 ? 4 : 5, bots, types, saisis: bots.map((_, i) => R.sieges[i].nom.trim()),
      get noms() { return this.saisis.map((nom, i) => nom || nomDefaut(this.bots[i], i)); },
      regle: R.n === 4 ? R.repondre : true, tuilesAuto: R.tuilesAuto, piocheAuto: R.piocheAuto, auto: R.auto,
      mains: Array(R.n).fill(0), historique: [], erreur: "", bloque: false,
    };
    moteur.oublier();
    const etapes = [];
    if (P.tuilesAuto) {
      moteur.distribuer();
      P.mains = P.mains.map((_, i) => moteur.main(i));
      bots.forEach((b, i) => b || etapes.push({ type: "voir", i }));
    } else bots.forEach((b, i) => b && etapes.push({ type: "saisie", i, choix: [] }));
    if (!P.piocheAuto) etapes.push({ type: "cartes", choix: [] });
    prep = { etapes };
    etapeSuivante(false);
  } finally { occupe = false; }
}

function etapeSuivante(retirer = true) {
  desarmer();
  if (retirer) prep.etapes.shift();
  if (prep.etapes.length) { ecran = "preparation"; return rendre(); }
  const masque = P.bots.reduce((a, b, i) => a | (b ? 1 << i : 0), 0);
  moteur.commencer(masque, P.types, P.regle ? 1 : 0, P.piocheAuto ? 1 : 0);
  if (prep.cartes) prep.cartes.forEach((c, i) => moteur.poser(i, c));
  P.etat = moteur.etat();
  ecran = "jeu";
  nouvelleSaisie();
  rendre();
}

function lancerSimulation(types) {
  const R = reglages;
  const total = Math.min(1e6, Math.max(1, Math.round(R.nbParties) || 1));
  const toursMax = Math.min(1000, Math.max(15, Math.round(R.toursMax) || 15));
  moteur.simDebut(types);
  R.nbParties = total;
  R.toursMax = toursMax;
  const moi = sim = { total, toursMax, faites: 0, duree: 0, arret: false, etat: moteur.etat() };
  ecran = "simulation";
  rendre();
  let lot = 1;
  const debut = performance.now();
  const avancer = () => {
    if (moi !== sim || moi.arret || ecran !== "simulation") return;
    const t = performance.now(), nb = Math.min(lot, total - moi.faites);
    moteur.simParties(moi.faites, nb, toursMax);
    moi.faites += nb;
    const ms = performance.now() - t;
    lot = Math.max(1, Math.round(nb * 150 / Math.max(ms, 1))); // environ un rafraîchissement toutes les 150 ms
    moi.duree = performance.now() - debut;
    moi.etat = moteur.etat();
    if (!vue) rendre(); // sous Améliorations ou Réglages, rien à redessiner
    if (moi.faites < total) setTimeout(avancer, 0);
  };
  setTimeout(avancer, 30);
}

// ---------------------------------------------------------------- thème

function lireTheme() {
  try { return localStorage.getItem("btc-theme") || themeSession; } catch { return themeSession; }
}
let themeSession = "auto";
const sombreSysteme = matchMedia("(prefers-color-scheme: dark)");
function appliquerTheme() {
  const t = lireTheme();
  document.documentElement.dataset.theme = t === "auto" ? (sombreSysteme.matches ? "sombre" : "clair") : t;
}
sombreSysteme.addEventListener("change", appliquerTheme);

// ---------------------------------------------------------------- langue

// au premier passage : celle du navigateur (anglais si ce n'est ni le français ni le chinois), puis le choix gardé
function lireLangue() {
  try {
    const gardee = localStorage.getItem("btc-langue");
    if (Object.hasOwn(LANGUES, gardee)) return gardee;
  } catch { }
  const nav = (navigator.language || "").toLowerCase();
  return nav.startsWith("fr") ? "fr" : nav.startsWith("zh") ? "zh" : "en";
}
function appliquerLangue(code) {
  langue = code;
  T = LANGUES[code];
  document.documentElement.lang = T.html;
}

// ---------------------------------------------------------------- améliorations et réglages

// le serveur n'existe que sur le site : ouverte en double-clic, la page le dit
const enLigne = /^https?:$/.test(location.protocol);
const SITE = "https://bot-for-break-the-code.pages.dev/";
const LIMITE_IDEE = 1000, LIMITE_NOM = 30;
const idees = { liste: null, admin: false, panne: null, occupe: false, onglet: 0, message: null, aSupprimer: 0,
  delai: null, brouillon: { texte: "", nom: "" } };
const compte = { occupe: false, message: null };
let faits = 0; // changements faits d'ici : une liste demandée avant le dernier est périmée

async function appeler(methode, chemin, corps) {
  try {
    const r = await fetch(chemin, { method: methode, signal: AbortSignal.timeout(15000),
      ...(corps && { headers: { "content-type": "application/json", ...(idees.admin && chemin === "/api/idees" && { "x-btc-admin": "1" }) }, body: JSON.stringify(corps) }) });
    const donnees = await r.json();
    return { ok: r.ok, statut: r.status, code: r.status === 413 ? "long" : donnees.erreur, attente: donnees.attente, donnees };
  } catch { return { ok: false, statut: 0, code: "reseau" }; }
}

async function charger() {
  if (!enLigne) return;
  const avant = faits;
  const r = await appeler("GET", "/api/idees");
  if (avant !== faits) return charger(); // elle ne connaît pas un changement : on la redemande
  if (r.ok) { idees.liste = r.donnees.idees; idees.admin = r.donnees.admin; }
  idees.panne = r.ok ? null : r;
  rendre();
}

// la session a pris fin (ou le mot de passe a été changé ailleurs) : on redevient visiteur
const perdu = r => { if (r.statut === 403) { idees.admin = false; r.code = "fini"; } return r; };

function message(r) {
  if (!r) return "";
  const texte = { trop: () => T.trop(Math.ceil(r.attente / 60)), incorrect: () => T.incorrect, court: () => T.court,
    long: () => T.tropLong, fini: () => T.sessionFinie, differents: () => T.differents, change: () => T.change, reserve: () => T.mdpReserve, ferme: () => T.sessionFinie }[r.code];
  return `<p class="avis ${r.code === "change" ? "bon" : ""}" role="status">${texte ? texte() : T.injoignable}</p>`;
}

async function envoyer() {
  const { texte, nom } = idees.brouillon;
  if (idees.occupe || !texte.trim()) return;
  idees.occupe = true;
  idees.message = null;
  rendre();
  const r = perdu(await appeler("POST", "/api/idees", { texte, nom, tactile: navigator.maxTouchPoints > 1 }));
  idees.occupe = false;
  faits++;
  if (r.ok) {
    idees.liste = [r.donnees.idee, ...(idees.liste ?? []).filter(i => i.id !== r.donnees.idee.id)];
    idees.brouillon.texte = "";
    idees.onglet = 0;
  } else idees.message = r;
  rendre();
}

async function changerStatut(id) {
  const x = idees.liste.find(i => i.id === id);
  if (!x || idees.occupe) return;
  idees.occupe = true;
  idees.message = null;
  const r = perdu(await appeler("PATCH", `/api/idees/${id}`, { faite: !x.faite }));
  idees.occupe = false;
  faits++;
  if (r.ok) idees.liste = idees.liste.map(i => i.id === id ? r.donnees.idee : i);
  else if (r.statut === 404) idees.liste = idees.liste.filter(i => i.id !== id);
  else idees.message = r;
  rendre();
}

// comme « Arrêter » : un second clic confirme
async function supprimer(id) {
  clearTimeout(idees.delai);
  if (idees.aSupprimer !== id) {
    idees.aSupprimer = id;
    idees.delai = setTimeout(() => { idees.aSupprimer = 0; rendre(); }, 3000);
    return;
  }
  idees.aSupprimer = 0;
  idees.message = null;
  const r = perdu(await appeler("DELETE", `/api/idees/${id}`));
  faits++;
  if (r.ok || r.statut === 404) idees.liste = idees.liste.filter(i => i.id !== id);
  else idees.message = r;
  rendre();
}

// une demande de la carte « Mot de passe » : les champs tapés restent si elle échoue
async function demander(chemin, corps, reussite) {
  if (compte.occupe) return;
  compte.occupe = true;
  compte.message = null;
  rendre();
  const r = await appeler("POST", chemin, corps);
  compte.occupe = false;
  faits++;
  if (r.ok) { idees.admin = r.donnees.admin; reussite?.(); }
  else compte.message = perdu(r);
  rendre();
}
const vider = () => { for (const c of document.querySelectorAll("[data-libre]")) c.value = ""; };

function connexion() {
  const mdp = $("#mdp")?.value;
  // le champ des Réglages est celui de l'administrateur : le mot de passe visiteur y est refusé
  if (mdp) demander("/api/connexion", { mdp }, () => { if (idees.admin) vider(); else compte.message = { code: "incorrect" }; });
}
function changerMdp() {
  const [actuel, nouveau, encore] = ["#mdp-actuel", "#mdp-nouveau", "#mdp-encore"].map(s => $(s)?.value ?? "");
  if (!actuel || !nouveau) return;
  const faute = nouveau !== encore ? "differents" : nouveau.length < 8 ? "court" : "";
  if (faute) { compte.message = { code: faute }; return rendre(); }
  demander("/api/mdp", { actuel, nouveau }, () => { vider(); compte.message = { code: "change" }; });
}

function ouvrir(nom) {
  if (vue === nom) return;
  vue = nom;
  compte.message = idees.message = null;
  idees.aSupprimer = 0;
  scrollTo(0, 0);
  if (nom) charger();
}

const onglets = () => bouton(T.partie, "mode", 0, !vue && !reglages.simulation)
  + bouton(T.simulation, "mode", 1, !vue && reglages.simulation);
// depuis une partie ou une simulation, « Retour » y revient sans rien perdre
const gaucheVue = () => ecran === "accueil" ? onglets() : `<button class="b" data-a="jeu">‹ ${T.retour}</button>`;

const compteur = () => idees.admin ? T.sansLimite : `${idees.brouillon.texte.length} / ${LIMITE_IDEE}`;
// la case d'idée suit la hauteur du texte
function grandir() {
  const z = $("#texte");
  if (!z) return;
  z.style.height = "auto";
  z.style.height = `${z.scrollHeight + z.offsetHeight - z.clientHeight}px`;
}
function noter(champ) {
  idees.brouillon[champ.dataset.brouillon] = champ.value;
  if (champ.dataset.brouillon !== "texte") return;
  $("#cpt").textContent = compteur();
  $("#envoyer").disabled = !champ.value.trim() || idees.occupe;
  grandir();
}

function carteIdee(x) {
  const date = new Date(x.cree * 1000).toLocaleDateString(T.locale, { day: "numeric", month: "short", year: "numeric" });
  const admin = idees.admin ? `<span class="am-adm">
    <button class="b sm ${x.faite ? "" : "on"}" data-a="statut" data-v="${x.id}">${x.faite ? `↩ ${T.remettre}` : `✓ ${T.marquerFaite}`}</button>
    <button class="b sm am-sup" data-a="supprimer" data-v="${x.id}">${idees.aSupprimer === x.id ? T.confirmerSuppression : T.supprimer}</button></span>` : "";
  return `<article class="box q am-idee" data-cle="idee-${x.id}"><span class="no">${x.id}</span><div class="am-corps"><p>${esc(x.texte)}</p>
    <small><b>${esc(x.nom || T.anonyme)}</b> · ${date}${x.appareil ? ` · ${esc(x.appareil)}` : ""}</small>${admin}</div></article>`;
}

function ecranAmeliorations() {
  const tete = entete(gaucheVue());
  if (!enLigne) return tete + `<main class="am" data-cle="ameliorations"><div class="box am-seule"><p>${T.horsLigne}</p><a class="b" href="${SITE}">${SITE}</a></div></main>`;
  const { texte, nom } = idees.brouillon, admin = idees.admin;
  const saisie = `<div class="box am-saisie">
    <input class="champ am-nom" data-brouillon="nom" data-entree="envoyer" value="${esc(nom)}" placeholder="${T.anonyme}" aria-label="${T.tonNom}" ${admin ? "" : `maxlength="${LIMITE_NOM}"`} autocomplete="nickname">
    <textarea class="champ am-texte" id="texte" data-brouillon="texte" rows="2" placeholder="${T.tonIdee}" aria-label="${T.tonIdee}" ${admin ? "" : `maxlength="${LIMITE_IDEE}"`}>\n${esc(texte)}</textarea>
    <span class="am-cpt" id="cpt">${compteur()}</span>
    <button class="b go" id="envoyer" data-a="envoyer" ${texte.trim() && !idees.occupe ? "" : "disabled"}>${T.envoyer}</button></div>${message(idees.message)}`;
  let corps;
  if (idees.liste === null) corps = idees.panne
    ? `<div class="box am-seule">${message(idees.panne)}<button class="b" data-a="recharger">${T.reessayer}</button></div>`
    : `<div class="box am-seule"><p>${T.chargement}</p></div>`;
  else {
    const piles = [idees.liste.filter(x => !x.faite), idees.liste.filter(x => x.faite)];
    const titres = [`${T.proposees} · ${piles[0].length}`, `✓ ${T.faites} · ${piles[1].length}`];
    corps = `<div class="am-choix">${titres.map((t, i) => bouton(t, "onglet", i, idees.onglet === i)).join("")}</div>
      <div class="am-piles" data-onglet="${idees.onglet}">${piles.map((p, i) => `<section class="am-pile"><h2>${titres[i]}</h2>${
        p.map(carteIdee).join("") || `<p class="am-rien">${i ? T.aucuneFaite : T.aucuneIdee}</p>`}</section>`).join("")}</div>`;
  }
  return tete + `<main class="am" data-cle="ameliorations">${saisie}${corps}</main>`;
}

function carteMdp() {
  if (!enLigne) return `<p>${T.horsLigne}</p><a class="b" href="${SITE}">${SITE}</a>`;
  if (idees.liste === null) return idees.panne
    ? `${message(idees.panne)}<button class="b" data-a="recharger">${T.reessayer}</button>` : `<p>${T.chargement}</p>`;
  const champ = (id, texte, auto, action) => `<input class="champ" type="password" id="${id}" data-libre data-entree="${action}" placeholder="${texte}" aria-label="${texte}" autocomplete="${auto}" maxlength="200">`;
  const occupe = compte.occupe ? "disabled" : "";
  if (!idees.admin) return `<div class="rg-mdp" data-cle="visiteur"><p>${T.connecteVisiteur}</p>
    <div class="rg-ligne">${champ("mdp", T.mdpAdmin, "current-password", "connexion")}<button class="b go second" data-a="connexion" ${occupe}>${T.entrer}</button></div>
    ${message(compte.message)}</div>`;
  return `<div class="rg-mdp" data-cle="admin"><div class="rg-qui"><p>${T.connecteAdmin}</p><button class="b sm" data-a="deconnexion">${T.quitter}</button></div>
    <h3>${T.changerMotDePasse}</h3>${champ("mdp-actuel", T.mdpActuel, "current-password", "changerMdp")}${
    champ("mdp-nouveau", T.mdpNouveau, "new-password", "changerMdp")}${champ("mdp-encore", T.mdpEncore, "new-password", "changerMdp")}
    <button class="b go second" data-a="changerMdp" ${occupe}>${T.modifier}</button>${message(compte.message)}</div>`;
}

function ecranReglages() {
  const t = lireTheme();
  const bloc = (titre, contenu) => `<section class="box rg-bloc"><h2>${titre}</h2>${contenu}</section>`;
  const langues = Object.entries(LANGUES).map(([code, l]) =>
    `<button class="b ${code === langue ? "on" : ""}" data-a="choisirLangue" data-v="${code}" lang="${l.html}" aria-pressed="${code === langue}">${l.nom}</button>`).join("");
  return entete(gaucheVue()) + `<main class="rg" data-cle="reglages">${bloc(T.motDePasse, carteMdp())}
    ${bloc(T.langue, `<div class="rg-choix">${langues}</div>`)}
    ${bloc(T.theme, `<div class="rg-choix">${["auto", "clair", "sombre"].map(v => bouton(T.themes[v], "theme", v, t === v)).join("")}</div>`)}
    <button class="box rg-lien" data-a="ameliorations"><span>${T.ameliorations}</span><i>${T.voir} →</i></button>
    <p class="mention">${T.mention}<br>${T.mentionVibe}<br>${T.mentionRaphael}</p></main>`;
}

// ---------------------------------------------------------------- événements

const ACTIONS = {
  regles: () => { livreOuvert = true; },
  fermerLivre: () => { livreOuvert = false; },
  reglages: () => ouvrir(vue === "reglages" ? "" : "reglages"),
  ameliorations: () => ouvrir("ameliorations"),
  jeu: () => ouvrir(""),
  // accès fini (cookie disparu) : seul un rechargement ramène à l'écran d'entrée
  recharger: () => { if (idees.panne?.code === "ferme") return location.reload(); idees.panne = null; charger(); },
  onglet: v => { idees.onglet = +v; },
  envoyer: () => envoyer(),
  statut: v => changerStatut(+v),
  supprimer: v => supprimer(+v),
  connexion: () => connexion(),
  deconnexion: () => demander("/api/deconnexion"),
  changerMdp: () => changerMdp(),
  choisirLangue: v => {
    appliquerLangue(v);
    try { localStorage.setItem("btc-langue", v); } catch { }
  },
  theme: v => { themeSession = v; try { localStorage.setItem("btc-theme", v); } catch { } appliquerTheme(); },
  mode: v => { ouvrir(""); reglages.simulation = v === "1"; },
  nb: v => { reglages.n = +v; },
  humain: v => { reglages.sieges[+v].bot = false; },
  bot: v => { reglages.sieges[+v].bot = true; },
  niveau: v => { const [i, t] = v.split("-").map(Number); reglages.sieges[i].type = t; },
  option: v => { reglages[v] = !reglages[v]; },
  accueil: () => { if (sim) sim.arret = true; ecran = "accueil"; },
  tuile: v => {
    const e = prep.etapes[0], t = +v;
    if (e.choix.includes(t)) e.choix = e.choix.filter(x => x !== t);
    else e.choix.push(t);
  },
  carte21: v => {
    const e = prep.etapes[0], c = +v;
    if (e.choix.includes(c)) e.choix = e.choix.filter(x => x !== c);
    else if (e.choix.length < 6) e.choix.push(c);
  },
  mainBot: () => {
    const e = prep.etapes[0];
    // une main avec un seul 5 utilise toujours la première tuile verte
    let choix = [...e.choix];
    if (choix.includes(11) && !choix.includes(10)) choix = choix.map(t => t === 11 ? 10 : t);
    const c = choix.reduce((a, t) => a | 1 << t, 0);
    if (moteur.definir(e.i, c)) { P.mains[e.i] = c; etapeSuivante(); }
  },
  cartesPosees: () => { prep.cartes = prep.etapes[0].choix; etapeSuivante(); },
  suivant: () => etapeSuivante(),
  carte: v => { if (!P.bots[demandeur()]) { choisirCarte(+v); P.erreur = ""; } },
  poser: () => poser(),
  // après des réponses incompatibles, la question elle-même peut être fausse : comme « -1 » dans le terminal
  changer: () => {
    Object.assign(P.saisie, { posee: false, rep: Array(P.n).fill(null), prerempli: [] });
    P.erreur = "";
  },
  chiffre: v => {
    const s = P.saisie;
    if (s.posee || s.k === +v) return;
    s.k = +v;
    s.rep = Array(P.n).fill(null); // les réponses déjà saisies portaient sur l'autre chiffre
    s.prerempli = [];
    P.erreur = "";
  },
  rep: v => { const [i, x] = v.split(":"); saisirReponse(+i, x); P.erreur = ""; },
  valider: () => validerTour(),
  annuler: () => annulerTour(),
  arreter: () => {
    if (!confirmation) { confirmation = setTimeout(() => { confirmation = null; rendre(); }, 3000); return; }
    desarmer(); ecran = "fin";
  },
  arretSim: () => { sim.arret = true; document.activeElement?.blur(); },
  lancer: () => lancer(),
};
// ces actions affichent elles-mêmes le résultat
const SANS_RENDU = new Set(["lancer", "valider", "annuler", "mainBot", "cartesPosees", "suivant"]);

let debutSerie = null; // action du premier clic d'une série de clics rapprochés
let appuiSurVoile = false, relacheSurVoile = false;
document.addEventListener("pointerdown", ev => { appuiSurVoile = ev.target.classList.contains("voile"); });
document.addEventListener("pointerup", ev => { relacheSurVoile = ev.target.classList.contains("voile"); });
function fermerLivre() {
  if (!livreOuvert) return;
  livreOuvert = false;
  rendre();
  $('header [data-a="regles"]')?.focus();
}
document.addEventListener("keydown", ev => { if (ev.key === "Escape") fermerLivre(); });
document.addEventListener("click", ev => {
  // les règles se ferment au clic à côté
  if (ev.target.classList.contains("voile")) { if (ev.detail <= 1 && appuiSurVoile && relacheSurVoile) fermerLivre(); return; }
  // somme préremplie : un clic la sélectionne, la frappe la remplace
  const somme = ev.target.dataset?.somme;
  if (somme !== undefined && P.saisie.prerempli[+somme]) ev.target.select();
  const b = ev.target.closest("[data-a]");
  if (!b || b.disabled || occupe) return;
  const a = b.dataset.a;
  if (ev.detail <= 1) debutSerie = a;
  if (ev.detail === 2 && ["valider", "suivant", "arreter", "annuler", "mainBot", "cartesPosees", "supprimer", "statut"].includes(a)) return;
  if (ev.detail > 2 && debutSerie === "poser") return; // triple clic sur « Poser la question »
  ACTIONS[a](b.dataset.v);
  if (!SANS_RENDU.has(a)) rendre();
  if (a === "regles") $(".livre button")?.focus();
  if (a === "fermerLivre") $('header [data-a="regles"]')?.focus();
});

// un nom tient dans sa case : 18 lettres, ou une dizaine de caractères chinois
function couper(nom) {
  while (largeur(nom) > 18) nom = [...nom].slice(0, -1).join("");
  return nom;
}
function saisir(e) {
  if (e.dataset.nom !== undefined) {
    const nom = couper(e.value);
    if (nom !== e.value) e.value = nom;
    reglages.sieges[+e.dataset.nom].nom = nom;
    e.style.setProperty("--len", largeur(e.value));
  } else if (e.dataset.num) reglages[e.dataset.num] = +e.value;
  else if (e.dataset.somme !== undefined) {
    const i = +e.dataset.somme, texte = e.value.normalize("NFKC").replace(/\D/g, "");
    e.value = texte;
    P.saisie.rep[i] = texte === "" ? null : +texte;
    P.saisie.prerempli[i] = false;
    P.erreur = "";
    rendre(); // le champ en cours de frappe reste le même élément
  }
}
// pendant la composition d'un caractère chinois, on ne réécrit pas le champ
document.addEventListener("input", ev => {
  // une idée en cours de frappe est notée même pendant la composition d'un caractère : rien ne l'efface
  if (ev.target.dataset.brouillon) noter(ev.target);
  else if (!ev.isComposing) saisir(ev.target);
});
document.addEventListener("compositionend", ev => { if (!ev.target.dataset.brouillon) saisir(ev.target); });

document.addEventListener("change", ev => {
  if (ev.target.id === "remplacement") { P.saisie.carte = +ev.target.value || null; P.erreur = ""; rendre(); }
  else if (ev.target.dataset.num) {
    const k = ev.target.dataset.num, [min, max] = k === "nbParties" ? [1, 1e6] : [15, 1000];
    reglages[k] = Math.min(max, Math.max(min, Math.round(reglages[k]) || min));
    rendre();
  }
  else if (ev.target.dataset.nom !== undefined && !ev.target.value.trim()) rendre();
});

// Entrée valide le choix en cours (le bouton vert de l'écran), même si le dernier bouton cliqué a encore le focus.
// En naviguant avec Tab, Entrée garde son rôle habituel : activer le bouton visé.
let auClavier = false;
document.addEventListener("pointerdown", () => { auClavier = false; }, true);
document.addEventListener("keydown", ev => {
  if (ev.key === "Tab") auClavier = true;
  // pendant la saisie d'un nom en chinois, Entrée choisit les caractères : on la laisse faire
  if (ev.isComposing || ev.keyCode === 229 || ev.key !== "Enter" || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  if (ev.repeat) return ev.preventDefault(); // maintenir Entrée ne valide qu'une fois
  if (ev.target.closest?.("[data-voir]")) return ev.preventDefault(); // la main se montre avec Espace seulement
  if (livreOuvert || (auClavier && ev.target.closest?.("button, a"))) return;
  // Améliorations et Réglages : le jeu derrière ne reçoit pas Entrée ; dans la case d'idée, elle va à la ligne
  if (vue) {
    if (ev.target.matches?.("textarea")) return;
    ev.preventDefault();
    const action = ev.target.dataset?.entree;
    if (action) { ACTIONS[action](); rendre(); }
    return;
  }
  ev.preventDefault();
  if (ecran === "fin" || ecran === "simulation") return; // pas de relance ni de retour par mégarde
  // à l'accueil, Entrée termine la saisie d'un champ sans lancer la partie
  if (ecran === "accueil" && ev.target.matches?.("input")) return ev.target.blur();
  $(".b.go:not(.second)")?.click();
});

// « Maintenir pour voir » : la main n'est affichée que tant que le bouton est enfoncé
let cachee = null;
function montrer(b) {
  cacher();
  const i = +b.dataset.voir;
  const zone = b.dataset.cible === "plateau" ? $(`[data-main="plateau${i}"]`)
    : [...document.querySelectorAll(`[data-main="${i}"]`)][0];
  if (!zone) return;
  cachee = { zone, html: zone.innerHTML };
  zone.innerHTML = tuiles(bits(P.mains[i]), zone.classList.contains("grand") ? "grand" : zone.closest(".tour") ? "pt" : "");
}
function cacher() {
  if (cachee) cachee.zone.innerHTML = cachee.html;
  cachee = null;
}
document.addEventListener("pointerdown", ev => { const b = ev.target.closest("[data-voir]"); if (b) { b.setPointerCapture?.(ev.pointerId); montrer(b); } });
for (const fin of ["pointerup", "pointercancel"]) document.addEventListener(fin, cacher);
addEventListener("blur", cacher);
document.addEventListener("contextmenu", ev => { if (ev.target.closest("[data-voir]")) ev.preventDefault(); });
document.addEventListener("keydown", ev => {
  const b = ev.target.closest?.("[data-voir]");
  if (b && ev.key === " ") { ev.preventDefault(); if (!ev.repeat) montrer(b); }
});
document.addEventListener("keyup", ev => { if (ev.key === " ") cacher(); });
// un nom par défaut est sélectionné d'un clic : la frappe le remplace
document.addEventListener("focusin", ev => {
  const i = ev.target.dataset?.nom;
  if (i !== undefined && !reglages.sieges[+i].nom.trim()) setTimeout(() => ev.target.select(), 0);
});

appliquerTheme();
appliquerLangue(lireLangue());
try { sessionStorage.removeItem("btc-entree"); } catch { } // entré : voir entree.js
rendre();
addEventListener("resize", grandir);
