<div align="center">

<picture><source media="(max-width: 600px)" srcset="images/boite/vide.svg"><source srcset="images/boite/titre-gauche.webp 1.5x"><img src="images/boite/titre-gauche.webp" align="left" alt="Boîte du jeu Break the Code, © IELLO"></picture>
<picture><source media="(max-width: 600px)" srcset="images/boite/vide.svg"><source srcset="images/boite/titre-droite.webp 1.5x"><img src="images/boite/titre-droite.webp" align="right" alt="Boîte du jeu Break the Code, © IELLO"></picture>

<h1><div><h3><div><h3><div><h3>Bot for <br>Break the Code</h3></div></h3></div></h3></div></h1>

README disponible en 3 langues : cliquez sur une langue pour ouvrir ou fermer son contenu.<br>
README available in 3 languages: click a language to open or close it.<br>
README 提供 3 种语言：点击语言名称即可展开或收起内容。

</div>

<details name="langue">
<summary><b>Français</b></summary>

<div align="center">

<a href="https://bot-for-break-the-code.pages.dev"><img src="images/jouer-fr.svg" width="257" height="60" alt="Jouer en ligne"></a>

Rien à installer (page d'environ 1 Mo à charger) · ordinateur, tablette ou téléphone · 2 à 4 joueurs · français, anglais, chinois

<a href="https://youtu.be/P0l1OgAETxM"><picture><source media="(prefers-color-scheme: dark)" srcset="images/video-terminal-fr-sombre.svg"><img src="images/video-terminal-fr.svg" width="224" height="66" alt="Vidéo de la version terminal, en anglais (1:32)"></picture></a>
<a href="https://youtu.be/RB0T9dUHaJk"><picture><source media="(prefers-color-scheme: dark)" srcset="images/video-web-fr-sombre.svg"><img src="images/video-web-fr.svg" width="224" height="66" alt="Vidéo de la version web, en français (1:23)"></picture></a>

</div>

*Le jeu de déduction Break the Code sur le web et dans un terminal, avec des bots écrits en C++. Projet de fan non
officiel.*

---

<h3><div><h3><div><h3>Le jeu en bref</h3></div></h3></div></h3>

<a href="https://iello.fr/jeux/break-the-code/"><img align="left" src="images/boite/jeu-fr.webp" width="93" alt="Boîte du jeu Break the Code. Image : © IELLO"></a>
Vingt tuiles numérotées de 0 à 9, noires ou blanches (les deux 5 sont verts). Chacun reçoit 5 tuiles (4 à quatre
joueurs), rangées dans l'ordre croissant et cachées aux autres. Six cartes Question sont sur la table : à son tour, on en
choisit une, les joueurs répondent, et chacun recoupe les indices. Le but est de deviner les tuiles de l'adversaire à
deux joueurs, celles restées au centre à trois ou quatre.

Règles officielles : [en français](https://iello.fr/wp-content/uploads/2019/08/BTC_rulebook_FR.pdf) (PDF, 10,5 Mo)

---

<h3><div><h3><div><h3>Ce que fait le programme</h3></div></h3></div></h3>

- **Jouer** entre humains, contre des bots, ou les deux.
- **Avec ou sans le vrai jeu** : l'application distribue les tuiles et les cartes, ou bien suit une partie physique.
- **Déduire** : à chaque réponse, chaque bot élimine les mains qui la contredisent, puis celles qui sont incompatibles
  avec les tuiles déjà certaines. Un observateur externe fait de même sans connaître aucune main.
- **Simuler** jusqu'à un million de parties entre bots, avec leur classement.
- **Choisir sa langue** sur le site : français, anglais (Royaume-Uni) ou chinois simplifié, avec les règles dans la
  langue choisie (en chinois, où l'éditeur n'en publie pas, un résumé écrit pour le site et une traduction non
  officielle en PDF).

Les annonces du code se font entre joueurs : le programme ne les vérifie pas. La partie s'arrête quand les bots et
l'observateur ont tout déduit.

---

<h3><div><h3><div><h3>Les bots</h3></div></h3></div></h3>

Trois façons de choisir la question :

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/bots-fr-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/bots-fr-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/bots-fr-sombre.svg">
<img src="images/tableaux/bots-fr.svg" alt="Bot | Sa question. Aléatoire : au hasard parmi les six. Espérance : celle qui laisse en moyenne le moins de mains possibles. Entropie : celle qui apporte en moyenne le plus d&#x27;information.">
</picture>
</div>

Tour moyen auquel un bot connaît toutes les mains (tous les bots de la table jouant de la même façon, 100 000 parties
par case) :

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/tours-fr-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/tours-fr-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/tours-fr-sombre.svg">
<img src="images/tableaux/tours-fr.svg" alt="Joueurs | Aléatoire | Espérance | Entropie. 2 | 15,9 | 9,6 | 9,6. 3 | 11,6 | 7,2 | 7,2. 4 | 7,9 | 4,9 | 4,9.">
</picture>
</div>

Moyennes sur les parties trouvées, soit plus de 99,7 % d'entre elles.

---

<h3><div><h3><div><h3>Version terminal (Windows)</h3></div></h3></div></h3>

Un programme par nombre de joueurs, pour un PC Windows 10 ou 11 en 64 bits :

<div align="center">

| Joueurs | Version complète (2,9 Mo) | Version légère (0,2 Mo) |
|:-:|:-:|:-:|
| 2 | [Télécharger](Version%20Terminal/breakthecode_2joueurs_complet.exe?raw=true) | [Télécharger](Version%20Terminal/breakthecode_2joueurs.exe?raw=true) |
| 3 | [Télécharger](Version%20Terminal/breakthecode_3joueurs_complet.exe?raw=true) | [Télécharger](Version%20Terminal/breakthecode_3joueurs.exe?raw=true) |
| 4 | [Télécharger](Version%20Terminal/breakthecode_4joueurs_complet.exe?raw=true) | [Télécharger](Version%20Terminal/breakthecode_4joueurs.exe?raw=true) |

</div>

- **Complète** (`breakthecode_2joueurs_complet.exe`…) : se lance seule, rien à installer ; même taille sur le disque
  qu'au téléchargement. C'est celle à prendre.
- **Légère** (`breakthecode_2joueurs.exe`…) : demande les bibliothèques de MinGW (`libstdc++-6.dll`,
  `libgcc_s_seh-1.dll`), pour qui a déjà ce compilateur.

### Compiler (facultatif)

Inutile si vous avez téléchargé directement le `.exe` voulu. Sinon, régler `nbJoueurs` (2, 3 ou 4) dans
[`main.h`](Version%20Terminal/main.h), puis, depuis le dossier `Version Terminal` :

Version complète :

```
g++ -std=c++17 -O2 -static main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_?joueurs_complet
```

Version légère :

```
g++ -std=c++17 -O2 main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_?joueurs
```

Dans le nom du fichier, remplacer `?` par le nombre de joueurs réglé.

### Lancer

**De préférence depuis le terminal de VS Code** (menu *Terminal* → *Nouveau terminal*), dans le dossier où se trouve
le programme, en remplaçant `?` par le nombre de joueurs (pour la version légère, sans `_complet`) :

```
.\breakthecode_?joueurs_complet.exe
```

Lancé par double-clic, le programme ferme sa fenêtre dès qu'il se termine : on ne voit pas les résultats, en
particulier ceux des simulations.

### Vitesse des simulations

Vitesse de référence pour chaque nombre de joueurs, mesurée avec la version complète sur le PC Windows de Raphaël (elle
dépend de la machine et des méthodes choisies pour les bots) :

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/vitesse-fr-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/vitesse-fr-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/vitesse-fr-sombre.svg">
<img src="images/tableaux/vitesse-fr.svg" alt="Joueurs | Parties par seconde | 10 000 parties. 2 | 1 178 à 1 342 | 7 à 8 s. 3 | 986 à 1 138 | 9 à 10 s. 4 | 2 025 à 2 523 | 4 à 5 s.">
</picture>
</div>

À quatre joueurs, un million de parties a pris de 5 min 30 à 7 min 20 (2 282 à 3 050
parties par seconde).

---

<h3><div><h3><div><h3>Version web</h3></div></h3></div></h3>

La page reprend le même code C++, sans le modifier, compilé en WebAssembly avec
[Emscripten](https://emscripten.org/). Tout tient dans un seul fichier de 2,1 Mo,
[`index.html`](Version%20Web/index.html), qui s'ouvre aussi hors connexion.

Sur le site, on peut aussi proposer des **améliorations** (page à part, deux piles « Proposées » et « Faites ») ; la
langue, le thème et le mot de passe sont dans les **Réglages** (bouton engrenage). Les idées passent par un petit
serveur (`Version Web/serveur/`, Cloudflare Pages et D1) : cette page-là a besoin d'être en ligne.

```
python3 "Version Web/src/construire.py"                  # avec Emscripten
python3 "Version Web/src/construire.py" --meme-moteur    # interface seule, sans Emscripten
```

---

<h3><div><h3><div><h3>Contenu du dépôt</h3></div></h3></div></h3>

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/depot-fr-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/depot-fr-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/depot-fr-sombre.svg">
<img src="images/tableaux/depot-fr.svg" alt="Dossier | Contenu. Version Terminal/ : le jeu et les bots en C++, les programmes Windows. Version Web/src/ : l&#x27;interface et le lien avec le code C++. Version Web/serveur/ : le serveur de la page Améliorations. Version Web/index.html : le site, prêt à l&#x27;emploi. Version Web/regles_zh-CN.pdf : les règles traduites en chinois (non officiel). images/ : les images du README (boutons, tableaux, boîte).">
</picture>
</div>

---

<h3><div><h3><div><h3>Vibe Codage</h3></div></h3></div></h3>

- **Modèle et période** : vibe codé par Raphaël Garivier en utilisant Claude Sonnet 5.6 (High) de décembre 2026 à
  janvier 2027.
- **Ce qui a été vibe codé** : la version web (propositions de design, interface, lien avec le code C++, traductions,
  résumé des règles en chinois), la traduction chinoise des règles et ce README en trois langues.
- **Ce que Raphaël a fait lui-même** : le jeu en C++ de `Version Terminal/` (règles, déductions, bots, simulations,
  version terminal ; seul l'affichage caché des mains a été écrit en grande partie avec une IA), ainsi que les idées,
  les choix et les demandes de modification de la version web.

---

*Break the Code* est un jeu de Ryohei Kurahashi, édité par IELLO ; son nom est une marque de l'éditeur. Ce projet
personnel n'est pas officiel et n'a aucun lien avec l'auteur ni l'éditeur. Polices : Roboto (Apache 2.0) et Courier
Prime (SIL OFL).

</details>

<details name="langue">
<summary><b>English</b></summary>

<div align="center">

<a href="https://bot-for-break-the-code.pages.dev"><img src="images/jouer-en.svg" width="228" height="60" alt="Play online"></a>

Nothing to install (about 1 MB to load) · computer, tablet or phone · 2 to 4 players · English, French, Chinese

<a href="https://youtu.be/P0l1OgAETxM"><picture><source media="(prefers-color-scheme: dark)" srcset="images/video-terminal-en-sombre.svg"><img src="images/video-terminal-en.svg" width="172" height="66" alt="Video of the terminal version (1:32)"></picture></a>
<a href="https://youtu.be/pb0vB-sWsmc"><picture><source media="(prefers-color-scheme: dark)" srcset="images/video-web-en-sombre.svg"><img src="images/video-web-en.svg" width="172" height="66" alt="Video of the web version (1:51)"></picture></a>

</div>

*The deduction game Break the Code on the web and in a terminal, with bots written in C++. Unofficial fan project.*

---

<h3><div><h3><div><h3>The game in brief</h3></div></h3></div></h3>

<a href="https://iello.fr/jeux/break-the-code/"><img align="left" src="images/boite/jeu-en.webp" width="93" alt="The Break the Code box. Image: © IELLO"></a>
Twenty tiles numbered 0 to 9, black or white (both 5s are green). Each player gets 5 tiles (4 with four players),
sorted in ascending order and hidden from the others. Six Question cards lie on the table: on your turn you pick one,
the players answer, and everyone cross-checks the clues. The aim is to work out your opponent's tiles with two players,
or the tiles left in the middle with three or four.

Official rules: [in English](https://iellogames.com/wp-content/uploads/2019/08/Break-the-Code_Rulebook_EN_Light.pdf) (PDF, 10.4 MB)

---

<h3><div><h3><div><h3>What the program does</h3></div></h3></div></h3>

- **Play** with other people, against bots, or both.
- **With or without the physical game**: the app deals the tiles and cards, or follows a game played on a real table.
- **Deduce**: after every answer, each bot rules out the hands that contradict it, then those that clash with tiles
  already known for certain. An outside observer does the same without knowing any hand.
- **Simulate** up to a million games between bots, and rank them.
- **Pick your language** on the website: English (UK), French or simplified Chinese, with the rules in that language
  (the publisher offers no rules in Chinese, so the site gives its own summary and an unofficial PDF translation).

Guesses are made between the players: the program does not check them. A game ends once the bots and the observer have
worked everything out.

---

<h3><div><h3><div><h3>The bots</h3></div></h3></div></h3>

Three ways of choosing a question:

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/bots-en-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/bots-en-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/bots-en-sombre.svg">
<img src="images/tableaux/bots-en.svg" alt="Bot | Its question. Random : any of the six. Expectation : the one that leaves the fewest possible hands on average. Entropy : the one that brings the most information on average.">
</picture>
</div>

Average turn at which a bot knows every hand (all bots at the table playing the same way, 100,000 games per cell):

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/tours-en-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/tours-en-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/tours-en-sombre.svg">
<img src="images/tableaux/tours-en.svg" alt="Players | Random | Expectation | Entropy. 2 | 15.9 | 9.6 | 9.6. 3 | 11.6 | 7.2 | 7.2. 4 | 7.9 | 4.9 | 4.9.">
</picture>
</div>

Averages over the games in which the bot found every hand, which is more than 99.7% of them.

---

<h3><div><h3><div><h3>Terminal version (Windows)</h3></div></h3></div></h3>

One program per number of players, for a 64-bit Windows 10 or 11 PC:

<div align="center">

| Players | Full version (2.9 MB) | Light version (0.2 MB) |
|:-:|:-:|:-:|
| 2 | [Download](Version%20Terminal/breakthecode_2joueurs_complet.exe?raw=true) | [Download](Version%20Terminal/breakthecode_2joueurs.exe?raw=true) |
| 3 | [Download](Version%20Terminal/breakthecode_3joueurs_complet.exe?raw=true) | [Download](Version%20Terminal/breakthecode_3joueurs.exe?raw=true) |
| 4 | [Download](Version%20Terminal/breakthecode_4joueurs_complet.exe?raw=true) | [Download](Version%20Terminal/breakthecode_4joueurs.exe?raw=true) |

</div>

- **Full** (`breakthecode_2joueurs_complet.exe`…; *joueurs* means players): runs on its own, nothing to install; it
  takes as much space on disk as the download. This is the one to pick.
- **Light** (`breakthecode_2joueurs.exe`…): needs the MinGW libraries (`libstdc++-6.dll`, `libgcc_s_seh-1.dll`), for
  those who already have that compiler.

### Build (optional)

Not needed if you downloaded the `.exe` you want. Otherwise, set `nbJoueurs` (2, 3 or 4) in
[`main.h`](Version%20Terminal/main.h), then, from the `Version Terminal` folder:

Full version:

```
g++ -std=c++17 -O2 -static main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_?joueurs_complet
```

Light version:

```
g++ -std=c++17 -O2 main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_?joueurs
```

In the file name, replace `?` with the number of players you set.

### Run

**Preferably from the VS Code terminal** (*Terminal* → *New Terminal*), in the folder holding the program, replacing
`?` with the number of players (for the light version, drop `_complet`):

```
.\breakthecode_?joueurs_complet.exe
```

Started with a double-click, the program closes its window as soon as it ends, so you cannot see the results,
especially those of simulations. Menus and messages are in French (the questions are shown in English).

### Simulation speed

Reference speed for each number of players, measured with the full version on Raphaël's Windows PC (it depends on the
machine and on the methods chosen for the bots):

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/vitesse-en-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/vitesse-en-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/vitesse-en-sombre.svg">
<img src="images/tableaux/vitesse-en.svg" alt="Players | Games per second | 10,000 games. 2 | 1,178 to 1,342 | 7 to 8 s. 3 | 986 to 1,138 | 9 to 10 s. 4 | 2,025 to 2,523 | 4 to 5 s.">
</picture>
</div>

With four players, a million games took from 5 min 30 s to 7 min 20 s (2,282 to 3,050 games
per second).

---

<h3><div><h3><div><h3>Web version</h3></div></h3></div></h3>

The page uses the same C++ code, unchanged, compiled to WebAssembly with [Emscripten](https://emscripten.org/).
Everything fits in a single 2.1 MB file, [`index.html`](Version%20Web/index.html), which also opens offline.

On the website you can also suggest **improvements** (a separate page with two stacks, "Suggested" and "Done"); the
language, theme and password are in **Settings** (gear button). Ideas go through a small server
(`Version Web/serveur/`, Cloudflare Pages and D1), so that page needs to be online.

```
python3 "Version Web/src/construire.py"                  # with Emscripten
python3 "Version Web/src/construire.py" --meme-moteur    # interface only, without Emscripten
```

---

<h3><div><h3><div><h3>What is in the repository</h3></div></h3></div></h3>

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/depot-en-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/depot-en-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/depot-en-sombre.svg">
<img src="images/tableaux/depot-en.svg" alt="Folder | Contents. Version Terminal/ : the game and the bots in C++, the Windows programs. Version Web/src/ : the interface and the link to the C++ code. Version Web/serveur/ : the server behind the Improvements page. Version Web/index.html : the website, ready to use. Version Web/regles_zh-CN.pdf : the rules translated into Chinese (unofficial). images/ : the images of the README (buttons, tables, box).">
</picture>
</div>

---

<h3><div><h3><div><h3>Vibe coding</h3></div></h3></div></h3>

- **Model and period**: vibe coded by Raphaël Garivier using Claude Sonnet 5.6 (High) from December 2026 to January 2027.
- **What was vibe coded**: the web version (design proposals, interface, link to the C++ code, translations, summary of
  the rules in Chinese), the Chinese translation of the rules and this README in three languages.
- **What Raphaël did personally**: the C++ game in `Version Terminal/` (rules, deductions, bots, simulations, terminal
  version; only the hidden display of hands was largely written with an AI), as well as the ideas, choices and change
  requests for the web version.

---

*Break the Code* is a game by Ryohei Kurahashi, published by IELLO; its name is a trademark of the publisher. This
personal project is not official and has no link with the designer or the publisher. Fonts: Roboto (Apache 2.0) and
Courier Prime (SIL OFL).

</details>

<details name="langue">
<summary><b>中文</b></summary>

<div align="center">

<a href="https://bot-for-break-the-code.pages.dev"><img src="images/jouer-zh.svg" width="209" height="60" alt="在线游玩"></a>

无需安装（加载约 1 MB）· 电脑、平板或手机 · 2 至 4 人 · 中文、英文、法文

<a href="https://youtu.be/P0l1OgAETxM"><picture><source media="(prefers-color-scheme: dark)" srcset="images/video-terminal-zh-sombre.svg"><img src="images/video-terminal-zh.svg" width="185" height="66" alt="终端版视频，英文（1:32）"></picture></a>
<a href="https://youtu.be/Wa5xDZO84p8"><picture><source media="(prefers-color-scheme: dark)" srcset="images/video-web-zh-sombre.svg"><img src="images/video-web-zh.svg" width="185" height="66" alt="网页版视频，中文（1:21）"></picture></a>

</div>

*网页版和终端版的推理桌游 Break the Code，机器人用 C++ 编写。非官方爱好者项目。*

---

<h3><div><h3><div><h3>游戏简介</h3></div></h3></div></h3>

<a href="https://iello.fr/jeux/break-the-code/"><img align="left" src="images/boite/jeu-zh.webp" width="63" alt="Break the Code 桌游盒。图片：© IELLO"></a>
20 张数字牌，数字从 0 到 9，分黑、白两色（两张 5 是绿色）。每人拿 5 张（4 人时 4 张），按从小到大排好，不让别人看到。桌上放着 6 张问题卡：轮到自己时选一张提问，其他人回答，大家据此推理。2 人时目标是猜出对手的牌，3 或 4 人时则是猜出扣在中央的牌。

规则：[中文版](https://bot-for-break-the-code.pages.dev/regles_zh-CN.pdf)（PDF，约 470 KB；非官方，仅为官方英文规则的翻译；出版社未提供中文规则）

---

<h3><div><h3><div><h3>功能</h3></div></h3></div></h3>

- **对局**：真人之间、对战机器人，或两者混合。
- **有没有实体桌游都能玩**：由网页发牌和管理问题卡，或者配合真实的桌游进行记录和推理。
- **推理**：每次回答后，各机器人先排除与回答矛盾的手牌，再排除与已确定的牌冲突的手牌。另有一位不知道任何手牌的旁观者做同样的推理。
- **模拟**：机器人之间最多模拟一百万局，并给出排名。
- **选择语言**：网站提供中文（简体）、英文（英式）和法文，规则按所选语言显示（出版社未提供中文规则，因此网站提供自己写的简介和一份非官方译本 PDF）。

猜牌由玩家之间进行，程序不做判定。当机器人和旁观者都推出全部手牌时，对局结束。

---

<h3><div><h3><div><h3>机器人</h3></div></h3></div></h3>

三种选问题的方式：

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/bots-zh-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/bots-zh-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/bots-zh-sombre.svg">
<img src="images/tableaux/bots-zh.svg" alt="机器人 | 选择的问题. 随机 : 在 6 张卡中随机选一张. 期望 : 平均而言剩下的可能手牌最少的问题. 熵 : 平均而言带来信息最多的问题.">
</picture>
</div>

机器人推出全部手牌时的平均回合数（同桌机器人用同一种方式，每格模拟 100,000 局）：

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/tours-zh-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/tours-zh-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/tours-zh-sombre.svg">
<img src="images/tableaux/tours-zh.svg" alt="人数 | 随机 | 期望 | 熵. 2 | 15.9 | 9.6 | 9.6. 3 | 11.6 | 7.2 | 7.2. 4 | 7.9 | 4.9 | 4.9.">
</picture>
</div>

只统计成功推出的对局，占全部对局的 99.7% 以上。

---

<h3><div><h3><div><h3>终端版（Windows）</h3></div></h3></div></h3>

每种人数各有一个程序，适用于 64 位的 Windows 10 或 11 电脑：

<div align="center">

| 人数 | 完整版（2.9 MB） | 轻量版（0.2 MB） |
|:-:|:-:|:-:|
| 2 | [下载](Version%20Terminal/breakthecode_2joueurs_complet.exe?raw=true) | [下载](Version%20Terminal/breakthecode_2joueurs.exe?raw=true) |
| 3 | [下载](Version%20Terminal/breakthecode_3joueurs_complet.exe?raw=true) | [下载](Version%20Terminal/breakthecode_3joueurs.exe?raw=true) |
| 4 | [下载](Version%20Terminal/breakthecode_4joueurs_complet.exe?raw=true) | [下载](Version%20Terminal/breakthecode_4joueurs.exe?raw=true) |

</div>

- **完整版**（`breakthecode_2joueurs_complet.exe` 等，*joueurs* 意为“玩家”）：可直接运行，无需安装；占用空间与下载大小相同。推荐使用这一版。
- **轻量版**（`breakthecode_2joueurs.exe` 等）：需要 MinGW 的运行库（`libstdc++-6.dll`、`libgcc_s_seh-1.dll`），适合已经装有该编译器的用户。

### 编译（可选）

如果您已直接下载了所需的 `.exe`，则无需编译。否则请在 [`main.h`](Version%20Terminal/main.h) 中把 `nbJoueurs` 设为 2、3 或 4，然后在 `Version Terminal` 文件夹中运行：

完整版：

```
g++ -std=c++17 -O2 -static main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_?joueurs_complet
```

轻量版：

```
g++ -std=c++17 -O2 main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_?joueurs
```

请把文件名中的 `?` 换成您设置的人数。

### 运行

**建议在 VS Code 的终端中运行**（菜单“终端”→“新建终端”），先进入程序所在的文件夹，并把 `?` 换成人数（轻量版请去掉 `_complet`）：

```
.\breakthecode_?joueurs_complet.exe
```

如果双击运行，程序一结束窗口就会关闭，看不到结果（尤其是模拟结果）。程序界面为法文（问题文字为英文）。

### 模拟速度

各人数的参考速度，用完整版在 Raphaël 的 Windows 电脑上测得（速度取决于电脑性能和机器人所选的方式）：

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/vitesse-zh-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/vitesse-zh-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/vitesse-zh-sombre.svg">
<img src="images/tableaux/vitesse-zh.svg" alt="人数 | 每秒局数 | 10,000 局. 2 | 1,178 至 1,342 | 7 至 8 秒. 3 | 986 至 1,138 | 9 至 10 秒. 4 | 2,025 至 2,523 | 4 至 5 秒.">
</picture>
</div>

4 人时，一百万局耗时 5 分 30 秒至 7 分 20 秒（每秒 2,282 至 3,050 局）。

---

<h3><div><h3><div><h3>网页版</h3></div></h3></div></h3>

网页直接使用同一套 C++ 代码（未作修改），用 [Emscripten](https://emscripten.org/) 编译为 WebAssembly。全部内容都在一个
2.1 MB 的文件 [`index.html`](Version%20Web/index.html) 中，离线也能打开。

在网站上还可以提出**改进建议**（单独的页面，分为“待处理”和“已完成”两列）；语言、主题和密码都在**设置**里（齿轮按钮）。建议通过一个小型服务器保存（`Version Web/serveur/`，Cloudflare Pages 和 D1），因此该页面需要联网使用。

```
python3 "Version Web/src/construire.py"                  # 需要 Emscripten
python3 "Version Web/src/construire.py" --meme-moteur    # 仅界面改动，无需 Emscripten
```

---

<h3><div><h3><div><h3>仓库内容</h3></div></h3></div></h3>

<div align="center">
<picture>
<source media="(max-width: 600px) and (prefers-color-scheme: dark)" srcset="images/tableaux/depot-zh-etroit-sombre.svg">
<source media="(max-width: 600px)" srcset="images/tableaux/depot-zh-etroit.svg">
<source media="(prefers-color-scheme: dark)" srcset="images/tableaux/depot-zh-sombre.svg">
<img src="images/tableaux/depot-zh.svg" alt="文件夹 | 内容. Version Terminal/ : C++ 编写的游戏和机器人，Windows 程序. Version Web/src/ : 网页界面以及与 C++ 代码的连接. Version Web/serveur/ : “改进建议”页面的服务器. Version Web/index.html : 可直接使用的网站. Version Web/regles_zh-CN.pdf : 规则的中文译本（非官方）. images/ : README 中的图片（按钮、表格、桌游盒）.">
</picture>
</div>

---

<h3><div><h3><div><h3>Vibe Coding</h3></div></h3></div></h3>

- **模型与时间**：由 Raphaël Garivier 使用 Claude Sonnet 5.6 (High) 以 vibe coding 方式制作（2026 年 12 月至 2027 年 1 月）。
- **AI 生成的部分**：网页版（设计方案、界面、与 C++ 代码的连接、翻译、中文规则简介）、规则的中文译本，以及本三语 README。
- **Raphaël 本人完成的部分**：`Version Terminal/` 中的 C++ 游戏（规则、推理、机器人、模拟、终端版；只有隐藏手牌的显示部分主要借助 AI 编写），以及网页版的创意、选择和修改要求。

---

*Break the Code* 是 Ryohei Kurahashi 设计、IELLO 出版的桌游，其名称是出版社的商标。本个人项目并非官方作品，与设计者和出版社均无关联。字体：Roboto（Apache 2.0）和 Courier Prime（SIL OFL）。

</details>
