# Direction artistique

Statut : ébauche, à valider. Maquettes : https://claude.ai/artifact/4HtQeJpzBSbPzTfgcDz5mn

## Idée

Le score se lit de loin et se saisit d'un doigt. En partie, l'écran est un tableau : une ligne par tour, une colonne
par joueur, le reste en grand en tête. La colonne de la personne qui joue a une tête verte ; le reste est noir sur
blanc.

## Partie X01

- Le premier à zéro gagne, sur n'importe quelle fléchette (pas de sortie double). Au-delà de zéro, le tour ne compte
  pas. Un reste de 1 est jouable. Les autres continuent pour les places.
- Saisie au choix : par fléchette (pavé 1 à 20, Double et Triple à la demande) ou total du tour (0 à 180, totaux
  impossibles refusés). Le passage au joueur suivant est automatique.
- Toucher une case du tableau corrige ce tour ; les restes se recalculent.
- Tablette et grand écran : tableau et pavé côte à côte. Téléphone : tableau au-dessus du pavé.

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

Atkinson Hyperlegible Next (400, 600, 800), auto-hébergée. Texte 17 px, minimum 14 px. Restes : 40 px sur téléphone,
7,4vw sur grand écran.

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

Shanghai en partie, Cricket à plus de 3 joueurs, X01 à plus de 4 joueurs, historique complet.
