"use strict";
// Tous les textes de l'interface : français, anglais (Royaume-Uni), chinois mandarin simplifié.
// Les trois entrées ont les mêmes clés. Les questions anglaises suivent celles de questions.h.

// règles officielles, sur les sites de l'éditeur (IELLO) ; il n'en existe pas en chinois : le site en propose une
// traduction non officielle (regles_zh-CN.pdf, fabriquée par faire_regles.py)
const PDF_FR = "https://iello.fr/wp-content/uploads/2019/08/BTC_rulebook_FR.pdf";
const PDF_EN = "https://iellogames.com/wp-content/uploads/2019/08/Break-the-Code_Rulebook_EN_Light.pdf";
const PDF_ZH = "https://bot-for-break-the-code.pages.dev/regles_zh-CN.pdf";

const LANGUES = {
  fr: {
    nom: "Français", html: "fr", locale: "fr-FR",
    questions: [null,
      "Où sont tes tuiles 0 ?", "Où sont tes tuiles 5 ?", "Où sont tes tuiles 1 ou 2 ?", "Où sont tes tuiles 3 ou 4 ?",
      "Où sont tes tuiles 6 ou 7 ?", "Où sont tes tuiles 8 ou 9 ?",
      "Combien de tes tuiles ont un chiffre noir ?", "Combien de tes tuiles ont un chiffre blanc ?",
      "Combien de tuiles paires as-tu ?", "Combien de tuiles impaires as-tu ?", "Combien de tes tuiles ont le même chiffre ?",
      "Quelle est la somme de tes tuiles ?", "Quelle est la somme de tes chiffres noirs ?",
      "Quelle est la somme de tes chiffres blancs ?", "Quelle est la somme de tes 3 tuiles les plus à gauche ?",
      "Quelle est la somme de tes 3 tuiles les plus à droite ?", "Quelle est la somme de tes tuiles centrales ?",
      "Quel est l'écart entre ton plus petit et ton plus grand chiffre ?", "Quelles tuiles voisines ont la même couleur ?",
      "Quelles tuiles voisines ont des chiffres qui se suivent ?", "Ta tuile C est-elle (strictement) plus grande que 4 ?",
    ].map(t => t && t.replace(/ \?$/, "\u00a0?")),

    // bandeau
    regles: "Règles", reglesPdf: "Règles officielles (IELLO), PDF de 10,5 Mo", langue: "Langue", theme: "Thème", themes: { auto: "Auto", clair: "Clair", sombre: "Sombre" },

    // accueil
    partie: "Partie", simulation: "Simulation", joueurs: "Joueurs",
    nomJoueur: n => `Joueur ${n}`, nomBot: n => `Bot ${n}`, champNom: n => `Nom du joueur ${n}`,
    humain: "Humain", bot: "Bot", types: ["Aléatoire", "Espérance", "Entropie"],
    distribue: "L'appli distribue les tuiles", gere: "L'appli gère les cartes Question",
    avancent: "Les tours avancent seuls", sienne: "Répondre à sa propre question",
    nbParties: "Nombre de parties (1 à 1 000 000)", toursMax: "Tours au maximum par partie (15 à 1 000)",
    preparation: "Préparation…", lancerSimulation: "Lancer la simulation", commencer: "Commencer la partie",
    mention: "Vibe codé par Raphaël Garivier en utilisant Claude Sonnet 5.6 (High) de décembre 2026 à janvier 2027",
    mentionVibe: "Vibe codé : cette version web.",
    mentionRaphael: "Fait par Raphaël lui-même : le jeu en C++ (règles, déductions, bots), les idées et les demandes de modification.",

    // préparation
    retour: "Retour", mainDuBot: "Main du bot", validerMain: "Valider la main", tuilesDepart: "Tuiles de départ",
    maintenir: "Maintenir pour voir", suivant: "Suivant", cartesTable: "Cartes sur la table",
    cartesSur6: n => `${n} carte${n > 1 ? "s" : ""} sur 6`, rang: n => `n° ${n}`, validerCartes: "Valider les 6 cartes",

    // tuiles et réponses
    cachee: "Tuile cachée", couleurs: { vert: "verte", blanc: "blanche", noir: "noire" },
    infobulle: (chiffre, couleur) => `${chiffre} (${couleur})`,
    et: " et ", liste: ", ", secondes: s => `${s} s`, aucune: "aucune", aucun: "aucun", oui: "oui", non: "non",
    boutonAucune: "Aucune", boutonAucun: "Aucun", boutonOui: "Oui", boutonNon: "Non",
    bornes: (min, max) => `${min} à ${max}`, reponseDe: nom => `Réponse de ${nom}`,

    // tour
    chiffreDemande: "Chiffre demandé", pose: "pose la question", botStrategie: s => `Bot · ${s}`,
    prerempli: "Humain · prérempli", voirMain: "Voir sa main", mainDonne: r => `Sa main donne : ${r}`,
    remplacement: "Carte de remplacement", choisir: "Choisir…", choisit: nom => `${nom} choisit une carte`,
    changer: "Changer de question", tourSuivant: "Tour suivant", poser: "Poser la question",
    manqueQuestion: "la question", manqueChiffre: "le chiffre", manqueCarte: "la carte de remplacement",
    manqueReponse: nom => `la réponse de ${nom}`, ilManque: liste => `Il manque ${liste.join(", ")}`,
    ecart: liste => `Ne correspond pas à la main : ${liste.join(", ")}`,
    incompatible: (question, annuler) => `Réponses incompatibles avec les précédentes. Vérifiez la saisie${
      question ? " ou la question" : ""}${annuler ? ", ou annulez un tour précédent" : ""}.`,
    possibilites: n => `${n} possibilité${n > 1 ? "s" : ""}`, centre: "Centre",
    aucunTour: "Aucun tour joué", tour: "Tour", externe: "Observateur externe", dapres: "Possibilités d'après",
    arreter: "Arrêter", confirmerArret: "Confirmer l'arrêt", annulerTour: "Annuler le tour d'avant",
    titreTour: (n, nom) => `Tour ${n} · à ${nom}`,

    // fin
    trouveAu: n => `Trouvé au tour ${n}`, pasTrouve: "Pas trouvé", centreOu: "Centre ou incertaines",
    codeTrouve: "Code trouvé", arretee: "Partie arrêtée",
    toursJoues: n => `${n} tour${n > 1 ? "s" : ""} joué${n > 1 ? "s" : ""}`,
    nouvelle: "Nouvelle partie", rejouer: "Rejouer",

    // simulation
    partieSur: (a, b) => `Partie ${a} sur ${b}`, parSeconde: n => `${n} parties/s`,
    nbJoueurs: n => `${n} joueurs`, auMaximum: n => `${n} tours au maximum`,
    classement: "Classement", toursMoyenne: "Tours en moyenne pour trouver", aPasTrouve: "N'a pas trouvé",
    pourcent: p => `${p} %`, relancer: "Relancer", stopper: "Arrêter",

    // améliorations et réglages
    reglages: "Réglages", ameliorations: "Améliorations", voir: "voir",
    motDePasse: "Mot de passe", connecteVisiteur: "Connecté comme <b>visiteur</b>",
    connecteAdmin: "Connecté comme <b>administrateur</b>", mdpAdmin: "Mot de passe admin", entrer: "Entrer", quitter: "Quitter",
    changerMotDePasse: "Changer le mot de passe", mdpActuel: "Mot de passe actuel", mdpNouveau: "Nouveau mot de passe",
    mdpEncore: "Confirmation", modifier: "Changer",
    anonyme: "Anonyme", tonNom: "Ton nom (facultatif)", tonIdee: "Ton idée…", sansLimite: "sans limite", envoyer: "Envoyer",
    proposees: "Proposées", faites: "Faites", marquerFaite: "Marquer faite", remettre: "Remettre", supprimer: "Supprimer",
    confirmerSuppression: "Confirmer la suppression", aucuneIdee: "Aucune idée pour le moment.", aucuneFaite: "Aucune idée faite.",
    chargement: "Chargement…", reessayer: "Réessayer", injoignable: "Le serveur ne répond pas.",
    horsLigne: "Disponible sur le site en ligne :",
    trop: n => `Trop d'essais : réessayez dans ${n} min.`, incorrect: "Mot de passe incorrect.",
    court: "Au moins 8 caractères.", tropLong: "Texte trop long.", sessionFinie: "Session terminée : reconnectez-vous.",
    differents: "Les deux nouveaux mots de passe diffèrent.", change: "Mot de passe changé.",
    mdpReserve: "C'est le mot de passe des visiteurs : choisissez-en un autre.",
    sansCookie: "Mot de passe juste, mais le navigateur refuse les cookies : autorisez-les pour ce site.",
    aideVisiteur: lien => `Mot de passe visiteur : sur la <a href="${lien}">page GitHub du projet</a>`,
  },

  en: {
    nom: "English (UK)", html: "en-GB", locale: "en-GB",
    questions: [null,
      "Where are your #0 tiles?", "Where are your #5 tiles?", "Where are your #1 or #2 tiles?",
      "Where are your #3 or #4 tiles?", "Where are your #6 or #7 tiles?", "Where are your #8 or #9 tiles?",
      "How many of your tiles have black numbers?", "How many of your tiles have white numbers?",
      "How many even tiles do you have?", "How many odd tiles do you have?", "How many of your tiles have the same number?",
      "What is the sum of your tiles?", "What is the sum of your black numbers?",
      "What is the sum of your white numbers?", "What is the sum of your 3 left-most tiles?",
      "What is the sum of your 3 right-most tiles?", "What is the sum of your central tiles?",
      "What is the difference between your lowest and highest numbers?", "Which neighbouring tiles have the same colour?",
      "Which neighbouring tiles have consecutive numbers?", "Is your C tile (strictly) greater than 4?",
    ],

    regles: "Rules", reglesPdf: "Official rules (IELLO), 10.4 MB PDF", langue: "Language", theme: "Theme", themes: { auto: "Auto", clair: "Light", sombre: "Dark" },

    partie: "Game", simulation: "Simulation", joueurs: "Players",
    nomJoueur: n => `Player ${n}`, nomBot: n => `Bot ${n}`, champNom: n => `Name of player ${n}`,
    humain: "Human", bot: "Bot", types: ["Random", "Expectation", "Entropy"],
    distribue: "The app deals the tiles", gere: "The app manages the Question cards",
    avancent: "Turns move on by themselves", sienne: "Answer your own question",
    nbParties: "Number of games (1 to 1,000,000)", toursMax: "Maximum turns per game (15 to 1,000)",
    preparation: "Getting ready…", lancerSimulation: "Run the simulation", commencer: "Start the game",
    mention: "Vibe coded by Raphaël Garivier using Claude Sonnet 5.6 (High) from December 2026 to January 2027",
    mentionVibe: "Vibe coded: this web version.",
    mentionRaphael: "Done by Raphaël personally: the C++ game (rules, deductions, bots), the ideas and the change requests.",

    retour: "Back", mainDuBot: "Bot's hand", validerMain: "Confirm the hand", tuilesDepart: "Starting tiles",
    maintenir: "Hold to see", suivant: "Next", cartesTable: "Cards on the table",
    cartesSur6: n => `${n} of 6 cards`, rang: n => `No. ${n}`, validerCartes: "Confirm the 6 cards",

    cachee: "Hidden tile", couleurs: { vert: "green", blanc: "white", noir: "black" },
    infobulle: (chiffre, couleur) => `${chiffre} (${couleur})`,
    et: " and ", liste: ", ", secondes: s => `${s} s`, aucune: "none", aucun: "none", oui: "yes", non: "no",
    boutonAucune: "None", boutonAucun: "None", boutonOui: "Yes", boutonNon: "No",
    bornes: (min, max) => `${min} to ${max}`, reponseDe: nom => `Answer from ${nom}`,

    chiffreDemande: "Number asked for", pose: "is asking", botStrategie: s => `Bot · ${s}`,
    prerempli: "Human · pre-filled", voirMain: "See hand", mainDonne: r => `Their hand gives: ${r}`,
    remplacement: "Replacement card", choisir: "Choose…", choisit: nom => `${nom} is choosing a card`,
    changer: "Change question", tourSuivant: "Next turn", poser: "Ask the question",
    manqueQuestion: "the question", manqueChiffre: "the number", manqueCarte: "the replacement card",
    manqueReponse: nom => `the answer from ${nom}`, ilManque: liste => `Still needed: ${liste.join(", ")}`,
    ecart: liste => `Does not match the hand: ${liste.join(", ")}`,
    incompatible: (question, annuler) => `These answers contradict the earlier ones. Check what you entered${
      question ? " or the question" : ""}${annuler ? ", or undo a previous turn" : ""}.`,
    possibilites: n => `${n} ${n > 1 ? "possibilities" : "possibility"}`, centre: "Centre",
    aucunTour: "No turns played yet", tour: "Turn", externe: "Outside observer", dapres: "Possibilities according to",
    arreter: "Stop", confirmerArret: "Confirm stop", annulerTour: "Undo last turn",
    titreTour: (n, nom) => `Turn ${n} · ${nom} to play`,

    trouveAu: n => `Found on turn ${n}`, pasTrouve: "Not found", centreOu: "Centre or uncertain",
    codeTrouve: "Code broken", arretee: "Game stopped",
    toursJoues: n => `${n} turn${n === 1 ? "" : "s"} played`,
    nouvelle: "New game", rejouer: "Play again",

    partieSur: (a, b) => `Game ${a} of ${b}`, parSeconde: n => `${n} games/s`,
    nbJoueurs: n => `${n} players`, auMaximum: n => `${n} turns at most`,
    classement: "Ranking", toursMoyenne: "Average turns to find the code", aPasTrouve: "Did not find it",
    pourcent: p => `${p}%`, relancer: "Run again", stopper: "Stop",

    // improvements and settings
    reglages: "Settings", ameliorations: "Improvements", voir: "view",
    motDePasse: "Password", connecteVisiteur: "Signed in as <b>visitor</b>",
    connecteAdmin: "Signed in as <b>administrator</b>", mdpAdmin: "Admin password", entrer: "Sign in", quitter: "Sign out",
    changerMotDePasse: "Change the password", mdpActuel: "Current password", mdpNouveau: "New password",
    mdpEncore: "Confirmation", modifier: "Change",
    anonyme: "Anonymous", tonNom: "Your name (optional)", tonIdee: "Your idea…", sansLimite: "no limit", envoyer: "Send",
    proposees: "Suggested", faites: "Done", marquerFaite: "Mark as done", remettre: "Put back", supprimer: "Delete",
    confirmerSuppression: "Confirm deletion", aucuneIdee: "No ideas yet.", aucuneFaite: "Nothing done yet.",
    mdpReserve: "That is the visitor password: choose another one.",
    sansCookie: "Right password, but your browser blocks cookies: allow them for this site.",
    aideVisiteur: lien => `Visitor password: on the <a href="${lien}">project's GitHub page</a>`,
    chargement: "Loading…", reessayer: "Try again", injoignable: "The server is not responding.",
    horsLigne: "Available on the website:",
    trop: n => `Too many attempts: try again in ${n} min.`, incorrect: "Wrong password.",
    court: "At least 8 characters.", tropLong: "Text too long.", sessionFinie: "Session ended: sign in again.",
    differents: "The two new passwords differ.", change: "Password changed.",
  },

  zh: {
    nom: "中文（简体）", html: "zh-CN", locale: "zh-CN",
    questions: [null,
      "你的 0 在哪些位置？", "你的 5 在哪些位置？", "你的 1 或 2 在哪些位置？", "你的 3 或 4 在哪些位置？",
      "你的 6 或 7 在哪些位置？", "你的 8 或 9 在哪些位置？",
      "你有几张黑色数字牌？", "你有几张白色数字牌？",
      "你有几张偶数牌？", "你有几张奇数牌？", "你有几张牌与自己的另一张牌数字相同？",
      "你所有牌的数字之和是多少？", "你黑色牌的数字之和是多少？",
      "你白色牌的数字之和是多少？", "你最左边 3 张牌的数字之和是多少？",
      "你最右边 3 张牌的数字之和是多少？", "你中间几张牌的数字之和是多少？",
      "你的最大数字与最小数字相差多少？", "哪些相邻的牌颜色相同？",
      "哪些相邻的牌数字连续？", "你的 C 牌（严格）大于 4 吗？",
    ],

    regles: "规则", reglesPdf: "官方英文规则（PDF，10.4 MB）", langue: "语言", theme: "主题", themes: { auto: "自动", clair: "浅色", sombre: "深色" },

    partie: "对局", simulation: "模拟", joueurs: "玩家人数",
    nomJoueur: n => `玩家 ${n}`, nomBot: n => `机器人 ${n}`, champNom: n => `玩家 ${n} 的名称`,
    humain: "真人", bot: "机器人", types: ["随机", "期望", "熵"],
    distribue: "由网页发数字牌", gere: "由网页管理问题卡",
    avancent: "回合自动推进", sienne: "提问者也回答自己的问题",
    nbParties: "模拟局数（1 到 1,000,000）", toursMax: "每局最多回合数（15 到 1,000）",
    preparation: "准备中…", lancerSimulation: "开始模拟", commencer: "开始游戏",
    mention: "由 Raphaël Garivier 使用 Claude Sonnet 5.6 (High) 以 vibe coding 方式制作（2026 年 12 月至 2027 年 1 月）",
    mentionVibe: "AI 生成的部分：本网页版。",
    mentionRaphael: "Raphaël 本人完成的部分：C++ 游戏（规则、推理、机器人）、创意和修改要求。",

    retour: "返回", mainDuBot: "机器人的手牌", validerMain: "确认手牌", tuilesDepart: "初始手牌",
    maintenir: "按住查看", suivant: "下一步", cartesTable: "桌面上的问题卡",
    cartesSur6: n => `已选 ${n} / 6 张`, rang: n => `第 ${n} 张`, validerCartes: "确认这 6 张卡",

    cachee: "暗牌", couleurs: { vert: "绿色", blanc: "白色", noir: "黑色" },
    infobulle: (chiffre, couleur) => `${chiffre}（${couleur}）`,
    et: "、", liste: "、", secondes: s => `${s} 秒`, aucune: "无", aucun: "无", oui: "是", non: "否",
    boutonAucune: "无", boutonAucun: "无", boutonOui: "是", boutonNon: "否",
    bornes: (min, max) => `${min} 到 ${max}`, reponseDe: nom => `${nom} 的回答`,

    chiffreDemande: "询问的数字", pose: "提问者", botStrategie: s => `机器人 · ${s}`,
    prerempli: "真人 · 已预填", voirMain: "查看手牌", mainDonne: r => `按手牌应为：${r}`,
    remplacement: "补充的问题卡", choisir: "请选择…", choisit: nom => `请 ${nom} 选一张问题卡`,
    changer: "换一个问题", tourSuivant: "下一回合", poser: "提问",
    manqueQuestion: "问题", manqueChiffre: "数字", manqueCarte: "补充的问题卡",
    manqueReponse: nom => `${nom} 的回答`, ilManque: liste => `还缺：${liste.join("、")}`,
    ecart: liste => `与手牌不符：${liste.join("、")}`,
    incompatible: (question, annuler) => `这些回答与之前的回答矛盾。请检查输入${
      question ? "或问题" : ""}${annuler ? "，或撤销之前的回合" : ""}。`,
    possibilites: n => `${n} 种可能`, centre: "中央",
    aucunTour: "还没有回合记录", tour: "回合", externe: "旁观者", dapres: "各方推算的可能数",
    arreter: "结束对局", confirmerArret: "确认结束", annulerTour: "撤销上一回合",
    titreTour: (n, nom) => `第 ${n} 回合 · 轮到 ${nom}`,

    trouveAu: n => `第 ${n} 回合推出`, pasTrouve: "未推出", centreOu: "中央或未确定",
    codeTrouve: "密码已破解", arretee: "对局已中止",
    toursJoues: n => `共进行了 ${n} 回合`,
    nouvelle: "新对局", rejouer: "再来一局",

    partieSur: (a, b) => `第 ${a} 局，共 ${b} 局`, parSeconde: n => `每秒 ${n} 局`,
    nbJoueurs: n => `${n} 人`, auMaximum: n => `每局最多 ${n} 回合`,
    classement: "排名", toursMoyenne: "推出密码的平均回合数", aPasTrouve: "未推出",
    pourcent: p => `${p}%`, relancer: "重新模拟", stopper: "停止",

    // 改进建议和设置
    reglages: "设置", ameliorations: "改进建议", voir: "查看",
    mdpReserve: "这是访客密码，请换一个。",
    sansCookie: "密码正确，但浏览器拒绝了 Cookie：请允许本网站使用 Cookie。",
    aideVisiteur: lien => `访客密码见<a href="${lien}">项目的 GitHub 页面</a>`,
    motDePasse: "密码", connecteVisiteur: "当前身份：<b>访客</b>",
    connecteAdmin: "当前身份：<b>管理员</b>", mdpAdmin: "管理员密码", entrer: "登录", quitter: "退出",
    changerMotDePasse: "修改密码", mdpActuel: "当前密码", mdpNouveau: "新密码",
    mdpEncore: "再次输入新密码", modifier: "修改",
    anonyme: "匿名", tonNom: "你的名字（选填）", tonIdee: "你的想法……", sansLimite: "不限字数", envoyer: "发送",
    proposees: "待处理", faites: "已完成", marquerFaite: "标记为已完成", remettre: "移回待处理", supprimer: "删除",
    confirmerSuppression: "确认删除", aucuneIdee: "还没有想法。", aucuneFaite: "还没有完成的想法。",
    chargement: "加载中……", reessayer: "重试", injoignable: "服务器没有响应。",
    horsLigne: "请在线上网站使用：",
    trop: n => `尝试次数过多，请在 ${n} 分钟后再试。`, incorrect: "密码错误。",
    court: "至少 8 个字符。", tropLong: "文字太长。", sessionFinie: "登录已失效，请重新登录。",
    differents: "两次输入的新密码不一致。", change: "密码已修改。",
  },
};

