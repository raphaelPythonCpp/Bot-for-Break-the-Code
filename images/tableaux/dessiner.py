#!/usr/bin/env python3
"""Dessine les tableaux du README (noms sur des tuiles du jeu) : large et étroit (téléphone), thème clair et sombre.

Les textes sont ci-dessous : les modifier ici puis relancer `python3 images/tableaux/dessiner.py`. Le script met aussi à
jour le texte de remplacement (alt) des images dans README.md. Texte converti en tracés : même rendu partout.
Nécessite fontTools et les polices Roboto et Noto Sans CJK.
"""
import re
from html import escape
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.ttLib import TTCollection, TTFont

ICI = Path(__file__).resolve().parent
README = ICI.parent.parent / "README.md"
ROBOTO = "/usr/share/fonts/truetype/roboto/unhinted/RobotoTTF/Roboto-{}.ttf"
NOTO = "/usr/share/fonts/opentype/noto/NotoSansCJK-{}.ttc"

# ---------- textes ----------

DOSSIERS = ("Version Terminal/", "Version Web/src/", "Version Web/serveur/", "Version Web/index.html", "Version Web/regles_zh-CN.pdf", "images/")

TABLEAUX = {
    "fr": {
        "bots": (("Bot", "Sa question"), (
            ("Aléatoire", "au hasard parmi les six"),
            ("Espérance", "celle qui laisse en moyenne le moins de mains possibles"),
            ("Entropie", "celle qui apporte en moyenne le plus d'information"))),
        "tours": (("Joueurs", "Aléatoire", "Espérance", "Entropie"), (
            ("2", "15,9", "9,6", "9,6"), ("3", "11,6", "7,2", "7,2"), ("4", "7,9", "4,9", "4,9"))),
        "vitesse": (("Joueurs", "Parties par seconde", "10 000 parties"), (
            ("2", "1 200 à 1 300", "7 à 8 s"), ("3", "1 000 à 1 100", "9 à 10 s"), ("4", "2 000 à 2 500", "4 à 5 s"))),
        "depot": (("Dossier", "Contenu"), tuple(zip(DOSSIERS, (
            "le jeu et les bots en C++, les programmes Windows",
            "l'interface et le lien avec le code C++",
            "le serveur du site : entrée et Améliorations",
            "le site, prêt à l'emploi",
            "les règles traduites en chinois (non officiel)",
            "les images du README (boutons, tableaux, boîte)")))),
    },
    "en": {
        "bots": (("Bot", "Its question"), (
            ("Random", "any of the six"),
            ("Expectation", "the one that leaves the fewest possible hands on average"),
            ("Entropy", "the one that brings the most information on average"))),
        "tours": (("Players", "Random", "Expectation", "Entropy"), (
            ("2", "15.9", "9.6", "9.6"), ("3", "11.6", "7.2", "7.2"), ("4", "7.9", "4.9", "4.9"))),
        "vitesse": (("Players", "Games per second", "10,000 games"), (
            ("2", "1,200 to 1,300", "7 to 8 s"), ("3", "1,000 to 1,100", "9 to 10 s"), ("4", "2,000 to 2,500", "4 to 5 s"))),
        "depot": (("Folder", "Contents"), tuple(zip(DOSSIERS, (
            "the game and the bots in C++, the Windows programs",
            "the interface and the link to the C++ code",
            "the site's server: sign-in and Improvements",
            "the website, ready to use",
            "the rules translated into Chinese (unofficial)",
            "the images of the README (buttons, tables, box)")))),
    },
    "zh": {
        "bots": (("机器人", "选择的问题"), (
            ("随机", "在 6 张卡中随机选一张"),
            ("期望", "平均而言剩下的可能手牌最少的问题"),
            ("熵", "平均而言带来信息最多的问题"))),
        "tours": (("人数", "随机", "期望", "熵"), (
            ("2", "15.9", "9.6", "9.6"), ("3", "11.6", "7.2", "7.2"), ("4", "7.9", "4.9", "4.9"))),
        "vitesse": (("人数", "每秒局数", "10,000 局"), (
            ("2", "1,200 至 1,300", "7 至 8 秒"), ("3", "1,000 至 1,100", "9 至 10 秒"), ("4", "2,000 至 2,500", "4 至 5 秒"))),
        "depot": (("文件夹", "内容"), tuple(zip(DOSSIERS, (
            "C++ 编写的游戏和机器人，Windows 程序",
            "网页界面以及与 C++ 代码的连接",
            "网站服务器：登录与“改进建议”",
            "可直接使用的网站",
            "规则的中文译本（非官方）",
            "README 中的图片（按钮、表格、桌游盒）")))),
    },
}

