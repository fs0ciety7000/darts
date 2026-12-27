# État

## Fait
- X01 : moteur `src/lib/x01.ts` (tours rejoués à chaque changement), testé par `npm test`.
- Interface refaite : tokens de couleur dans `src/app/globals.css` (sombre et clair selon le système), Archivo.
- Next 16, React 19.3 ; `npm audit` à 0. `overrides` esbuild : à retirer quand drizzle-kit n’utilisera plus `@esbuild-kit`.
- Partie en cours gardée dans le navigateur (`useSavedState`), résultat enregistré après confirmation.

## Règle X01
`config.outRule` : `double` (défaut, aussi pour les parties sans ce champ) ou `single`.

## Suite
- Valider la prévisualisation, puis fusionner.
- Les routes d'API n'ont pas d'authentification, y compris `DELETE /api/games/[id]`.
