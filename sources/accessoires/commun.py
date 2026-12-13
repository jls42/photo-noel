"""Ce que partagent les trois scripts : la table des images, leurs options et l'écriture des thèmes."""
import argparse
import json
from pathlib import Path

ICI = Path(__file__).resolve().parent
THEMES = ICI.parents[1] / 'themes'
COLONNES = 110  # comme dans .prettierrc


def lire(chemin):
    return json.loads(chemin.read_text(encoding='utf-8'))


def lire_options(description, **autres):
    """Les images à traiter, toutes par défaut, et le dossier des thèmes."""
    table = lire(ICI / 'images.json')
    options = argparse.ArgumentParser(description=description)
    options.add_argument('noms', nargs='*', help='images à traiter ; toutes par défaut')
    options.add_argument('--themes', type=Path, default=THEMES, help='un autre dossier de thèmes, pour essayer')
    for nom, reglages in autres.items():
        options.add_argument(f'--{nom}', **reglages)
    choix = options.parse_args()
    inconnues = [nom for nom in choix.noms if nom not in table]
    if inconnues:
        options.error(f'absentes de images.json : {", ".join(inconnues)}')
    choix.images = {nom: table[nom] for nom in choix.noms or table}
    return choix


def declarations(theme, nom):
    """Les entrées d'un thème qui utilisent cette image : il peut y en avoir plusieurs, une par couleur."""
    return [image for image in theme['images'].values() if image['fichier'] == f'{nom}.webp']


def brut(valeur):
    return json.dumps(valeur, ensure_ascii=False)


def en_ligne(valeur):
    if isinstance(valeur, dict) and valeur:
        return '{ ' + ', '.join(f'{brut(cle)}: {en_ligne(v)}' for cle, v in valeur.items()) + ' }'
    if isinstance(valeur, list):
        return '[' + ', '.join(map(en_ligne, valeur)) + ']'
    return brut(valeur)


def compose(valeur):
    return isinstance(valeur, (dict, list))


def a_couper(valeur):
    """Prettier coupe toujours une liste de plusieurs objets, et donc tout ce qui la contient."""
    if not compose(valeur):
        return False
    enfants = list(valeur.values() if isinstance(valeur, dict) else valeur)
    longs = [v for v in enfants if compose(v) and len(v) > 1]
    liste = isinstance(valeur, list) and len(longs) == len(valeur) > 1
    return liste or any(map(a_couper, enfants))


def reste_en_ligne(valeur, ligne, occupe):
    tient = occupe + len(ligne) <= COLONNES and not a_couper(valeur)
    return tient or not valeur or not compose(valeur)


def mettre_en_forme(valeur, marge='', occupe=0):
    """Le JSON tel que Prettier l'écrit : sur une ligne s'il tient, sinon un élément par ligne."""
    ligne = en_ligne(valeur)
    if reste_en_ligne(valeur, ligne, occupe):
        return ligne
    objet = isinstance(valeur, dict)
    elements = list(valeur.items() if objet else enumerate(valeur))
    suite = marge + '  '
    lignes = []
    for rang, (cle, element) in enumerate(elements, 1):
        debut = f'{suite}{brut(cle)}: ' if objet else suite
        virgule = rang < len(elements)
        lignes.append(debut + mettre_en_forme(element, suite, len(debut) + virgule))
    ouvrant, fermant = '{}' if objet else '[]'
    return f'{ouvrant}\n' + ',\n'.join(lignes) + f'\n{marge}{fermant}'


def ecrire_theme(chemin, theme):
    chemin.write_text(mettre_en_forme(theme) + '\n', encoding='utf-8')
