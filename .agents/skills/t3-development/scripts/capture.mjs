// Captures T3 web paths at fixed viewports in dark and light using apps/web's Playwright.
// Usage: node .agents/skills/t3-development/scripts/capture.mjs --pair <url> [--label x] [--paths /,/settings]
import * as NodeFS from "node:fs";
import * as NodeModule from "node:module";
import * as NodePath from "node:path";
import * as NodeUtil from "node:util";

const root = NodePath.resolve(import.meta.dirname, "../../../..");
const require = NodeModule.createRequire(NodePath.join(root, "apps/web/package.json"));
const { chromium } = require("playwright");

const { values } = NodeUtil.parseArgs({
  options: {
    pair: { type: "string" },
    label: { type: "string", default: "current" },
    paths: { type: "string", default: "/" },
  },
});
if (!values.pair) {
  console.error("--pair <pairing url> is required (node apps/server/src/bin.ts pair)");
  process.exit(2);
}

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "desktop", width: 1440, height: 900 },
];
const schemes = ["dark", "light"];
const origin = new URL(values.pair).origin;
const out = NodePath.join(root, ".t3/review", values.label);
NodeFS.mkdirSync(out, { recursive: true });

const settle = async (page) => {
  await page.waitForLoadState("networkidle", { timeout: 10_000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
};

const browser = await chromium.launch();
const failures = [];
try {
  const auth = await browser.newContext();
  const authPage = await auth.newPage();
  await authPage.goto(values.pair);
  await settle(authPage);
  const storageState = await auth.storageState();
  await auth.close();

  for (const path of values.paths.split(",")) {
    for (const scheme of schemes) {
      for (const viewport of viewports) {
        const context = await browser.newContext({
          storageState,
          colorScheme: scheme,
          viewport: { width: viewport.width, height: viewport.height },
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", (error) => errors.push(error.message));
        await page.goto(new URL(path, origin).href);
        await settle(page);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        const slug = path.replace(/^\/|\/$/g, "").replace(/[^a-z0-9]+/gi, "-") || "home";
        const file = NodePath.join(out, `${slug}.${viewport.name}.${scheme}.png`);
        await page.screenshot({ path: file });
        const problems = [...errors];
        if (overflow > 0) problems.push(`horizontal overflow ${overflow}px`);
        console.log(`${problems.length ? "FAIL" : "ok  "} ${NodePath.relative(root, file)}`);
        for (const problem of problems) failures.push(`${file}: ${problem}`);
        await context.close();
      }
    }
  }
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exit(1);
}