# ---------- dessin ----------

VERT, FONCE, NOIR, GRIS = "#2f9e28", "#1f6b17", "#141414", "#8a8f98"
TUILES = ((NOIR, "#fff", VERT), ("#fff", NOIR, VERT), (VERT, "#fff", "#9be08d"))  # fond, encre, bord
THEMES = (("", "#1f2328"), ("-sombre", "#f0f6fc"))  # couleurs du texte de GitHub

_polices = {}


def police(texte, gras):
    chinois = any("\u3000" <= c <= "\u9fff" or "\uff00" <= c <= "\uffef" for c in texte)  # sinon Roboto, comme en fr et en
    cle = (chinois, gras)
    if cle not in _polices:
        if chinois:
            f = next(f for f in TTCollection(NOTO.format("Bold" if gras else "Regular")).fonts
                     if f["name"].getDebugName(1).startswith("Noto Sans CJK SC"))
        else:
            f = TTFont(ROBOTO.format("Bold" if gras else "Medium"))
        _polices[cle] = (f.getGlyphSet(), f.getBestCmap(), f["head"].unitsPerEm)
    return (*_polices[cle], ("c" if chinois else "r") + ("g" if gras else "n"))


class Dessin:
    def __init__(self):
        self.defs, self.corps = {}, []

    def largeur(self, texte, taille, gras=False):
        glyphes, cmap, upem, _ = police(texte, gras)
        return sum(glyphes[cmap[ord(c)]].width for c in texte) * taille / upem

    def texte(self, texte, x, y, taille, encre, gras=False, centre=False):
        glyphes, cmap, upem, famille = police(texte, gras)
        if centre:
            x -= self.largeur(texte, taille, gras) / 2
        k, avance, usages = taille / upem, 0, []
        for c in texte:
            nom = cmap[ord(c)]
            stylo = SVGPathPen(glyphes)
            glyphes[nom].draw(stylo)
            if stylo.getCommands():
                ident = f"{famille}{ord(c):x}"
                self.defs[ident] = f'<path id="{ident}" d="{stylo.getCommands()}"/>'
                usages.append(f'<use href="#{ident}" x="{avance}"/>')
            avance += glyphes[nom].width
        self.corps.append(f'<g fill="{encre}" transform="translate({x:.2f} {y:.2f}) scale({k:.5f} {-k:.5f})">{"".join(usages)}</g>')

    def couper(self, texte, taille, place):
        """Découpe en lignes : par mots, ou caractère par caractère en chinois (sans ponctuation en début de ligne)."""
        cjk = "\u3000-\u303f\u4e00-\u9fff\uff00-\uffef"
        lignes = [""]
        for m in re.findall(rf"[{cjk}]|[^\s{cjk}]+|\s+", texte):
            if lignes[-1] and m[0] not in "，。、；：？！）" and self.largeur((lignes[-1] + m).rstrip(), taille) > place:
                lignes.append("")
            if lignes[-1] or not m.isspace():
                lignes[-1] += m
        return [ligne.rstrip() for ligne in lignes]

    def rect(self, x, y, w, h, r, fond, opacite=1, plus=""):
        self.corps.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{fond}" fill-opacity="{opacite}"{plus}/>')

    def tuile(self, x, y, w, h, rang, lignes, taille):
        fond, encre, bord = TUILES[rang % 3]
        self.rect(x, y + 3, w, h, 8, FONCE)
        self.rect(x + 1.2, y + .2, w - 2.4, h - 2.4, 7, fond, 1, f' stroke="{bord}" stroke-width="2.4"')
        haut = y + (h - 2) / 2 - (len(lignes) - 1) * taille * .6 + taille * .36
        for i, ligne in enumerate(lignes):
            self.texte(ligne, x + w / 2, haut + i * taille * 1.2, taille, encre, gras=True, centre=True)

    def svg(self, largeur, hauteur, alt):
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{largeur}" height="{hauteur:.0f}" viewBox="0 0 {largeur} {hauteur:.0f}" '
                f'role="img" aria-label="{escape(alt)}"><defs>{"".join(self.defs.values())}</defs>{"".join(self.corps)}</svg>\n')


