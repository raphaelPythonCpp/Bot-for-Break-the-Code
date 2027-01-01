"use strict";
// Interface de Break the Code. Les réponses, les déductions et les choix des bots viennent du code C++ (moteur).

const QUESTIONS = [null,
  "Où sont tes tuiles 0 ?", "Où sont tes tuiles 5 ?", "Où sont tes tuiles 1 ou 2 ?", "Où sont tes tuiles 3 ou 4 ?",
  "Où sont tes tuiles 6 ou 7 ?", "Où sont tes tuiles 8 ou 9 ?",
  "Combien de tes tuiles ont un chiffre noir ?", "Combien de tes tuiles ont un chiffre blanc ?",
  "Combien de tuiles paires as-tu ?", "Combien de tuiles impaires as-tu ?", "Combien de tes tuiles ont le même chiffre ?",
  "Quelle est la somme de tes tuiles ?", "Quelle est la somme de tes chiffres noirs ?",
  "Quelle est la somme de tes chiffres blancs ?", "Quelle est la somme de tes 3 tuiles les plus à gauche ?",
  "Quelle est la somme de tes 3 tuiles les plus à droite ?", "Quelle est la somme de tes tuiles centrales ?",
  "Quel est l'écart entre ton plus petit et ton plus grand chiffre ?", "Quelles tuiles voisines ont la même couleur ?",
  "Quelles tuiles voisines ont des chiffres qui se suivent ?", "Ta tuile C est-elle plus grande que 4 ?",
].map(t => t && t.replace(/ \?$/, "\u00a0?"));
const CHIFFRES = { 3: [1, 2], 4: [3, 4], 5: [6, 7], 6: [8, 9] };
const TYPES = ["Aléatoire", "Espérance", "Entropie"];
const L = "ABCDE";
const MENTION = "Vibe codé par Raphaël Garivier en utilisant Claude Sonnet 5.6 (High) de décembre 2026 à janvier 2027";
// règles officielles, sur les sites de l'éditeur (IELLO)
const REGLES = [
  ["Français", "https://iello.fr/wp-content/uploads/2019/08/BTC_rulebook_FR.pdf"],
  ["English", "https://iellogames.com/wp-content/uploads/2019/08/Break-the-Code_Rulebook_EN_Light.pdf"],
];

const reglages = {
  simulation: false, n: 4, tuilesAuto: true, piocheAuto: true, repondre: true, auto: false,
  nbParties: 1000, toursMax: 100,
  sieges: [0, 1, 2, 3].map(i => ({ nom: "", bot: i > 0, type: 2 })),
};
let ecran = "accueil";
let moteur = null;      // { n, f... } pour le nombre de joueurs en cours
let P = null;           // partie en cours
let prep = null;        // étapes avant le premier tour
let sim = null;         // simulation en cours
let confirmation = null, occupe = false, reglesOuvertes = false;

// ---------------------------------------------------------------- outils

const $ = s => document.querySelector(s);
const app = () => $("#app");
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const nomSiege = i => reglages.sieges[i].nom.trim() || `${reglages.sieges[i].bot || reglages.simulation ? "Bot" : "Joueur"} ${i + 1}`;
const bits = c => [...Array(20).keys()].filter(i => c >> i & 1);
const graine = () => crypto.getRandomValues(new Uint32Array(1))[0];

