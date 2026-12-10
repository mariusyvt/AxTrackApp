# Authentification

L'authentification est gérée par l'API, avec **better-auth** (voir `docs/AUTH.md` du dépôt AxTrackApi). Le front ne manipule **aucun token** : il s'appuie uniquement sur le cookie de session.

## Cookie de session

- `POST /auth/signin` pose le cookie **httpOnly** `axtrack.session_token`, sur le domaine de l'API.
- Toutes les requêtes passent par `apiFetch` (`src/api/config/api.config.ts`) avec `credentials: "include"`, ce qui envoie le cookie au navigateur à chaque appel.
- Rien n'est écrit dans `localStorage` ni dans `sessionStorage` pour l'authentification. Le champ `token` renvoyé par signin est ignoré.

## Double authentification (code email)

- Sur un appareil non approuvé, `POST /auth/signin` renvoie `{ two_factor_required: true }` sans créer de session : l'API pose un cookie httpOnly `two_factor` (10 min) et envoie un code à 6 chiffres par email.
- `/signin` affiche alors `TwoFactorForm` (`src/components/auth/TwoFactorForm.tsx`) : `POST /auth/two-factor/verify { code, trust_device }` crée la session ; `trust_device` (activé par défaut) évite le code pendant 30 jours sur cet appareil.
- « Renvoyer le code » : `POST /auth/two-factor/resend` (l'ancien code devient invalide).
- Un `401` sur ces routes (cookie `two_factor` expiré) ramène au formulaire email / mot de passe avec « La connexion a expiré, reconnecte-toi ».

## AuthContext

`src/context/AuthContext.tsx`, consommé via `useAuth()` (`src/hooks/useAuth.ts`, qui lève une erreur hors du provider).

| Élément | Rôle |
|---|---|
| Montage | `GET /users/me`. Un `200` signifie connecté et l'objet `user` est gardé ; un `401` signifie déconnecté. Un loader plein écran s'affiche tant que la réponse n'est pas arrivée. |
| `user`, `isAuthenticated` | Utilisateur courant (snake_case, comme l'API). |
| `login(user?)` | Appelé après un signin réussi ; recharge `/users/me` si besoin. |
| `logout()` | `POST /auth/signout`, puis nettoyage local et redirection vers `/signin`. |
| `setUser` / `refreshUser` | Mise à jour après `PATCH /users/me`. |

Le nettoyage local, à la déconnexion ou sur un 401, porte sur :

- les caches du service worker ;
- les séries cochées ;
- la séance en cours et son chrono.

## Gardes de routes

La session vit sur le domaine de l'API : elle n'est **pas lisible** par le serveur Next.js. Les gardes sont donc **côté client**.

| Groupe | Fichier | Règle |
|---|---|---|
| `(auth)` | `src/app/(app)/(auth)/layout.tsx` | Si connecté, redirection vers `/`, sauf `/reset-password` et `/verify-email` (liens reçus par email). |
| `(pages)` | `src/app/(app)/(pages)/layout.tsx` | Si non connecté, redirection vers `/signin`. |

`src/middleware.ts` ne fait **aucune** vérification d'authentification, comme dans Fylt. Lire un cookie posé par un autre domaine produirait de fausses redirections et des boucles. Il choisit seulement entre l'app (smartphone) et la landing (ordinateur, tablette) d'après l'User-Agent (voir [ARCHITECTURE.md](ARCHITECTURE.md#smartphone--ordinateur--middleware-et-landing)). Les liens reçus par email (`/verify-email`, `/reset-password`, `/email-change`) ne sont jamais réécrits.

> Next 16 signale que la convention `middleware` est dépréciée au profit de `proxy`. Le fichier pourra être renommé en `proxy.ts`.

## Gestion des 401

- L'`AuthProvider` enregistre un handler global via `setUnauthorizedHandler()`.
- Toute réponse **401** d'un appel API vide l'état local puis redirige vers `/signin`.
- Exceptions :
  - les routes `/auth/*`, où un 401 signifie « identifiants incorrects » ;
  - les appels faits avec `skipUnauthorizedHandler: true`, comme la vérification initiale de session.

Les autres codes de l'API sont traduits en messages par l'interface :

- **403** au signin : email non vérifié. L'écran affiche un bouton de renvoi du lien (`POST /auth/resend-verification`).
- **429** : limite de requêtes atteinte ; le message de l'API est affiché tel quel.

## Validation du mot de passe

`validatePassword` (`src/utils/validation.utils.ts`) reproduit les règles de l'API : 8 à 128 caractères, au moins une majuscule, une minuscule, un chiffre et un caractère spécial.

Elle est utilisée à l'inscription, à la réinitialisation et au changement de mot de passe. Les erreurs `errors[]` renvoyées par l'API sont affichées sous le champ concerné (`getFieldError`).

## CORS et cookies entre domaines

Le front et l'API tournent sur des **origines différentes**, en développement comme en production.

| | Développement | Production |
|---|---|---|
| Front | `http://localhost:3000` | ex. `https://app.axtrack.fr` |
| API | `http://localhost:4000` | ex. `https://api.axtrack.fr` |

Côté API :

- `CORS_ORIGINS` doit contenir l'origine exacte du front. better-auth l'utilise aussi pour ses `trustedOrigins`.
- La réponse CORS doit porter `Access-Control-Allow-Credentials: true`, ce que fait l'API.
- **En production**, le cookie doit être `SameSite=None; Secure`, et donc servi en HTTPS, pour être envoyé par des requêtes `fetch` d'une autre origine. Avec deux sous-domaines du même site, `SameSite=Lax` fonctionne aussi. Dans tous les cas, l'API doit tourner en HTTPS.
- Safari peut bloquer les cookies tiers si le front et l'API ne partagent pas le même domaine racine. Il est préférable d'héberger les deux sur le même domaine racine, par exemple `app.` et `api.` d'un même domaine.
