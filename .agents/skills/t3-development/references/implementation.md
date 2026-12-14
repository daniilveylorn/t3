# Implementation: reuse native components and patterns

## Before writing markup

1. Find the nearest existing UI that does the same job. Copy its structure,
   not its classes: `rg -l "<Popover|<Menu|<Dialog" apps/web/src/components`.
2. Identify the primitive in `components/ui`. Pick `variant` and `size`.
3. If no variant fits:
   - Generic look: add a variant to the primitive.
   - Feature-only look: keep it in the feature component.
   - Treatment repeated across call sites: make it a variant or a slot.

## Rules

- Layout classes (width, flex, margin, position) go on the parent. No visual
  classes on a primitive.
- Raw `<button>`, `<input>`, `<textarea>`, `<select>` only when the element is
  not that control (rows, tabs, handles, swatches, editor surfaces).
- Style with Tailwind in the rendering component. Global CSS only for generated
  DOM, custom elements, animations, runtime theme variables and Electron.
- No `style={{}}` for static values. Runtime-computed values are fine.
- Slots follow `ComposerBanner`: one exported object of small slots, each
  owning its classes, taking `className`, spreading props, merging with `cn`.
  Variants and density are props on `Root`. Controls inside slots use `Button`.
- Portals mount in `usePortalContainer()`; listeners use `useOwnerWindow()`
  (pop-out windows share the React tree).
- Large long-lived components (`ChatView`, `ChatComposer`): plain handlers,
  wrapped with `useStableCallback` only where they leave the component.
- Copy: `<T>` for JSX, `useGT()` for props, `msg()` for tables. Run
  `vp run i18n:generate` then `vp run i18n:check`.
- Cover every entry point: chat view, Settings, command palette, keybindings.
  Every way in needs a visible way out.
- Shared client logic goes in `packages/client-runtime`; wire changes in
  `packages/contracts`.

## Interaction patterns to reuse

| Need | Reuse |
| --- | --- |
| Confirm a destructive action | `confirmDialog.ts`, `ui/alert-dialog.tsx` |
| Transient feedback | `ui/toast.tsx`, `ui/toastHelpers.ts` |
| Keyboard shortcut | `keybindings.ts`, `shortcuts/`, `ui/kbd.tsx` |
| Command palette entry | `commandPaletteStore.ts`, `commandPaletteBus.ts` |
| Context menu | `contextMenuFallback.ts`, `ui/menu.tsx` |
| Pickers and search | `ui/combobox.tsx`, `ui/picker-row-content.tsx`, `ui/discovery-list.tsx` |
| Empty and loading states | `ui/empty.tsx`, `ui/skeleton.tsx`, `ui/spinner.tsx` |
| Notice above the composer | `ComposerBanner` slots |

## Check

```sh
vp run check <changed paths>
vp test run <changed test files>
vp run check:changed   # before push
```

Then run the review workflow.