function tuile(t, classe = "") {
  if (t === "dos") return `<span class="tu dos ${classe}" title="Tuile cachée"></span>`;
  if (t === null || t < 0) return `<span class="tu inc ${classe}">?</span>`;
  const couleur = t === 10 || t === 11 ? "vert" : t % 2 ? "blanc" : "noir";
  const nom = { vert: "verte", blanc: "blanche", noir: "noire" }[couleur];
  return `<span class="tu ${couleur} ${classe}" title="${Math.floor(t / 2)} (${nom})">${Math.floor(t / 2)}</span>`;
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
  if (aPositions(q)) return decoderPositions(r, nbT).map(p => L[p]).join(" et ") || "aucune";
  if (aVoisins(q)) return [...Array(nbT - 1).keys()].filter(i => r >> i & 1).map(i => `${L[i]}–${L[i + 1]}`).join(", ") || "aucun";
  if (q === 21) return r ? "oui" : "non";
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
  if (q === null) return ["la question"];
  if (!pret(q)) return ["le chiffre"];
  if (!P.piocheAuto && !P.saisie.carte) m.push("la carte de remplacement");
  for (let i = 0; i < P.n; i++) {
    if (!repond(i) || P.bots[i]) continue;
    if (connue(i) && !P.saisie.posee) continue;
    const r = P.saisie.rep[i];
    if (r === null || !valide(r)) m.push(`la réponse de ${P.noms[i]}`);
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
    P.erreur = `Réponses incompatibles avec les précédentes. Vérifiez la saisie${P.bots[d] ? "" : " ou la question"}${
      !P.auto && P.etat.annulable ? ", ou annulez un tour précédent" : ""}.`;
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

// bandeau : à gauche ce qui concerne l'écran, au centre le nom du jeu, à droite les règles et le thème
function entete(gauche = "") {
  const t = lireTheme();
  const menu = reglesOuvertes ? `<div class="box menu">${REGLES.map(([langue, adresse]) =>
    `<a class="b" href="${adresse}" target="_blank" rel="noopener noreferrer">${langue}</a>`).join("")}</div>` : "";
  return `<header><div class="gauche">${gauche}</div><div class="br">Break the Code</div><div class="droite">
    <div class="regles"><button class="b" data-a="regles" aria-expanded="${reglesOuvertes}">Règles</button>${menu}</div><div class="th">${
    ["auto", "clair", "sombre"].map(v => `<button class="b ${t === v ? "on" : ""}" data-a="theme" data-v="${v}" aria-pressed="${t === v}">${v[0].toUpperCase() + v.slice(1)}</button>`).join("")}</div></div></header>`;
}
const contexte = texte => `<span class="contexte">${esc(texte)}</span>`;
const bouton = (texte, a, v = "", on = false, classe = "") =>
  `<button class="b ${classe} ${on ? "on" : ""}" data-a="${a}" data-v="${v}" aria-pressed="${on}">${texte}</button>`;
const interrupteur = (texte, cle, cache = false) =>
  `<button class="box opt ${cache ? "cache" : ""}" data-a="option" data-v="${cle}" aria-pressed="${reglages[cle]}" ${cache ? "disabled" : ""}><span>${texte}</span><span class="sw"></span></button>`;

function ecranAccueil() {
  const R = reglages, sim = R.simulation;
  const sieges = R.sieges.slice(0, R.n).map((s, i) => `<div class="box s">
    <div class="nom"><input data-nom="${i}" value="${esc(nomSiege(i))}" maxlength="18" aria-label="Nom du joueur ${i + 1}" autocomplete="off" spellcheck="false" style="--len:${Math.max(6, nomSiege(i).length)}"></div>
    ${sim ? "" : `<div class="g">${bouton("Humain", "humain", i, !s.bot)}${bouton("Bot", "bot", i, s.bot)}</div>`}
    <div class="niv">${s.bot || sim ? TYPES.map((t, v) => bouton(t, "niveau", `${i}-${v}`, s.type === v, "sm")).join("") : ""}</div></div>`).join("");
  const options = sim
    ? `<label class="box opt"><span>Nombre de parties (1 à 1 000 000)</span><input type="number" data-num="nbParties" min="1" max="1000000" value="${R.nbParties}"></label>
       <label class="box opt"><span>Tours au maximum par partie (15 à 1000)</span><input type="number" data-num="toursMax" min="15" max="1000" value="${R.toursMax}"></label>`
    : interrupteur("L'appli distribue les tuiles", "tuilesAuto") + interrupteur("L'appli gère les cartes Question", "piocheAuto")
      + interrupteur("Les tours avancent seuls", "auto")
      // à 2 ou 3 joueurs l'option garde sa place, invisible : rien ne bouge quand on change le nombre de joueurs
      + interrupteur("Répondre à sa propre question", "repondre", R.n !== 4);
  return entete(bouton("Partie", "mode", 0, !sim) + bouton("Simulation", "mode", 1, sim)) + `<main>
    <div class="ch"><span class="sp"></span>
      <label>Joueurs</label>${[2, 3, 4].map(n => bouton(n, "nb", n, R.n === n)).join("")}</div>
    <div class="sieges" style="--n:${R.n}">${sieges}</div>
    <div class="opts">${options}</div>
    <button class="b go lancer" data-a="lancer" ${occupe ? "disabled" : ""}>${occupe ? "Préparation…" : sim ? "Lancer la simulation" : "Commencer la partie"}</button><p class="mention">${MENTION}<small>Vibe codé : cette version web. Fait par Raphaël : le jeu en C++ (règles, déductions, bots), les idées et les demandes de modification.</small></p></main>`;
}

function ecranPreparation() {
  const e = prep.etapes[0];
  const annuler = bouton("Retour", "accueil", "", false, "go second");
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
    return entete(contexte("Main du bot")) + `<main class="prep"><div class="box"><h1>${esc(P.noms[e.i])}</h1>
      <div class="choix-tuiles">${boutons}</div>${tuiles(main, "grand")}
      <div class="act">${annuler}<button class="b go" data-a="mainBot" ${e.choix.length === P.nbT ? "" : "disabled"}>Valider la main</button></div></div></main>`;
  }
  if (e.type === "voir") {
    return entete(contexte("Tuiles de départ")) + `<main class="prep"><div class="box"><h1>${esc(P.noms[e.i])}</h1>
      <div class="grand" data-main="${e.i}">${tuiles(Array(P.nbT).fill("dos"), "grand")}</div>
      <div class="act">${annuler}<button class="b go second" data-voir="${e.i}">Maintenir pour voir</button>
      <button class="b go" data-a="suivant">Suivant</button></div></div></main>`;
  }
  const choisies = e.choix;
  return entete(contexte("Cartes sur la table")) + `<main class="prep"><div class="box"><h1>${choisies.length} carte${choisies.length > 1 ? "s" : ""} sur 6</h1>
    <div class="cartes21">${QUESTIONS.slice(1).map((t, i) => {
      const c = i + 1, rang = choisies.indexOf(c);
      return `<button class="box q ${rang >= 0 ? "sel" : ""}" data-a="carte21" data-v="${c}" aria-pressed="${rang >= 0}"><span class="no">${c}</span><p>${t}</p>${rang >= 0 ? `<span class="cons">n° ${rang + 1}</span>` : ""}</button>`;
    }).join("")}</div>
    <div class="act">${annuler}<button class="b go" data-a="cartesPosees" ${choisies.length === 6 ? "" : "disabled"}>Valider les 6 cartes</button></div></div></main>`;
}

function widget(i) {
  const q = carte(), r = P.saisie.rep[i];
  if (q === null) return `<span class="valeur">…</span>`;
  const k = (texte, v, on, classe = "") => `<button class="k ${classe} ${on ? "on" : ""}" data-a="rep" data-v="${i}:${v}" aria-pressed="${on}">${texte}</button>`;
  if (aPositions(q)) {
    const pos = r === null ? [] : decoderPositions(r, P.nbT);
    return [...L.slice(0, P.nbT)].map((l, p) => k(l, p, pos.includes(p))).join("") + k("Aucune", "x", r === 0, "mot");
  }
  if (aVoisins(q))
    return [...Array(P.nbT - 1).keys()].map(b => k(`${L[b]}–${L[b + 1]}`, b, r !== null && !!(r >> b & 1))).join("") + k("Aucun", "x", r === 0, "mot");
  if (q === 21) return k("Oui", 1, r === 1) + k("Non", 0, r === 0);
  const possibles = moteur.possibles(q, -1);
  if (q >= 12 && q <= 17) {
    const min = Math.min(...possibles), max = Math.max(...possibles);
    return `<input class="nombre ${r !== null && !possibles.includes(r) ? "faux" : ""}" data-somme="${i}" inputmode="numeric" autocomplete="off" value="${r ?? ""}" placeholder="${min} à ${max}" aria-label="Réponse de ${esc(P.noms[i])}">`;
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
  const texte = m.length ? "Il manque " + m.join(", ") : faux.length ? `Ne correspond pas à la main : ${faux.join(", ")}` : "";
  return `<small id="manque" class="${!m.length && faux.length ? "erreur" : ""}">${esc(texte)}</small>`;
}

function panneauTour() {
  const s = P.saisie, q = carte(), d = demandeur(), botDemande = P.bots[d];
  let chiffre = "";
  if (q !== null && demandeChiffre(q))
    chiffre = `<div class="rangee"><span>Chiffre demandé</span>${CHIFFRES[q].map(v =>
      `<button class="k ${s.k === v ? "on" : ""}" data-a="chiffre" data-v="${v}" aria-pressed="${s.k === v}" ${botDemande || s.posee ? "disabled" : ""}>${v}</button>`).join("")}</div>`;
  const lignes = P.noms.map((nom, i) => {
    if (!repond(i)) return `<div class="rep absent"><span class="qui"><b>${esc(nom)}</b></span><span class="saisie">pose la question</span></div>`;
    const contenu = P.bots[i]
      ? `<span class="valeur">${s.posee ? texteReponse(q, reponseBot(i), P.nbT) : "…"}</span>`
      : connue(i) && !s.posee ? `<span class="valeur">…</span>` : widget(i);
    const voir = connue(i) ? `<button class="b sm" data-voir="${i}">Voir sa main</button>` : "";
    return `<div class="rep"><span class="qui"><b>${esc(nom)}</b><small>${P.bots[i] ? `Bot · ${strategie(i)}` : connue(i) ? "Humain · prérempli" : "Humain"}</small>${voir}</span><span class="saisie">${contenu}${
      differe(i) ? `<b class="erreur ecart" role="alert">Sa main donne : ${texteReponse(q, moteur.reponseMain(i, q, s.k), P.nbT)}</b>` : ""}</span>${voir ? `<div data-main="${i}"></div>` : ""}</div>`;
  }).join("");
  const libres = QUESTIONS.map((t, c) => c).filter(c => c > 0 && !P.etat.interdites.includes(c));
  const remplacement = P.piocheAuto ? "" : `<div class="rangee"><label for="remplacement">Carte de remplacement</label>
    <select id="remplacement"><option value="">Choisir…</option>${libres.map(c => `<option value="${c}" ${s.carte === c ? "selected" : ""}>${c} · ${QUESTIONS[c]}</option>`).join("")}</select></div>`;
  const m = s.posee ? manques() : pret(q) ? [] : manques().slice(0, 1);
  return `<section class="box tour"><h2>${q === null ? `${esc(P.noms[d])} choisit une carte` : QUESTIONS[q]}</h2>${chiffre}
    <div class="reps">${lignes}</div>${remplacement}
    ${P.erreur ? `<p class="erreur" role="alert">${esc(P.erreur)}</p>` : ""}
    ${P.bloque && !botDemande && s.posee ? `<button class="b sm changer" data-a="changer">Changer de question</button>` : ""}
    <div class="valider">${avis(m)}
    ${s.posee ? `<button class="b go" id="valider" data-a="valider" ${m.length ? "disabled" : ""}>Tour suivant ↵</button>`
      : `<button class="b go" id="valider" data-a="poser" ${pret(q) ? "" : "disabled"}>Poser la question ↵</button>`}</div></section>`;
}

// pendant la partie, toutes les tuiles restent cachées : comme dans le terminal, on ne voit que les nombres de
// possibilités, et les déductions à la fin
function plateau() {
  const E = P.etat.externe;
  const lignes = P.noms.map((nom, i) => {
    return `<div class="box j ${i === demandeur() ? "demande" : ""}"><div><h3>${esc(nom)}</h3><small>${E.possibles[i]} possibilité${E.possibles[i] > 1 ? "s" : ""}</small>
      ${P.mains[i] && !P.bots[i] ? `<div><button class="b sm" data-voir="${i}" data-cible="plateau">Maintenir pour voir</button></div>` : ""}</div>
      <div data-main="plateau${i}">${tuiles(Array(P.nbT).fill("dos"))}</div></div>`;
  }).join("");
  const nbCentre = 20 - P.n * P.nbT;
  return `<section class="plateau">${lignes}<div class="box j"><div><h3>Centre</h3></div>${tuiles(Array(nbCentre).fill("dos"), nbCentre > 5 ? "pt" : "", nbCentre <= 5)}</div></section>`;
}

function tableHistorique() {
  if (!P.historique.length) return `<p class="vide">Aucun tour joué</p>`;
  return `<table><tr><th class="col">Tour</th>${P.noms.map(n => `<th>${esc(n)}</th>`).join("")}</tr>${P.historique.map(t =>
    `<tr><td rowspan="2" class="col">${t.tour}</td><td colspan="${P.n}" class="hq">${esc(P.noms[t.dem])} · ${QUESTIONS[t.q]}${demandeChiffre(t.q) ? ` → ${t.k}` : ""}</td></tr>
     <tr>${t.reps.map(r => `<td><b>${texteReponse(t.q, r, P.nbT)}</b></td>`).join("")}</tr>`).join("")}</table>`;
}

const nomObservateur = o => o.qui < 0 ? "Observateur externe" : P.noms[o.qui];
const strategie = i => TYPES[P.types >> 2 * i & 3];

function tablePossibilites() {
  return `<table><tr><th>Possibilités d'après</th>${P.noms.map(n => `<th>${esc(n)}</th>`).join("")}</tr>${
    [...P.etat.bots, P.etat.externe].map(o => `<tr><td>${esc(nomObservateur(o))}</td>${o.possibles.map(x => `<td>${x}</td>`).join("")}</tr>`).join("")}</table>`;
}

function boutonArret() {
  return bouton(confirmation ? "Confirmer l'arrêt" : "Arrêter", "arreter", "", !!confirmation, "go second arret");
}

function ecranJeu() {
  const d = demandeur(), s = P.saisie;
  const cartes = P.etat.cartes.map((c, i) => `<button class="box q ${s.index === i ? "sel" : ""}" data-a="carte" data-v="${i}" aria-pressed="${s.index === i}" ${P.bots[d] || s.posee ? "disabled" : ""}><span class="no">${c}</span><p>${QUESTIONS[c]}</p></button>`).join("");
  // « les tours avancent seuls » : comme dans le terminal, ni arrêt ni retour en arrière
  // (seul l'arrêt revient quand des réponses sont incompatibles, pour ne pas rester bloqué)
  const actions = !P.auto ? `${boutonArret()}<button class="b go second" data-a="annuler" ${P.etat.annulable ? "" : "disabled"}>Annuler le tour d'avant</button>`
    : P.bloque ? boutonArret() : "";
  return entete(contexte(`Tour ${P.etat.tour + 1} · à ${P.noms[d]}`)) + `<main class="jeu ${P.bots[d] ? "bot-demande" : ""}">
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
      o.possibles[i] === 1 ? tuiles(pos, "pt") : `<small>${o.possibles[i]} possibilités</small>`}</div>`).join("");
    return `<div class="box r ${o.fini && o.tourFin === meilleur ? "premier" : ""}"><div class="tete"><h3>${esc(nomObservateur(o))}${o.qui >= 0 && P.bots[o.qui] ? ` <small>${strategie(o.qui)}</small>` : ""}</h3>
      <span class="cons ${o.fini ? "" : "non"}">${o.fini ? `Trouvé au tour ${o.tourFin + 1}` : "Pas trouvé"}</span></div>${mains}
      <div class="main-j"><span>Centre ou incertaines</span>${tuiles(centre, "pt", false)}</div></div>`;
  }).join("");
  const trouve = P.etat.fini;
  return entete() + `<main>
    <div class="box hero"><h1>${trouve ? "Code trouvé" : "Partie arrêtée"}</h1><small>${P.historique.length} tour${P.historique.length > 1 ? "s" : ""} joué${P.historique.length > 1 ? "s" : ""}</small></div>
    <div class="rangs">${cartesRang}</div>
    <section class="box" style="padding:0;overflow:auto">${tableHistorique()}</section>
    <div class="act"><button class="b go second" data-a="accueil">Nouvelle partie</button><button class="b go" data-a="lancer">Rejouer</button></div></main>`;
}

