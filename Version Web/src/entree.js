// Écran d'entrée du site : mot de passe visiteur ou administrateur (textes dans langues.js).
// Le serveur ne montre que cette page tant qu'aucun mot de passe n'a été accepté.
const DEPOT = "https://github.com/raphaelPythonCpp/Bot-for-Break-the-Code#readme";
let langue = "fr", T = LANGUES.fr;
let menuOuvert = false, occupe = false, erreurRecue = null;

const $ = s => document.querySelector(s);

// le thème choisi dans les Réglages, sinon celui du système
const sombreSysteme = matchMedia("(prefers-color-scheme: dark)");
function appliquerTheme() {
  let t = "auto";
  try { t = localStorage.getItem("btc-theme") || "auto"; } catch { }
  document.documentElement.dataset.theme = t === "auto" ? (sombreSysteme.matches ? "sombre" : "clair") : t;
}
sombreSysteme.addEventListener("change", appliquerTheme);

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

function avis() {
  if (!erreurRecue) return "";
  const texte = erreurRecue.code === "incorrect" ? T.incorrect
    : erreurRecue.code === "trop" ? T.trop(Math.ceil(erreurRecue.attente / 60)) : T.injoignable;
  return `<p class="avis" role="status">${texte}</p>`;
}

// le mot de passe déjà tapé survit à un changement de langue
function rendre() {
  const tape = $("#mdp")?.value ?? "";
  const choix = Object.entries(LANGUES).map(([code, l]) =>
    `<button type="button" class="b ${code === langue ? "on" : ""}" data-a="choisirLangue" data-v="${code}" lang="${l.html}" aria-pressed="${code === langue}">${l.nom}</button>`).join("");
  const tuiles = ["noir", "blanc", "vert", "blanc", "noir"].map(c => `<span class="tu ${c}">?</span>`).join("");
  $("#app").innerHTML = `<div class="ent-langue deroulant"><button type="button" class="b" data-a="menu" aria-expanded="${menuOuvert}">${T.langue}</button>${
      menuOuvert ? `<div class="box menu">${choix}</div>` : ""}</div>
    <main class="ent"><h1 class="br">Break the Code</h1>
    <div class="ent-tuiles" aria-hidden="true">${tuiles}</div>
    <form class="box ent-form"><input class="champ" type="password" id="mdp" placeholder="${T.motDePasse}" aria-label="${T.motDePasse}" autocomplete="current-password" maxlength="200">
      <button class="b go" type="submit" ${occupe ? "disabled" : ""}>${T.entrer}</button></form>
    ${avis()}<p class="mention">${T.aideVisiteur(DEPOT)}</p></main>`;
  $("#mdp").value = tape;
}

async function entrer() {
  const mdp = $("#mdp").value;
  if (!mdp || occupe) return $("#mdp").focus();
  occupe = true;
  erreurRecue = null;
  rendre();
  try {
    const r = await fetch("/api/connexion", { method: "POST", signal: AbortSignal.timeout(15000),
      headers: { "content-type": "application/json" }, body: JSON.stringify({ mdp }) });
    if (r.ok) return location.reload(); // le serveur montre maintenant le jeu
    const d = await r.json();
    erreurRecue = { code: d.erreur, attente: d.attente };
  } catch { erreurRecue = { code: "reseau" }; }
  occupe = false;
  rendre();
  $("#mdp").select();
}

const fermerMenu = () => { if (menuOuvert) { menuOuvert = false; rendre(); } };
document.addEventListener("submit", ev => { ev.preventDefault(); entrer(); });
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]");
  if (!b) { if (!ev.target.closest(".deroulant")) fermerMenu(); return; }
  if (b.dataset.a === "menu") menuOuvert = !menuOuvert;
  else {
    menuOuvert = false;
    appliquerLangue(b.dataset.v);
    try { localStorage.setItem("btc-langue", b.dataset.v); } catch { }
  }
  rendre();
  $('[data-a="menu"]').focus();
});
document.addEventListener("keydown", ev => {
  if (ev.key !== "Escape" || !menuOuvert) return;
  fermerMenu();
  $('[data-a="menu"]').focus();
});
document.addEventListener("focusout", ev => {
  const d = ev.target.closest?.(".deroulant");
  if (menuOuvert && d && ev.relatedTarget && !d.contains(ev.relatedTarget)) fermerMenu();
});

appliquerTheme();
appliquerLangue(lireLangue());
rendre();
$("#mdp").focus();
