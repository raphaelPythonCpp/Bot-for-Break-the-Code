#!/usr/bin/env python3
"""Construit ../index.html : le code C++ de « Version Terminal » compilé en WebAssembly (2, 3 et 4 joueurs)
et l'interface, le tout dans un seul fichier.  Lancer après toute modification du code C++ ou de src/.
Il faut Emscripten : em++ dans le PATH, ou la variable EMPP contenant son chemin.
Sans Emscripten, quand seule l'interface change : --meme-moteur reprend le moteur déjà compilé dans index.html."""
import os
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

SRC = Path(__file__).resolve().parent
TERMINAL = SRC.parents[1] / "Version Terminal"
SORTIE = SRC.parent / "index.html"
EMPP = os.environ.get("EMPP") or shutil.which("em++")


def moteur(nb_joueurs, dossier):
    """Compile le jeu pour ce nombre de joueurs (constante de main.h), sur une copie des sources."""
    copie = dossier / f"j{nb_joueurs}"
    copie.mkdir()
    for f in [*TERMINAL.glob("*.cpp"), *TERMINAL.glob("*.h")]:
        shutil.copy(f, copie / f.name)
    entete = copie / "main.h"
    texte, n = re.subn(r"const int nbJoueurs = \d;", f"const int nbJoueurs = {nb_joueurs};",
                       entete.read_text(encoding="utf-8"))
    if n != 1:
        raise SystemExit("main.h : la ligne « const int nbJoueurs = … » est introuvable")
    entete.write_text(texte, encoding="utf-8")
    js = copie / "moteur.js"
    subprocess.run([EMPP, "-std=c++17", "-O3", "--no-entry", "-Dmain=main_terminal",
                    f"-I{SRC / 'stub'}", f"-I{copie}", *map(str, sorted(copie.glob("*.cpp"))), str(SRC / "pont.cpp"),
                    "-o", str(js), "-sMODULARIZE=1", f"-sEXPORT_NAME=creerMoteur{nb_joueurs}",
                    "-sSINGLE_FILE=1", "-sSINGLE_FILE_BINARY_ENCODE=0", "-sENVIRONMENT=web,node", "-sFILESYSTEM=0",
                    "-sALLOW_MEMORY_GROWTH=1", "-sINITIAL_MEMORY=167772160",
                    "-sEXPORTED_RUNTIME_METHODS=cwrap"], check=True)
    return js.read_text(encoding="utf-8")


def moteurs_gardes():
    """Le premier script de index.html : les moteurs tels qu'ils ont été compilés la dernière fois."""
    page = SORTIE.read_text(encoding="utf-8")
    debut = page.index("<script>") + len("<script>")
    return page[debut:page.index("</script>", debut)]


def main():
    if "--meme-moteur" in sys.argv[1:]:
        moteurs = moteurs_gardes()
    elif EMPP:
        with tempfile.TemporaryDirectory() as d:
            moteurs = "\n".join(moteur(n, Path(d)) for n in (2, 3, 4))
    else:
        raise SystemExit(__doc__)
    lire = lambda nom: (SRC / nom).read_text(encoding="utf-8")
    page = lire("page.html")
    for marque, contenu in (("/*STYLE*/", lire("polices.css") + lire("style.css")),
                            ("/*MOTEURS*/", moteurs), ("/*APPLI*/", lire("langues.js") + lire("appli.js"))):
        if "</script" in contenu or "</style" in contenu:
            raise SystemExit(f"{marque} : balise fermante dans le contenu")
        page = page.replace(marque, contenu, 1)
    # remplacement d'un coup : la page ouverte ou testée n'est jamais à moitié écrite
    brouillon = SORTIE.with_suffix(".tmp")
    brouillon.write_text(page, encoding="utf-8")
    os.replace(brouillon, SORTIE)
    print(f"{SORTIE} : {SORTIE.stat().st_size / 1e6:.1f} Mo")


if __name__ == "__main__":
    main()