function ecranSimulation() {
  const fini = sim.faites >= sim.total || sim.arret;
  // comme dans jeu.cpp : du meilleur au pire sur la moyenne de tours pour trouver, qui n'a jamais trouvé en dernier
  const moyenne = o => o.nbParties ? o.somme / o.nbParties : Infinity;
  const lignes = [sim.etat.externe, ...sim.etat.bots].sort((a, b) => (moyenne(a) > moyenne(b)) - (moyenne(a) < moyenne(b))).map(o => {
    const pct = sim.faites ? Math.round(100 * o.pasTerminees / sim.faites) : 0;
    const nom = o.qui < 0 ? "Observateur externe" : `${esc(nomSiege(o.qui))} <small>${TYPES[reglages.sieges[o.qui].type]}</small>`;
    return `<tr><td>${nom}</td><td><b>${o.nbParties ? (o.somme / o.nbParties).toFixed(2) : "—"}</b></td><td>${o.pasTerminees} (${pct} %)</td></tr>`;
  }).join("");
  const s = sim.duree / 1000;
  return entete(contexte("Simulation")) + `<main>
    <div class="box hero"><h1>Partie ${sim.faites.toLocaleString("fr-FR")} sur ${sim.total.toLocaleString("fr-FR")}</h1>
      <div class="barre"><i style="width:${100 * sim.faites / sim.total}%"></i></div>
      <small>${s.toFixed(1)} s${s > 0 ? ` · ${Math.round(sim.faites / s).toLocaleString("fr-FR")} parties/s` : ""} · ${reglages.n} joueurs · ${sim.toursMax} tours au maximum</small></div>
    <section class="box classement"><table><tr><th>Classement</th><th>Tours en moyenne pour trouver</th><th>N'a pas trouvé</th></tr>${sim.faites ? lignes : ""}</table></section>
    <div class="act">${fini ? `<button class="b go second" data-a="accueil">Retour</button><button class="b go" data-a="lancer">Relancer</button>`
      : `<button class="b go second" data-a="arretSim">Arrêter</button>`}</div></main>`;
}

