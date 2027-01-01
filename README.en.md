<div align="center">

[Français](README.md) · **English** · [中文](README.zh-CN.md)

# Bot for Break the Code

**The deduction game, with bots that crack the code**

<a href="https://bot-for-break-the-code.pages.dev"><img src="images/jouer-en.svg" width="228" height="60" alt="Play online"></a>

Nothing to install (about 1 MB to load) · computer, tablet or phone · 2 to 4 players · English, French, Chinese

<!-- Photos and videos to be added here -->

</div>

*Break the Code on the web and in a terminal, with bots written in C++. Unofficial fan project.*

---

## The game in brief

Twenty tiles numbered 0 to 9, black or white (both 5s are green). Each player gets 5 tiles (4 with four players),
sorted in ascending order and hidden from the others. Six Question cards lie on the table: on your turn you pick one,
the players answer, and everyone cross-checks the clues. The aim is to work out your opponent's tiles with two players,
or the tiles left in the middle with three or four.

Official rules: [in English](https://iellogames.com/wp-content/uploads/2019/08/Break-the-Code_Rulebook_EN_Light.pdf) (PDF, 10.4 MB) · [in French](https://iello.fr/wp-content/uploads/2019/08/BTC_rulebook_FR.pdf) (PDF, 10.5 MB)

## What the program does

- **Play** with other people, against bots, or both.
- **With or without the physical game**: the app deals the tiles and cards, or follows a game played on a real table.
- **Deduce**: after every answer, each bot rules out the hands that contradict it, then those that clash with tiles
  already known for certain. An outside observer does the same without knowing any hand.
- **Simulate** up to a million games between bots, and rank them.
- **Pick your language** on the website: English (UK), French or simplified Chinese, with the rules in that language
  (the publisher offers no rules in Chinese, so the site gives its own summary).

Guesses are made between the players: the program does not check them. A game ends once the bots and the observer have
worked everything out.

## The bots

Three ways of choosing a question:

| Bot | Its question |
|---|---|
| Random | any of the six |
| Expectation | the one that leaves the fewest possible hands on average |
| Entropy | the one that brings the most information on average |

Average turn at which a bot knows every hand (all bots at the table playing the same way, 100,000 games per cell):

| Players | Random | Expectation | Entropy |
|:-:|:-:|:-:|:-:|
| 2 | 15.9 | 9.6 | 9.6 |
| 3 | 11.6 | 7.2 | 7.2 |
| 4 | 7.9 | 4.9 | 4.9 |

Averages over the games in which the bot found every hand, which is more than 99.7% of them.

## Terminal version (Windows)

[`breakthecode_complet.exe`](Version%20Terminal/breakthecode_complet.exe) (2.9 MB to download, the same on disk: nothing
to install) runs on its own on a 64-bit PC. Its menus and messages are in French (the questions are shown in English) and it is built for **4 players**: for 2 or 3, change
`nbJoueurs` in [`main.h`](Version%20Terminal/main.h) and rebuild from the `Version Terminal` folder:

```
g++ -std=c++17 -O2 -static main.cpp jeu.cpp bot.cpp input.cpp questions.cpp -o breakthecode_complet
```

## Web version

The page uses the same C++ code, unchanged, compiled to WebAssembly with [Emscripten](https://emscripten.org/).
Everything fits in a single 2.1 MB file, [`index.html`](Version%20Web/index.html), which also opens offline.

```
python3 "Version Web/src/construire.py"
```

## What is in the repository

| Folder | Contents |
|---|---|
| `Version Terminal/` | the game and the bots in C++, the Windows program |
| `Version Web/src/` | the interface and the link to the C++ code |
| `Version Web/index.html` | the website, ready to use |
| `images/` | the button of the READMEs |

## Vibe coding

- **Model and period**: vibe coded by Raphaël Garivier using Claude Sonnet 5.6 (High) from December 2026 to January 2027.
- **What was vibe coded**: the web version (design proposals, interface, link to the C++ code, translations, summary of
  the rules in Chinese) and this README with its translations.
- **What Raphaël did personally**: the C++ game in `Version Terminal/` (rules, deductions, bots, simulations, terminal
  version; only the hidden display of hands was largely written with an AI), as well as the ideas, choices and change
  requests for the web version.

---

*Break the Code* is a game by Ryohei Kurahashi, published by IELLO; its name is a trademark of the publisher. This
personal project is not official and has no link with the designer or the publisher. Fonts: Roboto (Apache 2.0) and
Courier Prime (SIL OFL).
