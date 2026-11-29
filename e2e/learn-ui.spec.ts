// Learn's UI (plan 2026-11-29-critwire-learn-redesign §4.2), written before each piece's code: same-page history keeps
// the learner's work (S2), and focus: the skip link, `main` without a ring, a swap to a hash, the band's
// aria-current and the description meta following a swap (S2). Every test opens its page through learnContext (each
// off-origin request aborted and recorded) and ends with no page error and no off-origin request.
import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import { ORIGIN, learnContext, runBlock, waitReady } from "./helpers.ts";

const D1 = "/learn/database-architecture/keys/";
const DATA = "/learn/data/";
const MAP = "/learn/";
const PLAYGROUND = "/learn/playground/";

// A Learn page at `path` in a fresh learnContext; `close` asserts no page error and no off-origin request.
async function openLearn(browser: Browser, path: string, options: BrowserContextOptions = {}) {
  const { context, offOrigin } = await learnContext(browser, options);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  expect((await page.goto(path))?.status()).toBe(200);
  const close = async () => {
    expect(errors, "page errors").toEqual([]);
    expect(offOrigin, "off-origin requests").toEqual([]);
    await context.close();
  };
  return { page, close };
}

// Marks the <main> on screen and the window, so a swap (new <main>) or a full load (new window) shows.
const mark = (page: Page) => page.evaluate(() => {
  (document.querySelector("main") as HTMLElement & { marked?: boolean }).marked = true;
  (window as unknown as { stayed: boolean }).stayed = true;
});
const marked = (page: Page) => page.evaluate(() => ({
  main: (document.querySelector("main") as HTMLElement & { marked?: boolean }).marked === true,
  window: (window as unknown as { stayed?: boolean }).stayed === true,
}));

test.describe("History", () => {
  test("same-page links, Back and Forward keep the edit, the result and the <main>; nothing refetches the page", async ({ browser }) => {
    const { page, close } = await openLearn(browser, D1);
    await waitReady(page);
    const block = page.locator("#q-d1-constraints");
    const edit = "SELECT 42 AS answer";
    await block.locator("textarea").fill(edit);
    await runBlock(block);
    await expect(block.locator(".result")).toContainText("42");
    await mark(page);
    const refetched: string[] = [];
    page.on("request", (r) => {
      if (new URL(r.url()).pathname === D1) refetched.push(`${r.resourceType()} ${r.url()}`);
    });

    // The skip link (keyboard), then a Runs after: link (pointer): two fragment entries.
    await page.locator("a.skip").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`${ORIGIN}${D1}#main`);
    const after = page.locator("p.runs-after a").first();
    const hash = await after.getAttribute("href");
    await after.click();
    await expect(page).toHaveURL(`${ORIGIN}${D1}${hash}`);
    await page.goBack();
    await expect(page).toHaveURL(`${ORIGIN}${D1}#main`);
    await page.goBack();
    await expect(page).toHaveURL(`${ORIGIN}${D1}`);
    await page.goForward();
    await expect(page).toHaveURL(`${ORIGIN}${D1}#main`);
    // Let any swap a popstate started land before looking.
    await page.waitForLoadState("networkidle");

    expect(await marked(page)).toEqual({ main: true, window: true });
    await expect(block.locator("textarea")).toHaveValue(edit);
    await expect(block.locator(".result")).toContainText("42");
    expect(refetched).toEqual([]);
    await close();
  });
});

test.describe("Focus", () => {
  test("the first Tab is the visible skip link; Enter lands in <main>, which shows no ring", async ({ browser }) => {
    const { page, close } = await openLearn(browser, MAP);
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeInViewport();
    const box = (await skip.boundingBox())!;
    expect(box.width * box.height, "the skip link shows when focused").toBeGreaterThan(100);
    await page.keyboard.press("Enter");
    const main = page.locator("main#main");
    await expect(main).toBeFocused();
    expect(await main.evaluate((m) => getComputedStyle(m).outlineStyle)).toBe("none");
    await close();
  });

  test("a swap to a hash focuses its target", async ({ browser }) => {
    const { page, close } = await openLearn(browser, PLAYGROUND);
    await mark(page);
    await page.locator('main a[href="/learn/schema/#t-species"]').first().click();
    await expect(page).toHaveURL(`${ORIGIN}/learn/schema/#t-species`);
    await expect(page.locator("#t-species")).toBeFocused();
    await expect(page.locator("#t-species")).toBeInViewport();
    expect((await marked(page)).window, "a swap, not a full load").toBe(true);
    await close();
  });

  test("the band's aria-current and the description meta follow a swap into and out of /learn/data/", async ({ browser }) => {
    const { page, close } = await openLearn(browser, MAP);
    const current = page.locator('header.site nav a[aria-current="page"]');
    const description = page.locator('head meta[name="description"]');
    await expect(current).toHaveText("Learn");
    await expect(description).toHaveCount(0);
    await mark(page);

    await page.locator(`header.site nav a[href="${DATA}"]`).click();
    await expect(page).toHaveURL(`${ORIGIN}${DATA}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Lab data");
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await expect(page).toHaveTitle("Lab data · critwire Learn");
    await expect(current).toHaveText("Lab data");
    await expect(description).toHaveAttribute("content", /^The open data files every critwire Learn lab reads/);
    expect((await marked(page)).window, "a swap, not a full load").toBe(true);

    await page.locator(`header.site nav a[href="${MAP}"]`).click();
    await expect(page).toHaveURL(`${ORIGIN}${MAP}`);
    await expect(current).toHaveText("Learn");
    await expect(description).toHaveCount(0);
    await page.goBack();
    await expect(page).toHaveURL(`${ORIGIN}${DATA}`);
    await expect(current).toHaveText("Lab data");
    await expect(description).toHaveCount(1);
    expect((await marked(page)).window, "Back swaps too").toBe(true);
    await close();
  });
});
