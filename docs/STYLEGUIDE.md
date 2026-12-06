# Guide de style

AxTrack garde son identité d'origine : un **thème sombre unique**, la police **Inter** (partagée avec Fylt), un vert néon pour les accents et un orange pour les actions et les cartes.

## Palette (`src/styles/variables.scss`)

| Variable | Valeur | Usage |
|---|---|---|
| `$primary` | `#18FF13` | Titres de page, accents, onglet actif, boutons « + », série active |
| `$secondary` | `#FF3400` | Boutons principaux, cartes séance et exercice, focus, unités |
| `$background` | `#1A1A1A` | Fond de l'app, texte sur les cartes orange, `theme-color` |
| `$second-background` | `#242424` | Inputs, lignes de profil, cases de série, sheets |
| `$today` | `#292929` | Jour courant (WeekDays) |
| `$placeholder` | `#838383` | Placeholders, onglets inactifs, séries à venir |
| `$text` | `#DDDDDD` | Texte courant |
| `$danger` | `#FF3B30` | Actions destructrices (supprimer, déconnexion) |
| `$chip-selected` | `rgba(255, 52, 0, 0.5)` | Chip de catégorie ou de difficulté sélectionnée |

`color-scheme: dark` est déclaré, et `<meta name="theme-color" content="#1A1A1A">`.

## Typographie

La police est **Inter**, la même que dans Fylt. Elle est chargée par `next/font/google` dans `src/app/layout.tsx` (sous-ensemble latin, graisses 400 à 900), puis exposée dans la variable CSS `--font-inter`. Les fichiers sont auto-hébergés au build, donc aucune requête ne part vers Google à l'exécution.

Échelle (`variables.scss`) :

| Élément | Taille / graisse |
|---|---|
| Titre de page (« Accueil », « Séance », « Profil ») | 30px SemiBold, vert (`$font-page-title`) |
| Titre de formulaire (signin/signup) | 26px (`$font-form-title`) |
| Titre d'en-tête de pile | 18px (`$font-header-title`) |
| Nom de carte séance | 28px Black, `#1A1A1A` sur orange |
| Lignes (profil, exercices, réglages) | 17px (`$font-row`) |
| Inputs | 18px Medium (`$font-input`, toujours au moins 16px) |
| Boutons principaux | 18px (`$font-button`) |
| Libellés / liens / petits textes | 15 / 15 / 13px |

`$letter-spacing` vaut `-0.3px` pour les titres et les boutons ; le texte courant n'a pas d'espacement ajouté.

## Dimensions

| Variable | Valeur | Usage |
|---|---|---|
| `$content-width` | 448px | Largeur max du contenu, centré (`.page-shell`) |
| `$row-height` | 54px | Lignes (profil, inputs de formulaire, séries) |
| `$radius-input` | 5px | Inputs |
| `$radius-plus` / `$radius-card` | 7 / 8px | Bouton « + », cartes |
| `$radius-chip` | 25px | Chips |
| `$radius-sheet` | 20px | Bottom sheets |
| `$nav-height` | 64px | Bottom navbar (plus la safe area) |

## Organisation Sass

```
src/styles/
├── main.scss            point d'entrée : @use de tous les partiels, reset, animations
├── variables.scss       palette, typo, dimensions, safe areas, z-index
├── shared/              mise en page (.page-shell), formulaires, bannières
├── components/          un partiel par composant (ui/, home/, workouts/, exercises/, profile/)
└── pages/               un partiel par écran
```

Conventions :

- classes **BEM** : `.set-row__box--active` ;
- pas de CSS Modules ;
- `@use 'variables' as *` en tête de chaque partiel ;
- les animations respectent `prefers-reduced-motion`.

## Composants UI (`src/components/ui/`)

| Composant | Rôle |
|---|---|
| `IconInput` | Input à icône Lucide (écrans d'auth) |
| `PasswordInput` | Input mot de passe avec œil Eye/EyeOff fonctionnel |
| `FormHeader` | En-tête de formulaire plein écran : « Annuler », titre, action (« Créer »…) |
| `StackHeader` | En-tête de page secondaire : retour, titre, menu « … » optionnel |
| `PlusButton` | Bouton « + » vert |
| `Chip` | Chip sélectionnable (catégories, difficulté) |
| `Switch` | Interrupteur (Dégressif, Prise, réglages) |
| `NumberPicker` | Sélecteur 0–10 des réglages machine |
| `OptionsSheet` | Bottom sheet d'options (équivalent de l'`OptionsModal` RN) |
| `ConfirmDialog` | Modale de confirmation, d'alerte ou de saisie (remplace `Alert`) |
| `Toast` | Notification temporaire (succès / erreur) |
| `EmptyState` / `ErrorState` | États vide et erreur (avec « Réessayer ») |

`ConfirmDialog` et `Toast` ne s'utilisent pas directement. On passe par `useFeedback()` :

```ts
const { confirm, alert, prompt, toast } = useFeedback();
if (await confirm({ title: "Supprimer", message: "…", confirmLabel: "Supprimer", destructive: true })) { … }
toast("Séance créée");
```

Les composants métier sont rangés dans `home/`, `workouts/`, `exercises/` et `profile/` ; les icônes custom (`HandIcon`, `DumbellCrossIcon`) dans `icons/`.

## Navigation

- Bottom navbar à 3 onglets, sans libellé :
  - Accueil `/` ;
  - Séance `/workouts` ;
  - Profil `/profile`.
- Icônes de 28 px, vertes si actives, `#838383` sinon.
- Elle est masquée sur les écrans plein écran : création et édition de séance, création et détail d'exercice, fin de séance.
