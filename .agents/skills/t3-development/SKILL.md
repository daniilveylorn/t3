---
name: t3-development
description: Build and review T3 Code web UI in T3's existing design language. Use when extracting T3's tokens, primitives or styling rules, implementing a web feature with native components, or checking visual consistency, responsive layout and regressions with Playwright.
---

# T3 development

Preserve T3's design language. Never introduce new colours, radii, fonts,
shadows or control styles when a token, variant or slot already exists.

Pick the workflow and read only its reference:

| Task | Read |
| --- | --- |
| Find tokens, primitives, conventions | [references/design-system.md](references/design-system.md) |
| Build or change UI | [references/implementation.md](references/implementation.md) |
| Verify visuals, responsiveness, regressions | [references/review.md](references/review.md) |

Always:

- Read `docs/internals/10_web-ui.md` before web UI changes. Read `14_i18n.md`
  for copy and `15_testing.md` for tests only when the task needs them.
- Search before writing markup: `rg -l "<Pattern>" apps/web/src/components`.
  Exclude `.repos/`, `node_modules/`, `dist/` and translation catalogs.
- Treat lint (`vp run check <paths>`) as the source of truth for style rules.
- Walk the "Hit every surface" list in `AGENTS.md` before calling work done.
