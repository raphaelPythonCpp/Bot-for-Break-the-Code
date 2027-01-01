"""Prépare le dossier à mettre en ligne : le jeu, l'écran d'entrée, le PDF, le serveur et ses routes.  python3 preparer.py <dossier>

Puis : wrangler pages deploy <dossier> --project-name bot-for-break-the-code --branch main
(la liaison D1 « DB » et les secrets CLE et MDP_ADMIN sont des réglages du projet Pages, déjà posés).
"""
import shutil
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent

if len(sys.argv) != 2:
    raise SystemExit(__doc__)
dossier = Path(sys.argv[1])
dossier.mkdir(parents=True, exist_ok=True)
for source, nom in ((ICI.parent / "index.html", "index.html"), (ICI.parent / "regles_zh-CN.pdf", "regles_zh-CN.pdf"),
                    (ICI / "entree.html", "entree.html"), (ICI / "worker.js", "_worker.js"), (ICI / "_routes.json", "_routes.json")):
    shutil.copy(source, dossier / nom)
print(dossier, ":", ", ".join(sorted(f.name for f in dossier.iterdir())))