// Règles en chinois : résumé rédigé pour ce site, d'après les règles officielles anglaises et françaises.
const REGLES_ZH = {
  titre: "规则简介（非官方）",
  avis: "这是本网站编写的中文简介，不是出版社的官方规则书。出版社未提供中文规则。",
  complet: "完整规则（中文 PDF，非官方译本，约 470 KB）",
  officiel: "官方英文规则（PDF，10.4 MB）",
  fermer: "关闭",
  sections: [
    ["目标", [
      "2 人游戏：猜出对手的全部数字牌。",
      "3 至 4 人游戏：猜出扣在桌面中央的数字牌。",
    ]],
    ["配件", [
      "20 张数字牌：0 到 9 每个数字各有黑、白两张，唯独两张 5 都是绿色。",
      "21 张问题卡、4 个挡板和 1 本记录纸。",
    ]],
    ["准备", [
      "2 人：每人 5 张牌，其余放回盒中。3 人：每人 5 张，5 张扣在中央。4 人：每人 4 张，4 张扣在中央。扣在中央的牌，在有人猜牌之前谁都不能看，之后也只有猜牌的人可以看。",
      "把自己的牌按数字从小到大、从左到右排好，只让自己看到；数字相同时，黑色放在左边。位置依次记作 A、B、C、D、E（4 人时只到 D）。",
      "每人拿一张记录纸和一支笔。把问题卡洗混成牌堆，翻开 6 张放在桌面中间，并随机决定谁先开始。",
    ]],
    ["你的回合：提问或猜牌", [
      "提问：从桌面的 6 张卡中选一张读出来。2 人时由对手回答；3 人时由另外两人回答；4 人时包括提问者在内的所有人都要回答。必须如实回答。",
      "回答位置类问题时说出字母。像“1 或 2”这样的卡，提问者要先选定一个数字。相邻类问题如果有几组，要分开说明。",
      "用过的问题卡弃掉，从牌堆补一张（如果还有），然后轮到左边的玩家。",
    ]],
    ["猜牌（2 人）", [
      "从左到右说出对手每张牌的数字和颜色。对手只回答对或错，不透露细节。",
      "猜错：本回合结束，游戏继续。",
      "猜对：你获胜。但如果猜对的是先手玩家，后手可以立刻猜一次，也猜对则平局。",
    ]],
    ["猜牌（3 至 4 人）", [
      "把你猜测的中央牌按从小到大写在记录纸上（数字和颜色），然后自己悄悄翻看中央牌核对。无论对错，都不要向别人透露中央牌的任何信息。",
      "猜对：只说“我猜到了！”。你之后不再有自己的回合，但仍要回答别人的问题；你是赢家之一。",
      "猜错：你出局并落败，但仍要回答问题。每人只能猜一次。",
    ]],
    ["游戏结束", [
      "2 人：有人猜对时结束；问题卡全部用完时也结束。",
      "3 至 4 人：有人猜对后，打完当前这一轮，使每人回合数相同，所有猜对的人获胜。如果所有人都猜错，或问题卡全部用完，则无人获胜。",
    ]],
    ["本网站的不同之处", [
      "猜牌由玩家之间口头进行，网页不做判定。当机器人和旁观者都推出全部手牌时，对局结束。",
      "由网页管理问题卡时，牌堆用完后会把用过的卡重新洗牌。",
      "4 人游戏中，可以选择提问者是否回答自己的问题。",
      "网页不记录谁猜过牌或已经出局，仍按座位顺序让每个人轮流提问。",
      "网页总是从第一位玩家开始：请让先手玩家用第一个座位。",
    ]],
  ],
};
