// Learn's UI (plan 2026-11-29-critwire-learn-redesign §4.2), written before each piece's code: same-page history keeps
// the learner's work (S2; the index link, S3), the section index (S3), and focus: the skip link, `main` without a
// ring, a swap to a hash, the band's aria-current and the description meta following a swap (S2). Every test opens its page through learnContext (each
// off-origin request aborted and recorded) and ends with no page error and no off-origin request.
import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { CURRICULUM_FILE, type Curriculum } from "../scripts/learn/course.ts";
import { ORIGIN, SCHEMA_PAGES, learnContext, learnPageUrls, repoPath, runBlock, waitReady } from "./helpers.ts";

const D1 = "/learn/database-architecture/keys/";
const F3 = "/learn/foundations/join/";
const F4 = "/learn/foundations/window/";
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

    // The skip link (keyboard), an index link and a Runs after: link (pointer): three fragment entries.
    await page.locator("a.skip").focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(`${ORIGIN}${D1}#main`);
    const index = page.locator("nav.toc a").nth(2);
    const section = await index.getAttribute("href");
    await index.click();
    await expect(page).toHaveURL(`${ORIGIN}${D1}${section}`);
    const after = page.locator("p.runs-after a").first();
    const hash = await after.getAttribute("href");
    await after.click();
    await expect(page).toHaveURL(`${ORIGIN}${D1}${hash}`);
    await page.goBack();
    await expect(page).toHaveURL(`${ORIGIN}${D1}${section}`);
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

// The section index (site/learn/src/toc.ts), per link: which carry aria-current="true", any other aria-current, the
// fallback's class and the native :target-current.
const indexState = (page: Page) =>
  page.locator("main nav.toc a").evaluateAll((as) => {
    const hrefs = (pick: (a: Element) => boolean) => as.filter(pick).map((a) => a.getAttribute("href"));
    return {
      aria: hrefs((a) => a.getAttribute("aria-current") === "true"),
      ariaOther: hrefs((a) => a.hasAttribute("aria-current") && a.getAttribute("aria-current") !== "true"),
      classed: hrefs((a) => a.classList.contains("target-current")),
      native: hrefs((a) => a.matches(":target-current")),
    };
  });
const current = (fallback: boolean, href: string) => ({ aria: [href], ariaOther: [], classed: fallback ? [href] : [], native: fallback ? [] : [href] });

// The fallback: both kinds of native tracking off, the JS check (CSS.supports) and the CSS (scroll-target-group).
const noNativeTracking = () => {
  const supports = CSS.supports.bind(CSS) as (...args: string[]) => boolean;
  CSS.supports = ((...args: string[]) => (args.join(" ").includes("scroll-target-group") ? false : supports(...args))) as typeof CSS.supports;
  document.addEventListener("DOMContentLoaded", () => {
    const style = document.createElement("style");
    style.textContent = "nav.toc { scroll-target-group: none !important }";
    document.head.append(style);
  });
};

// Every scroll, scrollend, resize, toggle and load listener added, with its signal (an init script), and how many still
// run: no signal, or one not aborted. Each page's index adds the same set, so a swap between two indexed pages keeps
// the count only if the old page's ended.
const countListeners = () => {
  const added: { type: string; signal?: AbortSignal }[] = [];
  (window as unknown as { listeners: typeof added }).listeners = added;
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (this: EventTarget, type: string, fn: EventListenerOrEventListenerObject | null, options?: boolean | AddEventListenerOptions) {
    if (["scroll", "scrollend", "resize", "toggle", "load"].includes(type)) added.push({ type, signal: typeof options === "object" ? options.signal : undefined });
    return add.call(this, type, fn, options);
  };
};
const liveListeners = (page: Page) =>
  page.evaluate(() => (window as unknown as { listeners: { signal?: AbortSignal }[] }).listeners.filter((l) => !l.signal?.aborted).length);

const atEnd = (page: Page) => page.evaluate(() => scrollY + innerHeight >= document.documentElement.scrollHeight - 2);

