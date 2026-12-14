# Review: visual consistency, responsiveness, regressions

T3 already runs Playwright Chromium: Vitest browser tests
(`vite-plus/test/browser-playwright`) and e2e scenarios (`@e2e-dev/web`).
Use those. Do not add another test framework.

## 1. Static consistency

```sh
vp run check <paths>
git diff -U0 | rg "#[0-9a-fA-F]{3,8}\b|style=\{\{|rounded-\[|text-\[[0-9]|title="
```

Each hit needs a reason: hex instead of a token, static inline style, custom
radius or font size, native tooltip.

## 2. Responsive captures

Start the dev server as `test-t3-app` describes (`vp run dev`, worktree `.t3`
state, never `~/.t3/userdata`). Mint your own pairing URL with
`node apps/server/src/bin.ts pair`; never consume the user's link.

```sh
node .agents/skills/t3-development/scripts/capture.mjs --pair "<pairing url>" --label after --paths /,/settings
```

The script uses `apps/web`'s Playwright, signs in once, then captures each
path at 390x844, 768x1024 and 1440x900 in dark and light. PNGs go to
`.t3/review/<label>/` (gitignored). It exits 1 on horizontal overflow or page
errors. Capture `--label before` on the base checkout and compare matching files.

Compare against neighbouring UI:

- Same tokens and surfaces in both themes.
- Control heights and icon sizes step at `sm`.
- Spacing follows `--workspace-gutter` and existing insets.
- No clipped focus rings, overflowing text or hover layout shift.
- Touch targets stay usable below `sm`.

## 3. Regressions

- Component behaviour: `*.browser.test.tsx` using
  `await using screen = await render(...)` from `apps/web/test/render.tsx`;
  run `vp test run <file>`.
- Real-app bug proof: `scripts/scenarios/<name>.e2e.ts` with
  `app.screenshot("label")`, then
  `vp run scenarios:prove scripts/scenarios/<name>.e2e.ts --base main`.
- Keep a new test only if it clears the keep bar in `15_testing.md`.

## 4. Hand-off

Do one integrated pass in the real client (`test-t3-app`). Report the surfaces
that applied, capture paths and checks run. Mark anything not run as
"not verified". UI PRs need before/after images uploaded to the PR, never committed.
