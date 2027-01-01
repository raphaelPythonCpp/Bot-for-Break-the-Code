<div align="center">

**Français** · [English](README.en.md) · [中文](README.zh-CN.md)

# Bot for Break the Code

**Le jeu de déduction, avec des bots qui trouvent le code**

<a href="https://bot-for-break-the-code.pages.dev"><img src="images/jouer-fr.svg" width="257" height="60" alt="Jouer en ligne"></a>

Rien à installer (page d'environ 1 Mo à charger) · ordinateur, tablette ou téléphone · 2 à 4 joueurs · français, anglais, chinois

<!-- Photos et vidéos à ajouter ici -->

</div>

*The deduction game Break the Code on the web and in a terminal, with bots written in C++. Unofficial fan project — [read in English](README.en.md).*

---

## Le jeu en bref

Vingt tuiles numérotées de 0 à 9, noires ou blanches (les deux 5 sont verts). Chacun reçoit 5 tuiles (4 à quatre
joueurs), rangées dans l'ordre croissant et cachées aux autres. Six cartes Question sont sur la table : à son tour, on en
choisit une, les joueurs répondent, et chacun recoupe les indices. Le but est de deviner les tuiles de l'adversaire à
deux joueurs, celles restées au centre à trois ou quatre.

Règles officielles : [en français](https://iello.fr/wp-content/uploads/2019/08/BTC_rulebook_FR.pdf) (PDF, 10,5 Mo) ·
[in English](https://iellogames.com/wp-content/uploads/2019/08/Break-the-Code_Rulebook_EN_Light.pdf) (PDF, 10,4 Mo)

## Ce que fait le programme

- **Jouer** entre humains, contre des bots, ou les deux.
- **Avec ou sans le vrai jeu** : l'application distribue les tuiles et les cartes, ou bien suit une partie physique.
- **Déduire** : à chaque réponse, chaque bot élimine les mains qui la contredisent, puis celles qui sont incompatibles
  avec les tuiles déjà certaines. Un observateur externe fait de même sans connaître aucune main.
- **Simuler** jusqu'à un million de parties entre bots, avec leur classement.
- **Choisir sa langue** sur le site : français, anglais (Royaume-Uni) ou chinois simplifié, avec les règles dans la
  langue choisie (en chinois, où l'éditeur n'en publie pas, un résumé écrit pour le site).

Les annonces du code se font entre joueurs : le programme ne les vérifie pas. La partie s'arrête quand les bots et
l'observateur ont tout déduit.

## Les bots

Trois façons de choisir la question :

| Bot | Sa question |
|---|---|
| Aléatoire | au hasard parmi les six |
| Espérance | celle qui laisse en moyenne le moins de mains possibles |
| Entropie | celle qui apporte en moyenne le plus d'information |

Tour moyen auquel un bot connaît toutes les mains (tous les bots de la table jouant de la même façon, 100 000 parties
par case) :

| Joueurs | Aléatoire | Espérance | Entropie |
|:-:|:-:|:-:|:-:|
| 2 | 15,9 | 9,6 | 9,6 |
| 3 | 11,6 | 7,2 | 7,2 |
| 4 | 7,9 | 4,9 | 4,9 |

Moyennes sur les parties trouvées, soit plus de 99,7 % d'entre elles.

## Version terminal (Windows)

[`breakthecode_complet.exe`](Version%20Terminal/breakthecode_complet.exe) (2,9 Mo à télécharger, autant sur le disque :
rien à installer) se lance seul, sur un PC 64 bits. Il est
compilé pour **4 joueurs** : pour 2 ou 3, changer `nbJoueurs` dans [`main.h`](Version%20Terminal/main.h) et recompiler,
depuis le dossier `Version Terminal` :

```
g++ -std=c++17 -O2 -static main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_complet
```

## Version web

La page reprend le même code C++, sans le modifier, compilé en WebAssembly avec
[Emscripten](https://emscripten.org/). Tout tient dans un seul fichier de 2,1 Mo,
[`index.html`](Version%20Web/index.html), qui s'ouvre aussi hors connexion.

```
python3 "Version Web/src/construire.py"
```

## Contenu du dépôt

| Dossier | Contenu |
|---|---|
| `Version Terminal/` | le jeu et les bots en C++, le programme Windows |
| `Version Web/src/` | l'interface et le lien avec le code C++ |
| `Version Web/index.html` | le site, prêt à l'emploi |
| `images/` | le bouton des README |

## Vibe Codage

- **Modèle et période** : vibe codé par Raphaël Garivier en utilisant Claude Sonnet 5.6 (High) de décembre 2026 à
  janvier 2027.
- **Ce qui a été vibe codé** : la version web (propositions de design, interface, lien avec le code C++, traductions,
  résumé des règles en chinois) et ce README avec ses traductions.
- **Ce que Raphaël a fait lui-même** : le jeu en C++ de `Version Terminal/` (règles, déductions, bots, simulations,
  version terminal ; seul l'affichage caché des mains a été écrit en grande partie avec une IA), ainsi que les idées,
  les choix et les demandes de modification de la version web.

---

*Break the Code* est un jeu de Ryohei Kurahashi, édité par IELLO ; son nom est une marque de l'éditeur. Ce projet
personnel n'est pas officiel et n'a aucun lien avec l'auteur ni l'éditeur. Polices : Roboto (Apache 2.0) et Courier
Prime (SIL OFL).