// The current chip against the row's box minus its scroll-padding-inline, and whether the row overflows.
const chipInRow = (page: Page) =>
  page.evaluate(() => {
    const row = document.querySelector("main nav.toc ul")!;
    const s = getComputedStyle(row);
    const box = row.getBoundingClientRect();
    const chip = row.querySelector('a[aria-current="true"]')?.getBoundingClientRect();
    const inside = !!chip && chip.left >= box.left + parseFloat(s.scrollPaddingLeft) - 1 && chip.right <= box.right - parseFloat(s.scrollPaddingRight) + 1;
    return { inside, scrollLeft: row.scrollLeft, overflows: row.scrollWidth > row.clientWidth };
  });

test.describe("Index", () => {
  test("exactly the modules, setup, the schema pages and /learn/data/ have one, its links the h2s' targets and texts in order", async ({ browser }) => {
    test.setTimeout(120_000);
    const c: Curriculum = JSON.parse(await readFile(repoPath(CURRICULUM_FILE), "utf8"));
    const indexed = new Set(["/learn/setup/", "/learn/data/", ...SCHEMA_PAGES, ...c.modules.map((m) => `/learn/${m.track}/${m.slug}/`)]);
    const { context, offOrigin } = await learnContext(browser, { javaScriptEnabled: false });
    const page = await context.newPage();
    for (const path of learnPageUrls(c)) {
      expect((await page.goto(path))?.status(), path).toBe(200);
      const toc = page.locator("main nav.toc");
      if (!indexed.has(path)) {
        await expect(toc, path).toHaveCount(0);
        continue;
      }
      await expect(toc, path).toHaveCount(1);
      await expect(toc, path).toHaveAccessibleName(path.startsWith("/learn/setup/") || path.startsWith("/learn/data/") || path.startsWith("/learn/schema/") ? "On this page" : "In this lesson");
      const links = await toc.locator("a").evaluateAll((as) => as.map((a) => ({ href: a.getAttribute("href"), text: a.textContent })));
      const h2s = await page.locator("main h2").evaluateAll((hs) => hs.filter((h) => !h.closest("dialog")).map((h) => ({
        href: `#${h.id || h.closest("section")!.id}`, text: h.textContent!.trim(),
      })));
      expect(h2s.length, path).toBeGreaterThanOrEqual(3);
      expect(links, path).toEqual(h2s);
    }
    expect(offOrigin).toEqual([]);
    await context.close();
  });

  for (const path of ["native", "fallback"] as const) {
    const fallback = path === "fallback";
    test(`${path} tracking: each clicked section is current, in aria-current too; the rail sticks at 1280`, async ({ browser }) => {
      const { page, close } = await openLearn(browser, F3, { viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
      if (fallback) {
        await page.addInitScript(noNativeTracking);
        await page.reload();
      }
      expect(await page.evaluate(() => CSS.supports("scroll-target-group: auto")), "native tracking").toBe(!fallback);
      const links = await page.locator("main nav.toc a").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
      await expect.poll(() => indexState(page), "at the top").toEqual(current(fallback, links[0]!));
      for (const [i, href] of links.entries()) {
        await page.locator(`main nav.toc a[href="${href}"]`).click();
        await expect(page).toHaveURL(`${ORIGIN}${F3}${href}`);
        // At the page's end a short last section can't reach the landing line: the clicked one or one after it.
        if (await atEnd(page)) {
          await expect.poll(async () => {
            const { aria, ariaOther } = await indexState(page);
            return aria.length === 1 && ariaOther.length === 0 && links.indexOf(aria[0]!) >= i;
          }, href).toBe(true);
        } else await expect.poll(() => indexState(page), href).toEqual(current(fallback, href));
      }
      // The rail: beside the body, sticky, in view mid-page.
      await page.locator(`main nav.toc a[href="${links[3]}"]`).click();
      const rail = await page.evaluate(() => {
        const toc = document.querySelector("main nav.toc")!;
        const r = toc.getBoundingClientRect();
        return { position: getComputedStyle(toc).position, top: r.top, right: r.right, bodyLeft: document.querySelector(".lesson-body")!.getBoundingClientRect().left, scrollY };
      });
      expect(rail.scrollY).toBeGreaterThan(1000);
      expect(rail.position).toBe("sticky");
      expect(rail.top).toBeGreaterThanOrEqual(0);
      expect(rail.top).toBeLessThan(100);
      expect(rail.right).toBeLessThanOrEqual(rail.bodyLeft);
      await close();
    });
  }

  test("at 375 the index is a sticky chip row, an anchor lands below it, and a jump brings its chip into view without moving the page", async ({ browser }) => {
    const { page, close } = await openLearn(browser, F3, { viewport: { width: 375, height: 812 }, reducedMotion: "reduce" });
    const links = await page.locator("main nav.toc a").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
    const last = links.at(-2)!;
    await expect.poll(() => chipInRow(page)).toMatchObject({ overflows: true, scrollLeft: 0 });
    const before = await page.evaluate((id) => {
      location.hash = id;
      return { scrollY, h2Top: document.getElementById(id.slice(1))!.getBoundingClientRect().top, rowBottom: document.querySelector("main nav.toc")!.getBoundingClientRect().bottom };
    }, last);
    expect(before.scrollY, "the jump happened").toBeGreaterThan(0);
    expect(before.h2Top, "the h2 below the chip row").toBeGreaterThanOrEqual(before.rowBottom - 1);
    await expect.poll(() => chipInRow(page), "the chip").toMatchObject({ inside: true });
    expect((await chipInRow(page)).scrollLeft, "the row scrolled").toBeGreaterThan(0);
    expect(await page.evaluate(() => scrollY), "the reveal didn't scroll the page").toBe(before.scrollY);
    await close();
  });

  for (const path of ["native", "fallback"] as const) {
    test(`${path} tracking: after a swap the new page's index tracks and the old one's listeners are gone`, async ({ browser }) => {
      const { page, close } = await openLearn(browser, F3, { viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" });
      await page.addInitScript(countListeners);
      if (path === "fallback") await page.addInitScript(noNativeTracking);
      await page.reload();
      const first = await page.locator("main nav.toc a").first().getAttribute("href");
      await expect.poll(() => indexState(page)).toMatchObject({ aria: [first] });
      // Keep the old index, to look at once it has left the page.
      await page.evaluate(() => ((window as unknown as { oldToc: Element }).oldToc = document.querySelector("main nav.toc")!));
      const oldState = () => page.evaluate(() => [...(window as unknown as { oldToc: Element }).oldToc.querySelectorAll("a")].map((a) => ({
        aria: a.getAttribute("aria-current"), classed: a.classList.contains("target-current"),
      })));
      const before = await liveListeners(page);
      await mark(page);
      await page.locator(`main nav.prev-next a[href="${F4}"]`).click();
      await expect(page).toHaveURL(`${ORIGIN}${F4}`);
      expect((await marked(page)).window, "a swap, not a full load").toBe(true);
      expect(await page.evaluate(() => (window as unknown as { oldToc: Element }).oldToc.isConnected), "the old index left").toBe(false);
      // Whatever the scroll to the link did before the swap: from here on, nothing may touch the old index. A state no
      // update would write (the second link current) shows any listener still running.
      await page.waitForTimeout(400);
      await page.evaluate(() => [...(window as unknown as { oldToc: Element }).oldToc.querySelectorAll("a")].forEach((a, i) => {
        a.classList.toggle("target-current", i === 1);
        if (i === 1) a.setAttribute("aria-current", "true");
        else a.removeAttribute("aria-current");
      }));
      const left = await oldState();
      const links = await page.locator("main nav.toc a").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
      await expect.poll(() => indexState(page), "the new index").toMatchObject({ aria: [links[0]] });
      await page.locator(`main nav.toc a[href="${links[2]}"]`).click();
      await expect.poll(() => indexState(page), "the new index tracks").toMatchObject({ aria: [links[2]] });
      await page.mouse.wheel(0, 600);
      await page.waitForTimeout(400); // past the fallback's 100 ms debounce and a native sync
      expect(await oldState(), "the old index as it was left").toEqual(left);
      expect(await liveListeners(page), "the same live listeners as on the page before").toBe(before);
      await close();
    });
  }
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