// Met la page à jour sans recréer ce qui ne change pas : un bouton en cours de clic reste le même élément.
function ajuster(a, b) {
  if (a.nodeName !== b.nodeName) return a.replaceWith(b);
  if (a.nodeType !== 1) { if (a.nodeValue !== b.nodeValue) a.nodeValue = b.nodeValue; return; }
  for (const { name } of [...a.attributes]) if (!b.hasAttribute(name)) a.removeAttribute(name);
  for (const { name, value } of [...b.attributes]) if (a.getAttribute(name) !== value) a.setAttribute(name, value);
  ajusterEnfants(a, b);
  if (a.nodeName === "INPUT" && a.value !== (a.getAttribute("value") ?? "")) a.value = a.getAttribute("value") ?? "";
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
  page.innerHTML = { accueil: ecranAccueil, preparation: ecranPreparation, jeu: ecranJeu, fin: ecranFin, simulation: ecranSimulation }[ecran]();
  cacher();
  ajusterEnfants(app(), page);
  const h2 = $(".histo");
  if (h2) h2.scrollTop = bas ? h2.scrollHeight : haut;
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
      n: R.n, nbT: R.n === 4 ? 4 : 5, noms: bots.map((_, i) => nomSiege(i)), bots, types,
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
    rendre();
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

// ---------------------------------------------------------------- événements

const ACTIONS = {
  regles: () => { reglesOuvertes = !reglesOuvertes; },
  theme: v => { themeSession = v; try { localStorage.setItem("btc-theme", v); } catch { } appliquerTheme(); },
  mode: v => { reglages.simulation = v === "1"; },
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
const fermerRegles = () => { if (reglesOuvertes) { reglesOuvertes = false; rendre(); } };
document.addEventListener("keydown", ev => { if (ev.key === "Escape") fermerRegles(); });
document.addEventListener("click", ev => {
  // le menu des règles se ferme après un choix (le lien s'ouvre d'abord) ou au clic à côté
  if (ev.target.closest(".menu a")) setTimeout(fermerRegles, 0);
  else if (!ev.target.closest(".regles")) fermerRegles();
  // somme préremplie : un clic la sélectionne, la frappe la remplace
  const somme = ev.target.dataset?.somme;
  if (somme !== undefined && P.saisie.prerempli[+somme]) ev.target.select();
  const b = ev.target.closest("[data-a]");
  if (!b || b.disabled || occupe) return;
  const a = b.dataset.a;
  if (ev.detail <= 1) debutSerie = a;
  if (ev.detail === 2 && ["valider", "suivant", "arreter", "annuler", "mainBot", "cartesPosees"].includes(a)) return;
  if (ev.detail > 2 && debutSerie === "poser") return; // triple clic sur « Poser la question »
  ACTIONS[a](b.dataset.v);
  if (!SANS_RENDU.has(a)) rendre();
});

document.addEventListener("input", ev => {
  const e = ev.target;
  if (e.dataset.nom !== undefined) {
    reglages.sieges[+e.dataset.nom].nom = e.value;
    e.style.setProperty("--len", Math.max(6, e.value.length));
  } else if (e.dataset.num) reglages[e.dataset.num] = +e.value;
  else if (e.dataset.somme !== undefined) {
    const i = +e.dataset.somme, texte = e.value.replace(/\D/g, "");
    e.value = texte;
    P.saisie.rep[i] = texte === "" ? null : +texte;
    P.saisie.prerempli[i] = false;
    P.erreur = "";
    rendre(); // le champ en cours de frappe reste le même élément
  }
});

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
  if (ev.key !== "Enter" || ev.ctrlKey || ev.altKey || ev.metaKey) return;
  if (ev.repeat) return ev.preventDefault(); // maintenir Entrée ne valide qu'une fois
  if (ev.target.closest?.("[data-voir]")) return ev.preventDefault(); // la main se montre avec Espace seulement
  if (reglesOuvertes || (auClavier && ev.target.closest?.("button, a"))) return;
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
rendre();
