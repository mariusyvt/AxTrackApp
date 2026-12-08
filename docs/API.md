# Utilisation de l'API

Le contrat de référence est `docs/API.md` du dépôt **AxTrackApi**, en v2. Ce document décrit ce que le front en utilise.

## Client HTTP

`src/api/config/api.config.ts` :

- `apiFetch(path, options)` :
  - préfixe `NEXT_PUBLIC_API_URL` ;
  - envoie `credentials: "include"` ;
  - sérialise l'option `json` en JSON ;
  - déclenche le handler global sur un 401 (voir [AUTH.md](AUTH.md)).
- `apiFetchJson<T>(path, options)` : renvoie le corps JSON, ou lève une `ApiError` construite par `buildApiError`.
- Pas d'axios ni de SWR : les services appellent `apiFetchJson` et les hooks gèrent l'état.

### Format des réponses

```jsonc
// succès
{ "status": "success", "message": "…", "data": { … } }
// erreur
{ "status": "error", "message": "Validation échouée", "errors": [{ "field": "email", "message": "…" }], "requestId": "…" }
```

`buildApiError(response, body)` produit une `ApiError` avec :

- `message` : le message de l'API, ou `Erreur <status>` si le corps n'est pas exploitable ;
- `status` ;
- `errors[]` ;
- `requestId`.

Helpers associés :

- `getErrorMessage(err, fallback)` : texte à afficher dans un toast ;
- `getFieldError(err, "email")` : erreur d'un champ de formulaire.

## Écrans → endpoints

| Écran | Route front | Endpoints |
|---|---|---|
| Connexion | `/signin` | `POST /auth/signin`, `POST /auth/resend-verification` (sur 403), `POST /auth/two-factor/verify` `{ code, trust_device }` et `POST /auth/two-factor/resend` si `two_factor_required` |
| Inscription | `/signup` | `POST /auth/signup` `{ email, password, first_name, last_name }` |
| Mot de passe oublié | `/forgot-password` | `POST /auth/forgot-password` `{ email }` |
| Réinitialisation | `/reset-password?token=` | `POST /auth/reset-password` `{ token, new_password }` |
| Vérification de l'email | `/verify-email` | `POST /auth/resend-verification` |
| Session (contexte) | — | `GET /users/me`, `POST /auth/signout` |
| Accueil | `/` | `GET /workouts`, `GET /sessions?from=<lundi 00:00>&limit=100` (stats de la semaine) |
| Séances | `/workouts` | `GET /workouts` |
| Création / édition de séance | `/workouts/new`, `/workouts/[id]/edit` | `GET /exercise-categories`, `POST /workouts`, `GET /workouts/:id`, `PATCH /workouts/:id` |
| Détail de séance | `/workouts/[id]` | `GET /workouts/:id` (exercices complets inclus), `DELETE /workouts/:id` |
| Création d'exercice | `/workouts/[id]/exercises/new` | `POST /workouts/:id/exercises` |
| Détail d'exercice | `/exercises/[id]` | `GET /exercises/:id`, `PATCH /exercises/:id` (`completed`), `DELETE /exercises/:id`, `POST` / `PATCH` / `DELETE` `/exercises/:id/{sets,drop-sets,supersets}[/:setId]` |
| Modification d'exercice | `/exercises/[id]/edit` | `GET /exercises/:id` puis, selon les changements : `PATCH /exercises/:id` (`name`), `POST` / `PATCH` / `DELETE` `/exercises/:id/{drop-sets,supersets}[/:setId]`, `POST /exercises/:id/settings`, `PATCH /exercises/:id/settings/:settingId` |
| Fin de séance | `/workouts/[id]/finish` | `GET /workouts/:id`, `POST /workouts/:id/sessions`, `PATCH /exercises/:id` `{ completed: false }` |
| Profil (photo) | `/profile` | `PUT /users/me/avatar` (multipart, champ `image` : jpg, png, webp, gif, heic, 15 Mo max ; validé côté client par `validateAvatarFile`), `DELETE /users/me/avatar` |
| Données personnelles | `/profile/informations` | `PATCH /users/me` `{ first_name?, last_name?, birth_date? }` |
| Mot de passe | `/profile/password` | `POST /users/me/password` (sans body) : envoie un lien `/reset-password?token=…` valable 1 h ; le nouveau mot de passe se définit via `POST /auth/reset-password`, qui révoque toutes les sessions |
| Suppression du compte | `/profile/delete` | `DELETE /users/me`, puis déconnexion locale |

L'email n'est pas modifiable par l'API : il est affiché en lecture seule.

## Règles métier côté front

### Création d'exercice : N sets → N séries

`buildExercisePayload` (`src/utils/exercise-form.utils.ts`) produit **un seul** payload. L'API crée tout dans une transaction et génère `count` séries.

