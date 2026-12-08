# PWA

## Manifest

`public/manifest.json` :

| Champ | Valeur |
|---|---|
| `name` / `short_name` | AxTrack |
| `start_url` / `scope` | `/` |
| `display` | `standalone` |
| `orientation` | `portrait` |
| `background_color` / `theme_color` | `#1A1A1A` |
| `lang` | `fr` |

Il est référencé par la `metadata` de `src/app/layout.tsx`, qui définit aussi :

- `appleWebApp` : `capable`, `statusBarStyle: "default"` (pas `black-translucent` : flou système sous la barre de statut depuis iOS 26 ; la barre est teintée par `theme-color` avant iOS 26, puis par l'élément fixe collé en haut d'écran — cf. `.exercise-carousel__status-bar`, qui la rend orange sur le détail d'exercice), titre AxTrack ;
- les icônes (favicon, apple-touch-icon) ;
- le `viewport` : `viewportFit: "cover"`, `themeColor: "#1A1A1A"`, `colorScheme: "dark"`. Le zoom n'est pas bloqué, pour l'accessibilité ; le zoom au focus est évité par des inputs d'au moins 16 px.

## Icônes

Les icônes sont générées depuis le monogramme officiel (`AxTrack/Logo/SVG/Ax Track-10.svg` : A vert, X orange) sur fond `#1A1A1A`.

| Fichier | Taille | Usage |
|---|---|---|
| `public/icons/axtrack-192x192.png` / `-512x512.png` | 192 / 512 | `purpose: "any"` |
| `public/icons/axtrack-maskable-192x192.png` / `-512x512.png` | 192 / 512 | `purpose: "maskable"` (monogramme réduit à 56 %, dans la zone sûre) |
| `public/icons/apple-touch-icon.png` | 180 | écran d'accueil iOS |
| `public/favicon-32.png` | 32 | onglet du navigateur |

Pour les régénérer : `node scripts/generate-icons.mjs`. Le script utilise `sharp`, déjà présent comme dépendance de Next. Les tracés du monogramme sont recopiés dans le script, qui ne dépend donc pas du dossier Logo.

## Service worker

`public/sw.js` est enregistré par `AppShell` **en production uniquement**, pour éviter les caches obsolètes en développement.

- **Stratégie network-first** : chaque GET de même origine part sur le réseau. Une réponse `ok` est copiée dans le cache, et le cache sert de repli hors ligne.
- **Jamais en cache** :
  - les requêtes vers l'API, qui est une autre origine et dont les données sont privées ;
  - les requêtes autres que GET ;
  - les chemins `/api/*` ;
  - les réponses opaques ou en erreur.
- **Précache** à l'installation : `/offline`, le manifest, l'icône 192 et `DumbellCross.webp`.
- **Repli** : une navigation sans réseau ni copie en cache affiche `/offline`.
- **Déconnexion** : `logout()` vide tous les caches.

### Versionnage du cache

`CACHE_NAME = "axtrack-v1"`. Il faut l'incrémenter (`axtrack-v2`…) à chaque changement de la liste précachée ou de la stratégie.

- À l'activation, les caches d'un autre nom sont supprimés.
- `skipWaiting()` et `clients.claim()` font prendre la main au nouveau SW sans attendre la fermeture des onglets.

## Mode hors ligne

`/offline` est une page statique au style AxTrack, avec un bouton pour réessayer. Les écrans de données ont besoin de l'API : hors ligne, ils affichent leur `ErrorState`.

## Safe areas et comportement « app »

- `viewport-fit=cover` et `env(safe-area-inset-*)`, via les variables `$safe-*` :
  - en-têtes et pages : padding haut ;
  - bottom navbar, bottom sheets et toasts : padding bas.
- Hauteur en `100dvh`, pour suivre la barre d'URL mobile.
- `overscroll-behavior: none`, pour supprimer le rebond et le pull-to-refresh.
- `-webkit-tap-highlight-color: transparent`.
- Inputs d'au moins 16 px, ce qui évite le zoom automatique d'iOS au focus.
- Retour haptique : `navigator.vibrate?.(10)` (`hapticTap`). Il est sans effet sur iOS, qui n'expose pas cette API.

## Persistance du chrono

`WorkoutSessionContext` (`src/context/WorkoutSessionContext.tsx`) enregistre la séance en cours dans `localStorage` (`axtrack.active-session`) sous la forme `{ workoutId, startedAt, endedAt }`.

- Le temps affiché vaut `(endedAt ?? Date.now()) - startedAt`. Le chrono reste donc juste après un rechargement, la fermeture de la PWA ou une mise en veille.
- Un **seul** `setInterval` d'une seconde, dans le provider, tourne seulement pendant une séance active.
- « Terminer » fige le chrono (`finish()`) avant le récapitulatif. « Valider » remet tout à zéro, séries cochées comprises.
- Les séries cochées sont stockées par exercice (`axtrack.checked.<id>`).
