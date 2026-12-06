# Guide de style

AxTrack reprend la **structure visuelle de Fylt** (cartes arrondies, champs à libellés, menus à pastilles d'icône, sections titrées, action principale collée en bas) mais garde **ses couleurs** : un thème sombre unique, un vert néon pour les accents et un orange pour les actions. Le texte est en **Inter**, comme dans Fylt, et les titres gardent la police d'origine **MangoGrotesque**.

## Règles visuelles (passe « unslop »)

- **Vert = actif, uniquement** : onglet courant, série en cours, chrono qui tourne, option cochée, bouton « + ». Jamais en décoration.
- **Orange = action et marque** : bouton principal (texte `#1A1A1A`), cartes séance, en-tête d'exercice.
- **Pas d'ombres colorées, pas de dégradés, pas de flou** : sur fond sombre, la profondeur vient des surfaces (`$card`, `$card-raised`) et des filets (`$border`). Seule exception : le fondu neutre derrière le pied de page collant.
- **Poids max 600** pour Inter ; le Black (900) est réservé à MangoGrotesque sur les cartes orange.
- **Pas de majuscules espacées** pour les libellés ; chiffres en `tabular-nums`.
- **Copie** : messages courts sans point final ni « ! », tutoiement.

## Palette (`src/styles/variables.scss`)

| Variable | Valeur | Usage |
|---|---|---|
| `$primary` | `#18FF13` | Accents, onglet actif, switch activé, coches, série active, titres des onglets |
| `$secondary` | `#FF3400` | Bouton principal, sélection (chips, segments), focus des champs, unités |
| `$background` | `#1A1A1A` | Fond de l'app, `theme-color` |
| `$card` (`$second-background`) | `#242424` | Cartes, champs, menus, sheets |
| `$card-raised` | `#2E2E2E` | Éléments posés sur une carte (n° de série, boutons ronds) |
| `$muted` (`$placeholder`) | `#838383` | Libellés, descriptions, placeholders, onglets inactifs |
| `$text` / `$text-strong` | `#DDDDDD` / `#F5F5F5` | Texte courant / titres et valeurs |
| `$danger` | `#FF3B30` | Actions destructrices |
| `$primary-soft`, `$secondary-soft`, `$danger-soft` | teintes à 12–14 % | Fond des pastilles d'icône, sélection, bannières |
| `$border` / `$border-strong` | blanc à 8 % / 16 % | Bordure des cartes / des champs |

`color-scheme: dark` est déclaré, et `<meta name="theme-color" content="#1A1A1A">`.

## Typographie

Deux polices sont chargées dans `src/app/layout.tsx` :

- **Inter** (`next/font/google`, variable `--font-inter`, jeton `$font-family`) pour tout le texte ;
- **MangoGrotesque** (`next/font/local` depuis `src/fonts/`, variable `--font-mango`, jeton `$font-display`), réservée aux **titres**.

MangoGrotesque est très condensée, ses tailles sont donc plus grandes. Elle s'applique avec le mixin `@include display-title($size, $weight)` :

| Titre | Taille / graisse |
|---|---|
| Titre d'onglet (`PageHeader root`, vert) | 48px SemiBold, espacement 2px |
| Titre de page secondaire | 36px SemiBold |
| Titre d'auth et hors ligne (vert / blanc) | 44px SemiBold |
| Nom de l'exercice (carrousel orange) | 52px Black |
| Nom de séance (carte orange) | 60px Black, `#1A1A1A` |

Inter garde l'échelle suivante :

| Jeton | Taille | Usage |
|---|---|---|
| `$text-xs` / `$text-sm` | 12 / 14px | Libellés en casse normale (`.section-label`, `.field-label`), descriptions |
| `$text-sm` / `$text-base` | 14 / 15px | Sous-titres, texte courant, lignes de menu |
| `$text-input` | 16px | Champs (jamais moins, sinon iOS zoome au focus) |
| `$text-md` / `$text-lg` | 17 / 20px | Noms de cartes, valeurs |
| `$text-xl` / `$text-2xl` | 24 / 28px | Grandes valeurs (stats, chrono) |

Graisses : `$weight-regular` à `$weight-black` (400 à 900).

## Dimensions

- Espacements `$spacing-1` à `$spacing-8` (4 à 32px), marge de page `$page-padding` (24px), contenu centré sur `$content-width` (448px).
- Rayons : `$radius-sm` 10, `$radius-md` 14 (champs, segments), `$radius-lg` 16 (boutons), `$radius-xl` 20 (cartes, menus), `$radius-2xl` 24 (modales, sheets), `$radius-3xl` 28 (carte des formulaires d'auth).
- `$control-height` 52px pour les champs et boutons, `$nav-height` 64px pour la barre d'onglets flottante.

## Organisation Sass

```
src/styles/
├── main.scss            point d'entrée : @use de tous les partiels, reset, animations
├── variables.scss       jetons (palette, typo, espacements, rayons, ombres, z-index)
├── shared/              mise en page (.page-shell, .section, .card, .stack), formulaires, bannières
├── components/          ui/ (primitives), home/, workouts/, exercises/, bottom-navbar, loader
└── pages/               styles propres à un écran (auth, accueil, profil, hors ligne)
```

Conventions : classes **BEM** (`.option-card__title`, `.set-row--active`), pas de CSS Modules, `@use 'variables' as *` en tête de chaque partiel, animations désactivées si `prefers-reduced-motion`.

## Anatomie d'un écran

```
PageHeader      ← barre (retour / fermer + actions rondes) puis eyebrow vert, titre, sous-titre
HeaderAvatar    ← photo de profil 40px (initiales sinon) en haut à droite, lien vers /profile ; affichée par PageHeader sauf formulaires (dismiss), pages /profile et récap (avatar={false})
ProfileHeader   ← grande photo 96px centrée + bouton appareil photo (page Profil)
Section         ← libellé discret en casse normale (+ compteur à droite, + aide)
  .card         ← boîte #242424, bordure fine, rayon 20
  …
StickyFooter    ← bouton principal orange pleine largeur (formulaires)
```

Les onglets (Accueil, Séances, Profil) utilisent `PageHeader root` : titre vert de 28px, sans bouton retour.

## Composants UI (`src/components/ui/`)

| Composant | Rôle |
|---|---|
| `PageHeader` | En-tête de page : retour (ou croix `dismiss` pour un formulaire), actions, eyebrow, titre, sous-titre |
| `Section` | Bloc titré (`title`, `aside`, `hint`) |
| `Field` | Libellé + champ `.text-input` + erreur ou aide |
| `IconInput` / `PasswordInput` | Champ à icône (auth, mot de passe), libellé optionnel, œil fonctionnel |
| `MetricInput` | Case numérique avec libellé et unité (séries, poids, reps) |
| `OptionCard` | Carte d'option activable : pastille d'icône, titre, description, switch, panneau dépliant |
| `Stepper` | Sélecteur − valeur + (cran des réglages machine, 0–10) |
| `Segmented` | Choix exclusif en cases (jour de la séance, difficulté) |
| `Chip` | Pilule sélectionnable (catégories) |
| `Switch` | Interrupteur (gris → vert) |
| `IconBox` | Pastille d'icône neutre ; `active` (vert) pour ce qui est en cours ou coché, `danger` en rouge ; taille `large` |
| `MenuItem` | Ligne de menu (profil) : pastille, libellé, description, chevron ; variante `danger` |
| `StatCard` | Carte de statistique : libellé + valeur, sans icône (accueil, récapitulatif) |
| `AddButton` | Bouton d'ajout en pointillés (séance, exercice, série, superset) |
| `StickyFooter` | Pied collant pour l'action principale |
| `BottomSheet` / `OptionsSheet` | Panneau montant du bas / menu d'options « … » |
| `ConfirmDialog` / `Toast` | Modale (confirmation, alerte, saisie) / notification, via `useFeedback()` |
| `EmptyState` / `ErrorState` | États vide (titre, texte, action) et erreur (« Réessayer ») |

```ts
const { confirm, alert, prompt, toast } = useFeedback();
if (await confirm({ title: "Supprimer", message: "…", confirmLabel: "Supprimer", destructive: true })) { … }
toast("Séance créée");
```

Composants métier :

- `workouts/` : `WorkoutCard` (carte orange, nom en gros en MangoGrotesque Black), `WorkoutForm`, `DayPicker`, `SessionCard`, `ExerciseItem` ;
- `exercises/` : `ExerciseForm`, `SupersetSheet`, `ExerciseCarousel`, `SetRow` ;
- `home/WeekDays`, `auth/AuthHeader` ;
- icônes custom dans `icons/` (`HandIcon`, `DumbellCrossIcon`).

## Création d'exercice

Sections : **Nom**, **Séries** (Séries / Poids / Reps), **Techniques** (Dégressif, Supersets) et **Réglages** (une carte par réglage, chacune avec son icône : Prise, Poulie, Banc, Dossier, Thoracique, Assise). Activer une carte la déplie et affiche son cran ou son champ texte. Le bouton « Créer l'exercice » reste collé en bas.

**Sobriété du texte** : pas de sous-titres explicatifs, de phrases d'aide ou de descriptions sous les libellés. Un titre et des libellés courts suffisent.

## Détail d'exercice

- En-tête **orange** pleine largeur, façon app d'origine : un carrousel à 2 pages (balayage ou points). Page 1 : nom, dernière modification et durée de la séance en cours. Page 2 : les réglages machine en cases.
- Les séries forment un tableau Série / Poids / Reps / Fait. Les drop sets et supersets apparaissent en sous-lignes, avec leur icône et leur nom.
- La série active est marquée d'un liseré vert et d'un numéro vert plein. Les séries cochées passent en pointillés et ne sont plus modifiables.

## Navigation

- Barre d'onglets **flottante en pilule**, avec trois onglets : Accueil `/`, Séances `/workouts`, Profil `/profile`.
- À droite de la pilule, un **bouton rond vert « + »** (comme dans Fylt) ouvre la création de séance (`/workouts/new`).
- Chaque onglet a une icône de 20px et un libellé de 11px.
- L'onglet actif est sur fond vert teinté, avec le texte en vert.
- La barre est masquée sur les écrans plein écran : création et édition de séance, création et détail d'exercice, fin de séance.
