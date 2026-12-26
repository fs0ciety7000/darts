# Plan de refonte

Statut : proposition, à valider. Rien n'est codé.

## Constats sur la v2

- Recharger la page ou « Reprendre » efface la partie : `saveRounds` et `saveCricket` existent dans l'API, aucun
  écran ne les appelle.
- X01 : pas de tour actif ni d'annulation ; des valeurs impossibles (59) sont acceptées ; un reste de 1 compte comme
  dépassé alors que la sortie double n'est pas jouée.
- Cricket : une touche de trop ne s'annule pas. Shanghai : la victoire immédiate manque.
- API sans authentification : n'importe qui peut modifier ou supprimer une partie (`PATCH`, `DELETE`).
- Résultats enregistrés par nom : deux joueurs homonymes se mélangent.
- `npm audit` : 25 failles, dont 2 critiques (`next`, `cross-spawn`). Aucun test.

## Stack proposée

| | A. Vite + React + PocketBase (recommandée) | B. Next.js 16 + Neon |
|---|---|---|
| Hors ligne | oui, la partie vit sur l'appareil puis se synchronise | à construire contre le rendu serveur |
| Hébergement | un conteneur sur Coolify | Vercel et Neon |
| Comptes | fournis par PocketBase | à ajouter |
| Coût du changement | migration des parties existantes | faible |

Choix A : l'application est un outil tactile, sans besoin de rendu serveur. Retirés : framer-motion, recharts, Radix,
lucide. Cœur : une partie est une liste de tours, les scores se recalculent ; tout tour passé se corrige.

## Lots

1. **Moteur** : X01, Cricket, Shanghai en TypeScript pur, testés (fin exacte, dépassement, correction, annulation, égalités).
2. **Interface** : écrans des maquettes, clair et sombre, clavier et lecteur d'écran, tests axe et Playwright.
3. **Données** : PocketBase, règles d'accès, partie locale d'abord, synchronisation, import des parties Neon.
4. **Mise en ligne** : conteneur, CI `.forgejo/workflows/`, Coolify, puis retrait de l'ancienne version après accord.