```json
{
  "name": "Squat",
  "sets": { "count": 4, "weight": 100, "reps": 8 },
  "drop_sets": { "count": 4, "weight": 70, "reps": 10 },
  "supersets": [{ "name": "Fentes", "weight": 20, "reps": 12 }],
  "settings": [
    { "name": "Réglage Banc", "type": "int", "int_value": 4 },
    { "name": "Réglage Prise", "type": "string", "string_value": "Large" }
  ]
}
```

Règles appliquées :

- `drop_sets` est envoyé seulement si « Dégressif » est activé, avec `count` égal à `sets.count`.
- Les supersets sont limités à 5, avec des noms uniques ; chacun reçoit `sets.count` séries.
- Seuls les réglages activés sont envoyés.
- Limites :
  - `count` de 1 à 50 ;
  - `weight` de 0 à 9999,99, arrondi à 2 décimales ;
  - `reps` de 0 à 1000.
- Le poids accepte la virgule : `parseWeight("62,5")` vaut `62.5`.

### Détail d'exercice

- `groupSetsByNumber` (`src/utils/workout.utils.ts`) regroupe `sets`, `drop_sets` et `supersets` par `set_number`.
- « + » :
  1. `POST /sets {}` : l'API recopie la dernière série ;
  2. `POST /drop-sets {}` si le dégressif est actif ;
  3. `POST /supersets { name }` pour chaque nom distinct ;
  4. rechargement.
- Suppression :
  - interdite s'il ne reste qu'une série ;
  - sinon, suppression des lignes de superset, du drop set et de la série du même `set_number`. L'API renumérote.
- Modification d'un exercice : l'API n'ayant pas de route de mise à jour globale, `buildExerciseEditPlan` (`src/utils/exercise-edit.utils.ts`) calcule la liste des appels (suppressions d'abord, puis renommages/valeurs, puis ajouts) et `runExerciseEditPlan` les exécute dans l'ordre. Les séries de travail se modifient dans le détail.
- Quand toutes les séries sont cochées, le front envoie `PATCH /exercises/:id { completed: true }`, et `false` si une série est décochée.

### Fin de séance

`computeWorkoutTotals(exercises)` calcule :

- `total_weight` = Σ(poids × reps) sur sets, drop sets et supersets, arrondi à 2 décimales ;
- `volume` = Σ reps.

```json
POST /workouts/:id/sessions
{ "duration_seconds": 1800, "total_weight": 3605, "volume": 70, "difficulty": 6, "performed_at": "2025-01-01T10:00:00.000Z" }
```

`duration_seconds` est borné de 1 à 86 400, comme l'impose l'API.

## Correspondances

### Difficulté (`src/utils/difficulty.utils.ts`)

L'API attend un entier de 1 à 10 ; l'interface propose trois niveaux.

| Interface | `difficulty` envoyé | Lecture inverse |
|---|---|---|
| Facile | 3 | 1–4 |
| Moyen | 6 | 5–7 |
| Difficile | 9 | 8–10 |

### Jours (`src/utils/days.utils.ts`)

| `day_of_week` | Libellé |
|---|---|
| `monday` | Lundi |
| `tuesday` | Mardi |
| `wednesday` | Mercredi |
| `thursday` | Jeudi |
| `friday` | Vendredi |
| `saturday` | Samedi |
| `sunday` | Dimanche |

Fonctions disponibles :

- `dayToLabel` et `labelToDay` ;
- `dateToDay(date)` : convertit le dimanche JavaScript (0) pour une semaine qui commence le lundi ;
- `getCurrentWeek()` : construit la semaine du lundi au dimanche pour l'accueil.

## Types

Les types sont dans `src/types/`. Les champs restent en **snake_case**, comme l'API.

| Fichier | Types |
|---|---|
| `api.types.ts` | `ApiResponse<T>`, `ApiError`, `FieldError` |
| `user.types.ts` | `User`, `SignUpPayload`, `UpdateUserPayload`, `AuthSessionResult`, `SignInResult` |
| `workout.types.ts` | `DayOfWeek`, `Category`, `Workout`, `WorkoutSummary`, `WorkoutDetail`, `WorkoutPayload` |
| `exercise.types.ts` | `Exercise`, `ExerciseSet`, `DropSet`, `SupersetSet`, `ExerciseSetting`, `CreateExercisePayload`, `PatchSetPayload`, `SetKind` |
| `session.types.ts` | `WorkoutSessionPayload`, `WorkoutSessionRecord`, `ActiveSession` |

## Gestion des erreurs

- **Formulaires** : les erreurs `errors[]` s'affichent sous les champs concernés ; sinon, le `message` s'affiche dans une bannière.
- **Mutations** : un toast d'erreur s'affiche et l'état optimiste est annulé.
- **Chargements** : `ErrorState` affiche le message et un bouton « Réessayer », qui appelle `refresh`.
- **401** : déconnexion et redirection vers `/signin`, sauf sur `/auth/*`.
