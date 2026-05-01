# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev        # vp dev (Vite+ dev server with HMR)
pnpm build      # vp build (production build → dist/)
pnpm preview    # vp preview (serve dist/)
pnpm test       # vp test run (Vitest)
pnpm typecheck  # tsc --noEmit
pnpm validate   # vp check (format + lint) + typecheck + test
```

## Architecture

Task manager app built on **Remix v3 (`remix` package, currently `3.0.0-beta.0`)**. Toolchain is **Vite+** (`vite-plus`) which bundles Vite, Vitest, Oxlint, and Oxfmt under a single `vp` CLI.

### Component Model

Components are functions that take `handle: Handle<Props, Context>` and return a render function:

```tsx
function MyComponent(handle: Handle<Props>) {
  let count = 0;
  const inc = () => {
    count++;
    handle.update();
  };
  return () => <button mix={on("click", inc)}>{count}</button>;
}
```

- State is declared as local variables in the setup scope
- Call `handle.update()` after state changes to schedule a re-render
- Return a render function `() => <JSX />` (NOT JSX directly)
- Read latest props via `handle.props`
- Subscribe to external EventTarget stores via `addEventListeners(store, handle.signal, { change: () => handle.update() })`

### Mixin / `mix` prop

Host elements use the `mix={[...]}` prop instead of legacy `on=`/`connect=`/`animate=`/`css=`:

```tsx
<button
  mix={[
    css({ padding: 8, color: theme.colors.text.primary }),
    on("click", handler),
    ref((el) => {
      buttonEl = el;
    }),
  ]}
>
  ...
</button>
```

Common mixins from `remix/ui`: `on`, `ref`, `css`, `attrs`, `link`. From `remix/ui/animation`: `animateEntrance`, `animateExit`, `animateLayout`. The custom `longPress` is defined in `src/lib/long-press.ts`.

### Styling

CSS-in-JS via `css({...})` mixin (no Tailwind). Design tokens come from `remix/ui/theme` — `RMX_01` (light) is mounted by default, and `src/lib/theme.ts` defines `RMX_01_DARK` scoped to the `.dark` selector. `src/stores/ThemeStore.ts` toggles the `dark` class on `<html>`.

`src/app.css` only carries the global font import, the `--app-bg` gradient, and a tiny reset (`box-sizing` + body font).

### Structure

- `src/entry.tsx` — App root, `createRoot(document.getElementById('root')!).render(<App/>)`, mounts theme + glyph sheets
- `src/components/` — UI (TaskInput, TaskList, TaskItem, TaskFilter, TaskFooter, ThemeToggle, ThemeProvider, GitHubLink)
- `src/stores/TaskViewModel.ts` — task list state (`extends EventTarget`, dispatches `change`)
- `src/stores/ThemeStore.ts` — theme state with safe `localStorage` access
- `src/lib/animations.ts` — wrapped entrance/exit animation mixins + `runTween`/`runDeleteAnimation` helpers
- `src/lib/long-press.ts` — custom pointer-based long-press mixin (no built-in equivalent in Remix UI v0.1.1)
- `src/lib/schemas.ts` — `remix/data-schema` validators
- `src/lib/theme.ts` — RMX_01 dark variant
- `src/types.ts` — shared TypeScript types
