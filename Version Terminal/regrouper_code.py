from pathlib import Path

DOSSIER = Path(__file__).resolve().parent  # dossier du script, d'où qu'on le lance
SORTIE = DOSSIER / "sortie.txt"


def lire(chemin):
    try:
        return chemin.read_text(encoding="utf-8-sig")
    except UnicodeDecodeError:
        # anciens fichiers Windows (accents en ANSI)
        return chemin.read_text(encoding="cp1252", errors="replace")


fichiers = sorted(
    f for f in DOSSIER.iterdir()
    if f.is_file() and f.suffix.lower() in (".cpp", ".h")
)

blocs = [f"--------------------------------> {f.name} :\n{lire(f).rstrip()}\n" for f in fichiers]
SORTIE.write_text("\n".join(blocs), encoding="utf-8")

print(f"{len(fichiers)} fichier(s) écrit(s) dans {SORTIE}")