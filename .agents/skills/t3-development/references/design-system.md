# Design system: extract before you style

T3 is a shadcn-style system on Base UI, Tailwind v4, `cva` and `cn`. The
repository is the spec. Re-read the source when a value matters; this page is
only a map.

## Where things live

| Concern | Source |
| --- | --- |
| Colour, radius, geometry, z-index, glass, type scale | `apps/web/src/index.css` (`:root`, `@variant dark`, `@theme`, `@theme inline`) |
| User themes (override every colour token) | `html[data-theme-id]` blocks in `index.css`, `themeCss.ts`, `themePalette.ts` |
| Fonts (runtime-overridable) | `@theme` `--font-sans` / `--font-mono`, mirrored in `appearanceFonts.ts` |
| Contrast setting | `--appearance-contrast-*`, `appearanceContrast.ts` |
| Primitives | `apps/web/src/components/ui/*.tsx` |
| Class merging | `cn` in `apps/web/src/lib/utils.ts` (knows `text-2xs`..`text-5xs`) |
| Composition reference | `components/chat/ComposerBanner.tsx`, `ComposerBannerStack.tsx` |
| Icons | `lucide-react`; editor/file icons in `editorMenuIcons.tsx`, `pierre-icons.ts` |
| Enforced rules | `oxlint-plugin-t3code/rules/*.ts` |

## Token vocabulary

Use semantic utilities, never raw palette values or hex:

- Surfaces: `background`, `card`, `popover`, `secondary`, `muted`, `accent`,
  `message`, `sidebar*`, `surface-raised`, `toolbar-*`.
- Text: `foreground`, `muted-foreground`, `secondary-label`, `placeholder`,
  `icon-muted`, `*-foreground` pairs.
- Lines: `border`, `input`, `ring`.
- Status: `primary`, `destructive`, `error`, `warning`, `success`, `info`,
  `update`, `guest` (each with `-foreground`, some with `-surface`).
- Diff: `diff-addition`, `diff-deletion` (+ `-foreground`).

List the live set:

```sh
rg -o "\-\-color-[a-z0-9-]+:" apps/web/src/index.css | sort -u
```

Conventions in the source:

- Dark mode is pure black (`--background: #000`); raised surfaces mix
  `neutral-950` with white. Borders and hover states separate surfaces, not
  grey fills. Dark borders are white at 8%, inputs at 11%.
- Controls share `--control-radius` (0.5rem). Do not hard-code radii.
- Dense UI uses `text-2xs` (11px) and `text-3xs` (10px). Base copy is
  `text-base` with `sm:text-sm`.
- Touch first, then `sm:`: controls are larger below `sm` and shrink at `sm`
  (Button `h-9 sm:h-8`). Coarse pointers get 44px hit areas.
- Geometry tokens: `--workspace-gutter`, `--chat-content-max-width`,
  `--sidebar-*-inset`, `--floating-content-inset`, `--z-sheet`.
- Motion uses `--ease-drawer`. Keep animation cheap; performance is a core value.
- Theme-only rules use `@variant dark` / `@variant light`, never `.dark`.

## Primitive inventory

Read variants and sizes from source instead of guessing:

```sh
ls apps/web/src/components/ui
rg -n "^\s+(variant|size): \{" -A40 apps/web/src/components/ui/button.tsx
```

Common picks: `Button`, `Input`, `Textarea`, `Select`, `Combobox`, `Menu`,
`Popover`, `Dialog`, `AlertDialog`, `Sheet`, `Tooltip`, `Toast`, `Badge`,
`Kbd`, `Switch`, `Checkbox`, `ToggleGroup`, `ScrollArea`, `Empty`,
`Skeleton`, `Spinner`, `Separator`, `CollapsibleSectionHeader`.

## Lint-enforced styling rules

- `shadcn/no-restyle`: no visual classes on primitives; choose a variant.
- `no-native-title-tooltip`: use `Tooltip`, not `title`.
- `no-outset-state-indicators`: focus and selection indicators stay inset.
- `no-sparkles-icon`: icons say what a control does, not "AI".
- `require-centered-scroll-gutter`: centred scrollers use `scrollbar-gutter-both`.
- `no-raw-resize-observer`: use `observeResize`.
- `no-untranslated-copy`, `no-em-dash-copy`: copy is translated, no em dashes.
- `no-manual-memo`: no `useMemo`/`useCallback`; React Compiler memoises.
