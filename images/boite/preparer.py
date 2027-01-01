#!/usr/bin/env python3
"""Prépare les images de la boîte du jeu pour le README, à partir de la photo officielle (© IELLO) :
la boîte détourée et penchée à gauche du titre, sa
symétrique à droite (forme en miroir, inscriptions à l'endroit), puis droite avec sa source pour « Le jeu en bref ».

    python3 images/boite/preparer.py [photo.jpg]      (sans argument : télécharge la photo avec curl)

Nécessite Pillow et les polices Roboto et Noto Sans CJK.
"""
import io
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFont, ImageOps

ICI = Path(__file__).resolve().parent
PHOTO = "https://iello.fr/wp-content/uploads/2019/08/Break-the-Code_Mockup-2019_light.jpg"
PENCHE = 10                                   # degrés, haut vers l'extérieur
TITRE = 56                                    # largeur affichée de chaque boîte penchée, en px
JEU = {"fr": 93, "en": 93, "zh": 63}          # largeur affichée dans « Le jeu en bref » : même hauteur que le texte
SOURCE = {"fr": "Image : © IELLO", "en": "Image: © IELLO", "zh": "图片：© IELLO"}
ROBOTO = "/usr/share/fonts/truetype/roboto/unhinted/RobotoTTF/Roboto-Medium.ttf"
NOTO = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
GRIS = (139, 148, 158, 255)                   # lisible en thème clair comme en thème sombre
# coins des deux faces sur la photo : haut gauche, haut droit, bas droit, bas gauche
FACES = (((50, 58), (137, 51), (137, 848), (50, 827)),       # tranche
         ((137, 51), (557, 69), (557, 776), (137, 848)))     # dessus
DENSITE = 3                                   # pixels d'image par pixel affiché


def enveloppe(points):
    """Enveloppe convexe (chaîne monotone) : le contour d'une boîte vue en perspective est convexe."""
    def demi(pts):
        pile = []
        for p in pts:
            while len(pile) > 1 and (pile[-1][0] - pile[-2][0]) * (p[1] - pile[-2][1]) <= (pile[-1][1] - pile[-2][1]) * (p[0] - pile[-2][0]):
                pile.pop()
            pile.append(p)
        return pile[:-1]
    pts = sorted(set(points))
    return demi(pts) + demi(pts[::-1])


def detourer(photo):
    """Retire le fond blanc sans toucher au bandeau blanc de la boîte."""
    r, v, b = photo.split()
    matiere = ImageChops.darker(ImageChops.darker(r, v), b).point(lambda x: 255 if x < 232 else 0)
    points = []
    for y in range(photo.height):
        boite = matiere.crop((0, y, photo.width, y + 1)).getbbox()
        if boite:
            points += [(boite[0], y), (boite[2], y), (boite[0], y + 1), (boite[2], y + 1)]
    k = 4                                     # masque dessiné quatre fois plus grand, pour des bords lisses
    masque = Image.new("L", (photo.width * k, photo.height * k), 0)
    ImageDraw.Draw(masque).polygon([(x * k, y * k) for x, y in enveloppe(points)], fill=255)
    sortie = photo.convert("RGBA")
    sortie.putalpha(masque.resize(photo.size, Image.LANCZOS))
    cadre = sortie.getchannel("A").getbbox()
    return sortie.crop(cadre), cadre[:2]


def perspective(depuis, vers):
    """Les huit coefficients de Pillow : pour chaque point de « depuis », le point de « vers » où prendre la couleur."""
    lignes = []
    for (u, v), (x, y) in zip(depuis, vers):
        lignes.append([u, v, 1, 0, 0, 0, -u * x, -v * x, x])
        lignes.append([0, 0, 0, u, v, 1, -u * y, -v * y, y])
    for i in range(8):                        # pivot de Gauss
        pivot = max(range(i, 8), key=lambda k: abs(lignes[k][i]))
        lignes[i], lignes[pivot] = lignes[pivot], lignes[i]
        for k in range(8):
            if k != i:
                r = lignes[k][i] / lignes[i][i]
                lignes[k] = [a - r * b for a, b in zip(lignes[k], lignes[i])]
    return [lignes[i][8] / lignes[i][i] for i in range(8)]


def symetrique(boite, origine):
    """La boîte vue en miroir (axe vertical), chaque face gardant son dessin à l'endroit."""
    sortie = ImageOps.mirror(boite)
    couleurs, k = sortie.convert("RGB"), 4
    for face in FACES:
        coins = [(x - origine[0], y - origine[1]) for x, y in face]
        hg, hd, bd, bg = [(boite.width - x, y) for x, y in coins]
        cible = [hd, hg, bg, bd]              # le miroir échange la gauche et la droite
        redressee = boite.convert("RGB").transform(boite.size, Image.PERSPECTIVE, perspective(cible, coins), Image.BICUBIC)
        masque = Image.new("L", (boite.width * k, boite.height * k), 0)
        ImageDraw.Draw(masque).polygon([(x * k, y * k) for x, y in cible], fill=255)
        couleurs.paste(redressee, (0, 0), masque.resize(boite.size, Image.LANCZOS))
    couleurs.putalpha(sortie.getchannel("A"))
    return couleurs


def pencher(boite, angle):
    penchee = boite.rotate(angle, Image.BICUBIC, expand=True)
    return a_la_largeur(penchee.crop(penchee.getchannel("A").getbbox()), TITRE * DENSITE)


def a_la_largeur(image, largeur):
    return image.resize((largeur, round(image.height * largeur / image.width)), Image.LANCZOS)


def enregistrer(image, nom):
    image.save(ICI / nom, "WEBP", quality=88, method=6)
    print(f"{nom} : {image.width}×{image.height}, {(ICI / nom).stat().st_size / 1000:.0f} Ko")


def main():
    if len(sys.argv) > 1:
        octets = Path(sys.argv[1]).read_bytes()
    else:                                     # le serveur ne répond pas au client HTTP de Python
        octets = subprocess.run(["curl", "-fsSL", "--max-time", "60", PHOTO], check=True, capture_output=True).stdout
    boite, origine = detourer(Image.open(io.BytesIO(octets)).convert("RGB"))
    enregistrer(pencher(boite, PENCHE), "titre-gauche.webp")
    enregistrer(pencher(symetrique(boite, origine), -PENCHE), "titre-droite.webp")
    for langue, largeur in JEU.items():
        police = ImageFont.truetype(NOTO if langue == "zh" else ROBOTO, round(largeur * DENSITE / 8.4))
        photo = a_la_largeur(boite, largeur * DENSITE)
        bandeau = round(17 * DENSITE)
        image = Image.new("RGBA", (photo.width, photo.height + bandeau), (0, 0, 0, 0))
        image.paste(photo, (0, 0))
        ImageDraw.Draw(image).text((image.width / 2, photo.height + bandeau / 2), SOURCE[langue], font=police, fill=GRIS, anchor="mm")
        enregistrer(image, f"jeu-{langue}.webp")


if __name__ == "__main__":
    main()
