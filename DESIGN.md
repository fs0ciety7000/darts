# Direction artistique

Statut : ébauche, à valider. Maquettes : https://claude.ai/artifact/4HtQeJpzBSbPzTfgcDz5mn

## Idée

Le score se lit de loin et se saisit d'un doigt. Un seul élément domine chaque écran ; en partie, c'est le reste de
la personne qui joue, sur un grand champ vert. Le reste est noir sur blanc.

## Couleurs

| Jeton | Clair | Sombre | Rôle |
|---|---|---|---|
| `bg` | `#FFFFFF` | `#0B1210` | fond |
| `ink` | `#101613` | `#F2F5F3` | texte, option choisie |
| `mut` | `#53605A` | `#A7B3AD` | texte secondaire |
| `line` | `#D3DAD6` | `#2B3732` | filets décoratifs |
| `edge` | `#76827C` | `#7C8A83` | bord des contrôles |
| `key` | `#EDF1EF` | `#1B2622` | touches |
| `field` | `#00573F` | `#006B4E` | tour actif, action principale |
| `soft` | `#CFE6DB` | `#D3EBE1` | texte secondaire sur `field` |
| `red` | `#B3122B` | `#FF8F97` | erreur et suppression seulement |

Pas de couleur par joueur : un joueur est identifié par son nom et sa place.

## Typographie

Atkinson Hyperlegible Next (400, 600, 800), auto-hébergée. Texte 17 px, minimum 14 px. Score : 176 px sur téléphone,
35vw sur grand écran.

## Règles

- Touches de 48 px ou plus dans le pavé, 44 px au minimum ailleurs, rayon 10 px. Pas d'ombre, de dégradé, d'emoji ni
  d'icône décorative.
- Contraste : 4,5:1 pour le texte, 3:1 pour les bords de contrôle.
- L'état n'est jamais porté par la couleur seule (texte, forme ou `aria-pressed`).
- Chaque fléchette est annoncée par une région `aria-live="polite"`. Clavier complet, focus visible.
- « Annuler » reste visible pendant toute la partie, sans boîte de confirmation.
- Mouvement : aucun par défaut ; rien d'essentiel dans une animation, `prefers-reduced-motion` respecté.
- Thèmes clair et sombre selon le système.

## À dessiner

Shanghai en partie, Cricket à plus de 3 joueurs, dépassement (bust), saisie d'une volée en total, historique complet.