def noms_et_textes(d, entete, lignes, encre, c1, taille, alt):
    """Deux colonnes : nom sur une tuile, texte à droite (large : tous ; étroit : les bots)."""
    W = 720 if c1 >= 170 else 360
    d.texte(entete[0], 14, 24, taille, encre, gras=True)
    d.texte(entete[1], c1, 24, taille, encre, gras=True)
    y = 40
    for rang, (nom, texte) in enumerate(lignes):
        morceaux = d.couper(texte, taille, W - c1 - 10)
        h = max(48, 24 + len(morceaux) * taille * 1.35)
        d.rect(0, y, W, h, 12, GRIS, .12)
        d.tuile(8, y + h / 2 - 18, c1 - 28, 34, rang, [nom], taille)
        debut = y + h / 2 - (len(morceaux) - 1) * taille * .675 + taille * .36
        for i, morceau in enumerate(morceaux):
            d.texte(morceau, c1, debut + i * taille * 1.35, taille, encre)
        y += h + 6
    return d.svg(W, y - 3, alt)


def cartes_empilees(d, entete, lignes, encre, alt):
    """Écran étroit, noms longs : la tuile, puis le texte dessous."""
    d.texte(f"{entete[0]} · {entete[1]}", 10, 22, 15, encre, gras=True)
    y = 36
    for rang, (nom, texte) in enumerate(lignes):
        morceaux = d.couper(texte, 15, 336)
        h = 60 + len(morceaux) * 20
        d.rect(0, y, 360, h, 12, GRIS, .12)
        d.tuile(10, y + 10, d.largeur(nom, 14, gras=True) + 26, 32, rang, [nom], 14)
        for i, morceau in enumerate(morceaux):
            d.texte(morceau, 12, y + 64 + i * 20, 15, encre)
        y += h + 6
    return d.svg(360, y - 3, alt)


def chiffres(d, entete, lignes, encre, W, c1, taille, alt):
    """Nombre de joueurs sur une tuile, puis une colonne par titre."""
    col = (W - c1) / (len(entete) - 1)
    d.texte(entete[0], c1 / 2, 24, taille, encre, gras=True, centre=True)
    for i, titre in enumerate(entete[1:]):
        d.texte(titre, c1 + col * (i + .5), 24, taille, encre, gras=True, centre=True)
    y = 40
    for rang, ligne in enumerate(lignes):
        d.rect(0, y, W, 48, 12, GRIS, .12)
        d.tuile(c1 / 2 - 20, y + 6, 40, 34, rang, [ligne[0]], 18)
        for i, valeur in enumerate(ligne[1:]):
            d.texte(valeur, c1 + col * (i + .5), y + 30, 16, encre, centre=True)
        y += 54
    return d.svg(W, y - 3, alt)


def texte_alt(entete, lignes):
    return " | ".join(entete) + ". " + " ".join(" : ".join(ligne) + "." if len(ligne) == 2 else " | ".join(ligne) + "." for ligne in lignes)


def main():
    readme = README.read_text(encoding="utf-8")
    for langue, tableaux in TABLEAUX.items():
        for nom, (entete, lignes) in tableaux.items():
            alt = texte_alt(entete, lignes)
            for suffixe, encre in THEMES:
                large, etroit = Dessin(), Dessin()
                if nom == "bots":
                    a = noms_et_textes(large, entete, lignes, encre, 170, 16, alt)
                    b = noms_et_textes(etroit, entete, lignes, encre, 134, 15, alt)
                elif nom == "depot":
                    a = noms_et_textes(large, entete, lignes, encre, 270, 16, alt)
                    b = cartes_empilees(etroit, entete, lignes, encre, alt)
                else:
                    a = chiffres(large, entete, lignes, encre, 520, 110, 16, alt)
                    b = chiffres(etroit, entete, lignes, encre, 360, 72, 14, alt)
                (ICI / f"{nom}-{langue}{suffixe}.svg").write_text(a, encoding="utf-8")
                (ICI / f"{nom}-{langue}-etroit{suffixe}.svg").write_text(b, encoding="utf-8")
            readme = re.sub(rf'(<img src="images/tableaux/{nom}-{langue}\.svg" alt=")[^"]*(")', lambda m: m[1] + escape(alt) + m[2], readme)
    README.write_text(readme, encoding="utf-8")
    fichiers = list(ICI.glob("*.svg"))
    print(f"{len(fichiers)} images, {sum(f.stat().st_size for f in fichiers) / 1000:.0f} Ko au total")


if __name__ == "__main__":
    main()
