// Learn's screenshots (plan S26, D13 artifacts): the map, f3 (the browser tool, its first block run), d3 (PostGIS, its
// recorded results), g3 and g7 (GIS in SQL, with their diagrams; L3 S19), s4, s5 and e2 (Python labs and diagrams; L4
// S26), p3 and c1 (Power BI and the capstone; L5 S14), the lab schema and the setup page, a track page, the playground
// (engine ready) and /learn/data/ (redesign S8), each at 1280 and 375 px in light and dark:
// <page>-<width>-<scheme>.png in E2E_ARTIFACTS. Each page fits its width, and nothing leaves the origin. Each shot waits
// for the fonts and every image, the dark <source> included, to be decoded, so two runs on one build give the same
// bytes (redesign §4.3: the checkpoints' sha256 guard compares them).
import { expect, test, type Page } from "@playwright/test";
import { readdirSync } from "node:fs";
import { ARTIFACTS, coursePages, firstBrowserBlock, learnContext, rendered, runBlock, SCHEMES, SCREENS_APPROVED, waitReady, WIDTHS } from "./helpers.ts";

const courseUrl = async (id: string) => (await coursePages()).find((c) => c.page.page.id === id)!.url;

// Each page, and what it does before its screenshots.
const PAGES: { name: string; url: () => Promise<string>; ready?: (page: Page) => Promise<void> }[] = [
  { name: "map", url: async () => "/learn/" },
  { name: "f3", url: async () => (await firstBrowserBlock("f3")).url, ready: async (page) => {
    const { id } = await firstBrowserBlock("f3");
    await runBlock(page.locator(`#q-${id}`));
    expect.soft(await rendered(page, id)).toMatchSnapshot(`${id}.txt`);
  } },
  { name: "d3", url: () => courseUrl("d3") },
  { name: "g3", url: () => courseUrl("g3") },
  { name: "g7", url: () => courseUrl("g7") },
  { name: "s4", url: () => courseUrl("s4") },
  { name: "s5", url: () => courseUrl("s5") },
  { name: "e2", url: () => courseUrl("e2") },
  { name: "p3", url: () => courseUrl("p3") },
  { name: "c1", url: () => courseUrl("c1") },
  { name: "schema-lab", url: async () => "/learn/schema/lab/" },
  { name: "setup", url: async () => "/learn/setup/" },
  { name: "track", url: async () => "/learn/foundations/" },
  { name: "playground", url: async () => "/learn/playground/" },
  { name: "data", url: async () => "/learn/data/" },
];

// Each shot in one state: the page at its top with no pointer over it, so the section index shows its first entry
// current (f3's run leaves the page scrolled to its block), the fonts loaded and every image decoded in the scheme now
// on screen (a scheme change swaps each <picture>'s source).
async function settled(page: Page): Promise<void> {
  await page.mouse.move(0, 0);
  await page.evaluate(() => {
    (document.activeElement as HTMLElement | null)?.blur();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  });
  const first = page.locator("main nav.toc a").first();
  if (await first.count()) await expect(first).toHaveAttribute("aria-current", "true");
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((img) => img.decode()));
  });
}

// The pixel comparer (S8: two runs on one build differ by antialiasing, so hashes can't guard the shots): with
// LEARN_SCREENS_APPROVED, each approved shot, by file name, and its group folder.
const approved = new Map<string, string>(SCREENS_APPROVED === undefined ? [] : readdirSync(SCREENS_APPROVED, { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .flatMap((d) => readdirSync(`${SCREENS_APPROVED}/${d.name}`).filter((f) => f.endsWith(".png")).map((f) => [f, d.name] as const)));

for (const { name, url, ready } of PAGES) {
  test(`${name}: fits 1280 and 375 px, light and dark; screenshots`, async ({ browser }, info) => {
    // Comparing takes each full-page shot again until two match: data's four overran 30 s (S9), so 3× when comparing.
    test.slow(approved.size > 0);
    const { context, offOrigin } = await learnContext(browser);
    const page = await context.newPage();
    await page.goto(await url());
    // A page with an editor starts the engine; its screenshots show it ready.
    if (await page.locator("textarea").count()) await waitReady(page);
    await ready?.(page);
    // Chromium resolves the mono stack's `monospace` to one system font at first layout and to another once a full-page
    // capture overrides the device metrics (here DejaVu Sans Mono, then Liberation Mono). That first capture paints the
    // second font but keeps the first layout's page height (f3 at 1280 px: 28 px of blank at the foot), so the first
    // shot alone differed from every later one and from the comparer's retakes. One throwaway capture first.
    await page.screenshot({ fullPage: true });
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      for (const colorScheme of SCHEMES) {
        await page.emulateMedia({ colorScheme });
        expect(await page.evaluate(() => document.documentElement.scrollWidth), `${width} ${colorScheme}`).toBeLessThanOrEqual(width);
        const file = `${name}-${width}-${colorScheme}`;
        const path = `${ARTIFACTS}/${file}.png`;
        await settled(page);
        await page.screenshot({ path, fullPage: true });
        await info.attach(file, { path, contentType: "image/png" });
        // Soft, so one run names every moved shot; its expected, actual and diff land in test-results. Animations as the
        // shot had them (the chip row's fades are scroll-driven).
        const group = approved.get(`${file}.png`);
        if (group) await expect.soft(page, `${file} moved from its approved shot`).toHaveScreenshot([group, `${file}.png`], { fullPage: true, animations: "allow" });
      }
    }
    expect(offOrigin).toEqual([]);
    await context.close();
  });
}
