// Écran d'entrée du site : mot de passe visiteur ou administrateur (textes dans langues.js).
// Le serveur ne montre que cette page tant qu'aucun mot de passe n'a été accepté.
const DEPOT = "https://github.com/raphaelPythonCpp/Bot-for-Break-the-Code#readme";
let langue = "fr", T = LANGUES.fr;
let occupe = false, erreurRecue = null;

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

// La page est construite une fois, puis seuls ses textes changent : un redessin complet ferait perdre le clic en
// cours et la saisie, et un lecteur d'écran n'annonce l'erreur que si sa case existe avant elle.
function construire() {
  const tuiles = ["noir", "blanc", "vert", "blanc", "noir"].map(c => `<span class="tu ${c}">?</span>`).join("");
  $("#app").innerHTML = `<div class="ent-langue deroulant"><button type="button" class="b" data-a="menu" aria-expanded="false"></button></div>
    <main class="ent"><h1 class="br">Break the Code</h1>
    <div class="ent-tuiles" aria-hidden="true">${tuiles}</div>
    <form class="box ent-form"><input class="champ" type="password" id="mdp" autocomplete="current-password" maxlength="200" aria-describedby="avis">
      <button class="b go" type="submit"></button></form>
    <div class="ent-avis" id="avis" role="status"></div><p class="mention"></p></main>`;
}

function texteErreur() {
  if (!erreurRecue) return "";
  if (erreurRecue.code === "incorrect") return T.incorrect;
  if (erreurRecue.code === "trop") return T.trop(Math.ceil(erreurRecue.attente / 60));
  return erreurRecue.code === "cookie" ? T.sansCookie : T.injoignable;
}

function rendre() {
  $('[data-a="menu"]').textContent = T.langue;
  $("#mdp").placeholder = T.motDePasse;
  $("#mdp").setAttribute("aria-label", T.motDePasse);
  $(".ent-form .go").textContent = T.entrer;
  $(".ent .mention").innerHTML = T.aideVisiteur(DEPOT);
  montrerAvis();
}
function montrerAvis() {
  const texte = texteErreur();
  $("#avis").innerHTML = texte ? `<p class="avis">${texte}</p>` : "";
}

function ouvrirMenu() {
  const choix = Object.entries(LANGUES).map(([code, l]) =>
    `<button type="button" class="b ${code === langue ? "on" : ""}" data-a="choisirLangue" data-v="${code}" lang="${l.html}" aria-pressed="${code === langue}">${l.nom}</button>`).join("");
  $(".deroulant").insertAdjacentHTML("beforeend", `<div class="box menu">${choix}</div>`);
  $('[data-a="menu"]').setAttribute("aria-expanded", "true");
}
function fermerMenu() {
  $(".menu")?.remove();
  $('[data-a="menu"]').setAttribute("aria-expanded", "false");
}

async function entrer() {
  const mdp = $("#mdp").value;
  if (!mdp || occupe) return $("#mdp").focus();
  occupe = true;
  erreurRecue = null;
  montrerAvis();
  $(".ent-form .go").disabled = true;
  try {
    const r = await fetch("/api/connexion", { method: "POST", signal: AbortSignal.timeout(15000),
      headers: { "content-type": "application/json" }, body: JSON.stringify({ mdp }) });
    if (r.ok) {
      // si cette page revient malgré la réussite, c'est que le cookie n'a pas été gardé
      try { sessionStorage.setItem("btc-entree", "1"); } catch { }
      return location.reload(); // le serveur montre maintenant le jeu
    }
    const d = await r.json();
    erreurRecue = { code: d.erreur, attente: d.attente };
  } catch { erreurRecue = { code: "reseau" }; }
  occupe = false;
  $(".ent-form .go").disabled = false;
  montrerAvis();
  $("#mdp").select();
}

document.addEventListener("submit", ev => { ev.preventDefault(); entrer(); });
document.addEventListener("click", ev => {
  const b = ev.target.closest("[data-a]");
  if (!b) { if (!ev.target.closest(".deroulant")) fermerMenu(); return; }
  if (b.dataset.a === "menu") return $(".menu") ? fermerMenu() : ouvrirMenu();
  appliquerLangue(b.dataset.v);
  try { localStorage.setItem("btc-langue", b.dataset.v); } catch { }
  fermerMenu();
  rendre();
  $('[data-a="menu"]').focus();
});
document.addEventListener("keydown", ev => {
  if (ev.key !== "Escape" || !$(".menu")) return;
  fermerMenu();
  $('[data-a="menu"]').focus();
});
document.addEventListener("focusout", ev => {
  const d = ev.target.closest?.(".deroulant");
  if (d && ev.relatedTarget && !d.contains(ev.relatedTarget)) fermerMenu();
});

appliquerTheme();
appliquerLangue(lireLangue());
construire();
try {
  if (sessionStorage.getItem("btc-entree")) erreurRecue = { code: "cookie" };
  sessionStorage.removeItem("btc-entree");
} catch { }
rendre();
$("#mdp").focus();
