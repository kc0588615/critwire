// Learn's UI (plan 2026-11-29-critwire-learn-redesign §4.2), written before each piece's code: same-page history keeps
// the learner's work (S2; the index link, S3; the page's own crumb, S32), the section index (S3), focus: the skip link, `main` without a ring, a
// swap to a hash, the band's aria-current and the description meta following a swap (S2), a dialog's (S4); copy
// buttons (S4) and the pages without JavaScript (S4); results (S5): number columns, the Cards and Table tabs, the card's
// specimen label; small screens, large text and touch, reduced motion and forced colors (S8). Every test opens its page through learnContext (each off-origin
// request aborted and recorded) and ends with no page error and no off-origin request.
import { expect, test, type Browser, type BrowserContextOptions, type Locator, type Page } from "@playwright/test";
import axe from "axe-core";
import { readFile } from "node:fs/promises";
import { CURRICULUM_FILE, type Curriculum } from "../scripts/learn/course.ts";
import { ORIGIN, SCHEMA_PAGES, learnContext, learnPageUrls, repoPath, runBlock, runPlayground, waitReady } from "./helpers.ts";

const D1 = "/learn/database-architecture/keys/";
const D3 = "/learn/database-architecture/indexes/";
const SETUP = "/learn/setup/";
const F3 = "/learn/foundations/join/";
const F4 = "/learn/foundations/window/";
const DATA = "/learn/data/";
const MAP = "/learn/";
const PLAYGROUND = "/learn/playground/";
const P3 = "/learn/power-bi/dax/";
// A live result 100 rows long and wider than 640 px: its box scrolls both ways.
const TALL_WIDE = "SELECT n, repeat('x', 300) AS wide FROM range(100) AS t (n) ORDER BY n";

// A Learn page at `path` in a fresh learnContext; `close` asserts no page error and no off-origin request.
// `init`, if given, runs in the page before its scripts (addInitScript).
async function openLearn(browser: Browser, path: string, options: BrowserContextOptions = {}, init?: () => void) {
  const { context, offOrigin } = await learnContext(browser, options);
  const page = await context.newPage();
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  if (init) await page.addInitScript(init);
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

    // The last crumb is the page itself: a click jumps to its top and focuses its <h1>, and adds no entry.
    const entries = await page.evaluate(() => history.length);
    await page.locator('nav.crumbs a[aria-current="page"]').click();
    await expect(page).toHaveURL(`${ORIGIN}${D1}`);
    await expect(page.locator("main h1")).toBeFocused();
    expect(await page.evaluate(() => history.length)).toBe(entries);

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

// The dialogs' fallback (site/learn/src/dialogs.ts): no invoker commands, as in a browser without them. The JS check
// (commandForElement) is gone, and the buttons lose `command`, so the browser's own path can't open the dialog.
const noInvokerCommands = () => {
  delete (HTMLButtonElement.prototype as { commandForElement?: unknown }).commandForElement;
  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("button[command]").forEach((b) => b.removeAttribute("command")));
};

test.describe("Focus: dialogs", () => {
  for (const path of ["native", "fallback"] as const) {
    test(`${path}: Schema opens its dialog with Close focused; Esc and a click outside close it, focus back on Schema`, async ({ browser }) => {
      const { page, close } = await openLearn(browser, F3, { viewport: { width: 1280, height: 800 } }, path === "fallback" ? noInvokerCommands : undefined);
      expect(await page.evaluate(() => "commandForElement" in HTMLButtonElement.prototype), "invoker commands").toBe(path === "native");
      const schema = page.locator("#q-f3-brazil-list").getByRole("button", { name: "Schema", exact: true });
      const dialog = page.locator("#dialog-schema");
      await schema.click();
      await expect(dialog).toBeVisible();
      expect(await dialog.evaluate((d) => d.matches(":modal")), "modal").toBe(true);
      await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(schema).toBeFocused();
      // The keyboard opens it too; a click on the backdrop closes it (closedby="any").
      await page.keyboard.press("Enter");
      await expect(dialog).toBeVisible();
      await page.mouse.click(4, 4);
      await expect(dialog).toBeHidden();
      await expect(schema).toBeFocused();
      // Close, and the page's Lab schema dialog on a PostGIS page.
      await page.keyboard.press("Space");
      await dialog.getByRole("button", { name: "Close" }).click();
      await expect(dialog).toBeHidden();
      await page.goto(D3);
      await page.locator("#q-d3-analyze").getByRole("button", { name: "Lab schema", exact: true }).click();
      await expect(page.locator("#dialog-lab")).toBeVisible();
      await expect(page.locator("#dialog-lab").getByRole("button", { name: "Close" })).toBeFocused();
      await close();
    });
  }
});

// Records each writeText call in window.__copies, then writes as the browser does (clipboard permissions granted).
const recordCopies = () => {
  const calls: string[] = [];
  (window as unknown as { __copies: string[] }).__copies = calls;
  const write = Clipboard.prototype.writeText;
  Clipboard.prototype.writeText = function (text: string) {
    calls.push(text);
    return write.call(this, text);
  };
};
const copies = (page: Page) => page.evaluate(() => [...(window as unknown as { __copies: string[] }).__copies]);
const statusOf = (button: Locator) => button.evaluate((b) => b.nextElementSibling!.textContent);
const CLIPBOARD = ["clipboard-read", "clipboard-write"];

// Each kind of copyable code: its page, its button's name, what to do first, and the text it must copy.
const EDIT = "SELECT 'edited' AS copy_me";
const COPY_CASES: { what: string; path: string; name: string; first?: (page: Page) => Promise<void>; text: (page: Page) => Promise<string> }[] = [
  {
    what: "an editor, after an edit (its value)", path: F3, name: "Copy f3-brazil-list",
    first: (page) => page.locator("#sql-f3-brazil-list").fill(EDIT), text: async () => EDIT,
  },
  { what: "a PostGIS block", path: D3, name: "Copy d3-analyze", text: (page) => page.locator("#q-d3-analyze pre.code").textContent().then((t) => t!) },
  {
    what: "an exercise's Show answer", path: F3, name: "Copy f3-ex",
    first: (page) => page.locator("#q-f3-ex details summary").click(), text: (page) => page.locator("#q-f3-ex details code").textContent().then((t) => t!),
  },
  { what: "a setup sample", path: SETUP, name: "Copy sample 1", text: (page) => page.locator("main .example pre").first().textContent().then((t) => t!) },
  { what: "/learn/data/'s generated citation", path: DATA, name: "Copy sample 2", text: (page) => page.locator("main pre.wrap").textContent().then((t) => t!) },
];

test.describe("Copy", () => {
  for (const c of COPY_CASES) {
    test(`${c.what}: copies its code, says Copied then clears, by click, Enter and Space`, async ({ browser }) => {
      const { page, close } = await openLearn(browser, c.path, { viewport: { width: 375, height: 812 }, permissions: CLIPBOARD, reducedMotion: "reduce" }, recordCopies);
      // No button inside code; every copy button is named "Copy <what>", its visible text "Copy".
      await expect(page.locator("pre button, code button")).toHaveCount(0);
      const names = await page.locator("main button[data-copy]").evaluateAll((bs) => bs.map((b) => ({ text: b.firstChild!.textContent, label: b.getAttribute("aria-label") })));
      expect(names.length).toBeGreaterThan(0);
      for (const n of names) expect(n).toEqual({ text: "Copy", label: null });
      await c.first?.(page);
      const button = page.getByRole("button", { name: c.name, exact: true });
      await expect(button).toBeVisible();
      const text = await c.text(page);
      expect(text.length).toBeGreaterThan(0);
      expect(await statusOf(button)).toBe("");

      await button.click();
      await expect.poll(() => statusOf(button)).toBe("Copied");
      expect(await copies(page)).toEqual([text]);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(text);
      await expect.poll(() => statusOf(button), { timeout: 4000 }).toBe("");

      // The keyboard, through the same click path. A message equal to the last gets a no-break space, so it's announced
      // again: the second "Copied" has one, the third doesn't.
      await button.focus();
      await page.keyboard.press("Enter");
      await expect.poll(() => statusOf(button)).toBe("Copied\u00a0");
      await page.keyboard.press("Space");
      await expect.poll(() => statusOf(button)).toBe("Copied");
      expect(await copies(page)).toEqual([text, text, text]);
      await expect(button).toBeEnabled();
      await close();
    });
  }

  test("a refused write says Copy failed; the button stays enabled and focused", async ({ browser }) => {
    const { page, close } = await openLearn(browser, D3, { viewport: { width: 1280, height: 800 } }, () => {
      Clipboard.prototype.writeText = () => Promise.reject(new DOMException("Write permission denied.", "NotAllowedError"));
    });
    const button = page.getByRole("button", { name: "Copy d3-analyze", exact: true });
    await button.focus();
    await page.keyboard.press("Enter");
    await expect.poll(() => statusOf(button)).toBe("Copy failed");
    await expect(button).toBeEnabled();
    await expect(button).toBeFocused();
    await expect.poll(() => statusOf(button), { timeout: 4000 }).toBe("");
    await close();
  });

  test("without the Clipboard API no Copy shows, and the code sits where it does with one", async ({ browser }) => {
    // Measured once the font and the engine are ready: the engine's status line at 375 wraps as it boots.
    const top = async (page: Page) => {
      await page.evaluate(() => document.fonts.ready);
      await waitReady(page);
      return page.locator("main .example pre").first().evaluate((p) => p.getBoundingClientRect().top + scrollY);
    };
    const { page: withCopy, close: closeWith } = await openLearn(browser, SETUP, { viewport: { width: 375, height: 812 } });
    await expect(withCopy.locator("main button[data-copy]:visible").first()).toBeVisible();
    const expected = await top(withCopy);
    await closeWith();
    for (const path of [SETUP, F3, D3]) {
      const { page, close } = await openLearn(browser, path, { viewport: { width: 375, height: 812 } }, () =>
        Object.defineProperty(Navigator.prototype, "clipboard", { get: () => undefined, configurable: true }));
      expect(await page.evaluate(() => navigator.clipboard)).toBeUndefined();
      await expect(page.locator("main button[data-copy]").first(), path).toBeAttached();
      await expect(page.locator("main button[data-copy]:visible"), path).toHaveCount(0);
      if (path === SETUP) expect(await top(page), "the sample didn't move").toBe(expected);
      await close();
    }
  });
});

// axe on `path` as it shows without JavaScript. axe can't run in a page with JavaScript off (no timer, observer or
// message callback ever runs there, so its promise never settles), so it runs on the same view with JavaScript on: the
// page's HTML with its <noscript> unwrapped and its script refused, the stylesheet's `scripting: none` rules always on
// (checked: the editors' buttons are hidden), every details open. Its violations, as learn-walk words them.
async function noScriptAxe(browser: Browser, path: string): Promise<string[]> {
  const { context, offOrigin } = await learnContext(browser, { viewport: { width: 375, height: 812 } });
  await context.route(`${ORIGIN}/learn/**`, async (route) => {
    const type = route.request().resourceType();
    if (type === "script") return route.abort();
    if (type !== "document" && type !== "stylesheet") return route.continue();
    const response = await route.fetch();
    const text = await response.text();
    const body = type === "document" ? text.replace(/<\/?noscript>/g, "") : text.replace(/\(\s*scripting\s*:\s*none\s*\)/g, " all");
    expect(body, `${path}: the no-JS view's ${type}`).not.toEqual(text);
    return route.fulfill({ status: response.status(), contentType: response.headers()["content-type"], body });
  });
  const page = await context.newPage();
  await page.goto(path);
  await expect(page.locator("main p.notice")).toBeVisible();
  await expect(page.locator("button:visible")).toHaveCount(0);
  await page.locator("details").evaluateAll((ds) => ds.forEach((d) => ((d as HTMLDetailsElement).open = true)));
  await page.evaluate(axe.source);
  const r = await page.evaluate(() => (window as unknown as { axe: typeof axe }).axe.run());
  expect(offOrigin).toEqual([]);
  await context.close();
  return r.violations.map((v) => `${v.id}: ${v.nodes.length} (${v.nodes[0]!.target.join(" ")})`);
}

// What a page must show without JavaScript, and the buttons that only work with it.
test.describe("No JS", () => {
  for (const path of [MAP, F3, D3, SETUP, PLAYGROUND, DATA]) {
    test(`${path}: the notice, no button, every block's code and recorded result, links that work, axe clean, fits 375`, async ({ browser }) => {
      // Reduced motion: the index link's jump lands at once (S8's smooth scroll), so the Schema link holds still to click.
      const { page, close } = await openLearn(browser, path, { viewport: { width: 375, height: 812 }, javaScriptEnabled: false, reducedMotion: "reduce" });
      await expect(page.locator("main p.notice")).toBeVisible();
      // No Run, Check, Stop, Reset, Copy, Mark done, Clear progress, Download CSV or Schema button: no button at all.
      await expect(page.locator("button:visible")).toHaveCount(0);
      // Each block's code, outside a closed Show answer, and its recorded result.
      for (const t of await page.locator("main textarea[data-block]").all()) {
        await expect(t).toBeVisible();
        expect((await t.inputValue()).length).toBeGreaterThan(0);
      }
      for (const p of await page.locator("main pre.code:not(details pre), main pre.recorded:not(details pre)").all()) {
        await expect(p).toBeVisible();
        expect((await p.textContent())!.trim().length).toBeGreaterThan(0);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "no sideways scroll").toBe(true);
      expect(await noScriptAxe(browser, path), "axe").toEqual([]);
      // The last index link lands on its heading.
      const toc = page.locator("main nav.toc a");
      if (await toc.count()) {
        const href = (await toc.last().getAttribute("href"))!;
        await toc.last().click();
        await expect(page).toHaveURL(`${ORIGIN}${path}${href}`);
        await expect(page.locator(href)).toBeInViewport();
      }
      // A Schema or Lab schema link stands in for its button, and lands on its page.
      const link = page.locator("main a.schema-link").first();
      if (path === F3 || path === D3) {
        await expect(link).toBeVisible();
        const target = path === F3 ? "/learn/schema/" : "/learn/schema/lab/";
        await expect(link).toHaveAttribute("href", target);
        await link.click();
        await expect(page).toHaveURL(`${ORIGIN}${target}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      }
      await close();
    });
  }

  test("with JavaScript the Schema links are hidden and the buttons show", async ({ browser }) => {
    const { page, close } = await openLearn(browser, F3);
    await expect(page.locator("main a.schema-link").first()).toBeAttached();
    await expect(page.locator("main a.schema-link:visible")).toHaveCount(0);
    await expect(page.locator("#q-f3-brazil-list").getByRole("button", { name: "Schema", exact: true })).toBeVisible();
    await expect(page.locator(".mark-done")).toBeVisible();
    await close();
  });
});

// S5. Every number type, NULLs among numbers, and text that only looks like a number; one row per x.
const TYPES_SQL = `SELECT x AS i, x * 1.5::DOUBLE AS d, (x * 1.25)::DECIMAL(6, 2) AS dec, sum(x) OVER () AS total,
       CASE WHEN x = 1 THEN NULL ELSE x END AS some_null, NULL::INTEGER AS none,
       lpad(x::VARCHAR, 3, '0') AS code, DATE '2026-01-02' AS day, x = 1 AS flag
FROM (VALUES (1), (2)) AS t(x) ORDER BY x`;

test.describe("Results", () => {
  test("number columns (integer, double, DECIMAL, HUGEINT, NULLs among them) are th.num and td.num, right-aligned; text, dates and booleans aren't", async ({ browser }) => {
    const { page, close } = await openLearn(browser, PLAYGROUND);
    await waitReady(page);
    await runPlayground(page, TYPES_SQL);
    const result = page.locator("#playground-result");
    await expect(result.locator(".result-summary")).toHaveText("2 rows.");
    const columns = await result.locator("table").evaluate((t) => {
      const heads = [...t.querySelectorAll("thead th")];
      return heads.map((th, i) => ({
        name: th.textContent,
        th: th.classList.contains("num"),
        td: [...t.querySelectorAll(`tbody tr > :nth-child(${i + 1})`)].map((td) => td.classList.contains("num")),
        align: getComputedStyle(th).textAlign,
      }));
    });
    const num = ["i", "d", "dec", "total", "some_null", "none"];
    expect(columns.map((c) => c.name)).toEqual([...num, "code", "day", "flag"]);
    for (const c of columns) {
      const want = num.includes(c.name!);
      expect({ name: c.name, th: c.th, td: c.td, align: c.align }).toEqual({ name: c.name, th: want, td: [want, want], align: want ? "right" : "left" });
    }
    await expect(result.locator("tbody tr").first().locator("td").nth(4)).toHaveText("NULL");
    await close();
  });

  test("/learn/data/'s tables: Rows, Size and Records (th.num, td.num) are right-aligned; the other columns aren't", async ({ browser }) => {
    const { page, close } = await openLearn(browser, DATA);
    const cells = await page.locator("main table.lab-table").evaluateAll((tables) => tables.flatMap((t) =>
      [...t.querySelectorAll("th, td")].map((c) => ({ num: c.classList.contains("num"), align: getComputedStyle(c).textAlign }))));
    const num = cells.filter((c) => c.num);
    expect(num.length, "numeric cells").toBeGreaterThan(3);
    expect(new Set(num.map((c) => c.align))).toEqual(new Set(["right"]));
    expect(new Set(cells.filter((c) => !c.num).map((c) => c.align))).toEqual(new Set(["left"]));
    await close();
  });

  test("Cards and Table: no aria-controls; the selected tab is ink with a 3px bar and keeps its size; the hidden panel is until-found, and a match there selects its tab; each card's name sits on its label", async ({ browser }) => {
    const { page, close } = await openLearn(browser, PLAYGROUND);
    await waitReady(page);
    await runPlayground(page, "-- show: cards\nSELECT id FROM species ORDER BY id LIMIT 2");
    const result = page.locator("#playground-result");
    const tabs = result.getByRole("tab");
    await expect(tabs).toHaveCount(2);
    for (const t of await tabs.all()) await expect(t).not.toHaveAttribute("aria-controls", /.*/);
    const [cardsTab, tableTab] = [tabs.nth(0), tabs.nth(1)];
    const look = (tab: Locator) => tab.evaluate((b) => ({
      color: getComputedStyle(b).color,
      bar: getComputedStyle(b, "::after").borderBottomWidth,
      bar_content: getComputedStyle(b, "::after").content,
      size: [b.getBoundingClientRect().width, b.getBoundingClientRect().height],
    }));
    const [cardsOn, tableOff] = [await look(cardsTab), await look(tableTab)];
    expect(cardsOn.bar).toBe("3px");
    expect(tableOff.bar_content).toBe("none");
    expect(cardsOn.color).not.toBe(tableOff.color);
    const panel = (name: string) => result.getByRole("tabpanel", { name, includeHidden: true });
    await expect(panel("Table")).toHaveAttribute("hidden", "until-found");
    await expect(panel("Cards")).not.toHaveAttribute("hidden");

    await tableTab.click();
    await expect(tableTab).toHaveAttribute("aria-selected", "true");
    const [cardsOff, tableOn] = [await look(cardsTab), await look(tableTab)];
    expect(tableOn.bar).toBe("3px");
    expect(cardsOff.bar_content).toBe("none");
    expect([cardsOff.size, tableOn.size]).toEqual([cardsOn.size, tableOff.size]);
    await expect(panel("Cards")).toHaveAttribute("hidden", "until-found");
    await expect(result.locator("article.card").first()).toBeHidden();

    // Find in page reveals a match in the hidden panel (the browser removes `hidden`, then fires beforematch): its tab is
    // selected with it.
    await panel("Cards").evaluate((p) => {
      p.removeAttribute("hidden");
      p.dispatchEvent(new Event("beforematch"));
    });
    await expect(cardsTab).toHaveAttribute("aria-selected", "true");
    await expect(panel("Table")).toHaveAttribute("hidden", "until-found");

    // The card's regions: the photo itself at 4:3, then its label (name and scientific name) drawn as a specimen tag.
    const card = result.locator("article.card").first();
    await expect(card.locator(":scope > hgroup.label > h3.name")).toHaveCount(1);
    await expect(card.locator(":scope > hgroup.label > p.sci")).toHaveCount(1);
    const label = await card.locator("hgroup.label").evaluate((l) => [getComputedStyle(l, "::before").content, getComputedStyle(l, "::after").clipPath]);
    expect(label[0]).toBe('""');
    expect(label[1]).toMatch(/^polygon/);
    await expect(card.locator(":scope > .photo")).toHaveCSS("aspect-ratio", "4 / 3");
    await close();
  });
});

// S8 (§2.7, §4.2 Phone): small screens and large text, touch, reduced motion and forced colors.
const G7 = "/learn/gis-in-sql/raster/";
const SCHEMA_LAB = "/learn/schema/lab/";
// The controls a reader aims at: buttons, disclosure summaries, the band, crumbs, index chips, prev/next, the rail's
// tables and the result tabs. Links inside sentences, lists of text links and table cells are exempt (WCAG 2.5.8).
const CONTROLS = [
  "main button", "main summary", "header.site a:not(.skip)", "nav.crumbs a", "nav.toc a", "nav.prev-next a",
  ".tables-rail ul a", ".tabs [role=tab]",
].join(", ");
// 375 with root text at 200%; 1280 at 200% zoom is a 640 px layout viewport.
const FITS = [
  { name: "320", width: 320, text: 1 }, { name: "375", width: 375, text: 1 },
  { name: "375, text 200%", width: 375, text: 2 }, { name: "1280 at 200%", width: 640, text: 1 },
];

// What doesn't fit at this size: the page's sideways scroll, a control under `min` px or off screen sideways, a band link
// or index chip out of reach, code, tables or diagrams wider than their box that don't scroll inside it, and a result
// box (recorded or live) taller than 70% of the screen or longer than its box without scrolling down in it.
async function fitProblems(page: Page, min: number): Promise<string[]> {
  return page.evaluate(({ controls, min }) => {
    const out: string[] = [];
    const describe = (e: Element) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? `.${e.className.split(" ").join(".")}` : ""} "${(e.textContent ?? "").trim().slice(0, 30)}"`;
    if (document.documentElement.scrollWidth > innerWidth) out.push(`page scrolls sideways: ${document.documentElement.scrollWidth} > ${innerWidth}`);
    for (const e of document.querySelectorAll(controls)) {
      if (!e.checkVisibility({ visibilityProperty: true })) continue;
      const r = e.getBoundingClientRect();
      if (r.width < min - .5 || r.height < min - .5) out.push(`target ${describe(e)}: ${r.width.toFixed(1)}×${r.height.toFixed(1)}`);
      // Band links wrap, never leave the screen; an index chip may sit off screen only inside its own scrolling row.
      const row = e.closest("nav.toc ul, .tabs");
      const scrolls = row && ["auto", "scroll"].includes(getComputedStyle(row).overflowX);
      if (!scrolls && (r.left < -.5 || r.right > innerWidth + .5)) out.push(`off screen ${describe(e)}: ${r.left.toFixed(1)}…${r.right.toFixed(1)}`);
    }
    for (const e of document.querySelectorAll("main pre, main .table-wrap, main figure.diagram, main textarea")) {
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      if (r.right > innerWidth + .5) out.push(`box past the screen ${describe(e)}: right ${r.right.toFixed(1)}`);
      if (e.scrollWidth > e.clientWidth && !["auto", "scroll"].includes(getComputedStyle(e).overflowX)) out.push(`overflows without scrolling ${describe(e)}`);
    }
    for (const e of document.querySelectorAll("main pre.recorded, main .result .table-wrap")) {
      const r = e.getBoundingClientRect();
      if (r.width === 0) continue;
      if (e.scrollHeight > e.clientHeight && !["auto", "scroll"].includes(getComputedStyle(e).overflowY)) out.push(`overflows down without scrolling ${describe(e)}`);
      if (r.height > .7 * innerHeight + 1) out.push(`result box taller than 70% ${describe(e)}: ${r.height.toFixed(1)} > ${(.7 * innerHeight).toFixed(1)}`);
    }
    return out;
  }, { controls: CONTROLS, min });
}

test.describe("Head strips", () => {
  // blocks.css: a strip is at least --target + .9rem + 1px; one on a single line is exactly that, its label and its
  // tools (Copy, Schema) on one centre line. The map's own ul.tools (course.css) keeps its grid of ruled notes (S36).
  test("an unwrapped strip on f3 is --target + .9rem + 1px tall, label and tools on one centre line; the map's tools stay a grid", async ({ browser }) => {
    const { page, close } = await openLearn(browser, F3, { viewport: { width: 1280, height: 900 } });
    await waitReady(page);
    const strips = await page.evaluate(() => {
      const probe = document.body.appendChild(document.createElement("div"));
      probe.style.blockSize = "calc(var(--target) + .9rem + 1px)";
      const want = probe.getBoundingClientRect().height;
      probe.remove();
      return [...document.querySelectorAll<HTMLElement>("main .block-head")].filter((h) => h.getClientRects().length && h.querySelector(":scope > .tools")).map((h) => {
        const kids = [...h.children].map((k) => k.getBoundingClientRect());
        const label = kids[0], tools = h.querySelector(":scope > .tools")!.getBoundingClientRect();
        const centre = (r: DOMRect) => r.top + r.height / 2;
        return { want, height: h.getBoundingClientRect().height, unwrapped: kids.every((k) => k.top < label.bottom), drift: Math.abs(centre(label) - centre(tools)) };
      });
    });
    const flat = strips.filter((s) => s.unwrapped);
    expect(flat.length, "unwrapped strips with tools on f3").toBeGreaterThan(3);
    for (const s of flat) {
      expect(Math.abs(s.height - s.want), `strip ${s.height}px, want ${s.want}px`).toBeLessThanOrEqual(1);
      expect(s.drift, "label and tools centre lines").toBeLessThanOrEqual(1);
    }
    await page.goto(MAP);
    const tools = await page.locator("main .intro ul.tools").evaluate((ul) => ({
      display: getComputedStyle(ul).display,
      rule: getComputedStyle(ul.querySelector("li")!).borderInlineStartWidth,
    }));
    expect(tools).toEqual({ display: "grid", rule: "3px" });
    await close();
  });
});

test.describe("Phone", () => {
  for (const path of [MAP, F3, G7, PLAYGROUND, SETUP, DATA, P3]) {
    test(`${path}: no sideways scroll at 320, 375, 375 with text 200% and 1280 at 200%; targets ≥ 24 px; code, tables and diagrams scroll in their box; results scroll down in theirs`, async ({ browser }) => {
      const { page, close } = await openLearn(browser, path, { viewport: { width: 1280, height: 900 } });
      if (await page.locator("main textarea").count()) await waitReady(page);
      // A long live result at every size, so the check can't pass on no box.
      if (path === PLAYGROUND) await runPlayground(page, TALL_WIDE);
      if (path === F3) await runBlock(page.locator("#q-f3-listed-no-records"));
      if (path === PLAYGROUND || path === F3) await expect(page.locator("main .result .table-wrap").first()).toBeVisible();
      for (const fit of FITS) {
        await page.setViewportSize({ width: fit.width, height: 800 });
        await page.evaluate((text) => (document.documentElement.style.fontSize = text === 1 ? "" : `${text * 100}%`), fit.text);
        // Past toc.ts's resize debounce (100 ms), which brings the current chip back into view.
        await page.waitForTimeout(400);
        expect(await fitProblems(page, 24), `${path} at ${fit.name}`).toEqual([]);
        // The index is reachable: focusing the last chip, as Tab does, brings it into view inside its row.
        const chips = page.locator("main nav.toc a");
        if (await chips.count()) {
          // (From the first chip: focusing the chip that already has focus scrolls nothing.)
          await chips.first().focus();
          await chips.last().focus();
          await expect(chips.last(), `${fit.name}: the last chip`).toBeInViewport();
        }
      }
      await close();
    });
  }

  for (const path of [MAP, F3, PLAYGROUND, SETUP]) {
    test(`${path}: on a touch screen (pointer: coarse) every control is ≥ 44 px at 375`, async ({ browser }) => {
      const { page, close } = await openLearn(browser, path, { viewport: { width: 375, height: 812 }, hasTouch: true, isMobile: true });
      expect(await page.evaluate(() => matchMedia("(pointer: coarse)").matches), "a coarse pointer").toBe(true);
      if (await page.locator("main textarea").count()) await waitReady(page);
      expect(await fitProblems(page, 44)).toEqual([]);
      await close();
    });
  }
});

// Print shows every line of a result: no box cuts it.
test.describe("Print", () => {
  test("a long live result and a long recorded one print whole: no height cap, nothing hidden", async ({ browser }) => {
    const { page, close } = await openLearn(browser, PLAYGROUND, { viewport: { width: 1280, height: 900 } });
    await waitReady(page);
    await runPlayground(page, TALL_WIDE);
    await page.emulateMedia({ media: "print" });
    const whole = (box: Locator) => box.evaluate((e) => ({ cap: getComputedStyle(e).maxBlockSize, hidden: e.scrollHeight > e.clientHeight + 1 }));
    expect(await whole(page.locator("main .result .table-wrap").first()), "playground").toEqual({ cap: "none", hidden: false });
    await page.goto(P3);
    await page.emulateMedia({ media: "print" });
    expect(await whole(page.locator("#q-p3-check pre.recorded")), "p3-check").toEqual({ cap: "none", hidden: false });
    await close();
  });
});

test.describe("Reduced motion", () => {
  test("anchor jumps scroll smoothly only with no motion preference; with reduce they're instant and nothing animates", async ({ browser }) => {
    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      const { page, close } = await openLearn(browser, F3, { viewport: { width: 375, height: 812 }, reducedMotion });
      expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior), reducedMotion).toBe(reducedMotion === "reduce" ? "auto" : "smooth");
      if (reducedMotion === "reduce") {
        await waitReady(page);
        // The chip row's end fades follow the reader's own scroll (a scroll timeline), so they stay; nothing runs on time.
        expect(await page.evaluate(() => document.getAnimations().filter((a) => a.timeline instanceof DocumentTimeline).length), "time-based animations").toBe(0);
        const href = (await page.locator("main nav.toc a").last().getAttribute("href"))!;
        await page.locator(`main nav.toc a[href="${href}"]`).click();
        // Instant: the heading is in place at once, with no frames between.
        expect(await page.evaluate((id) => document.getElementById(id)!.getBoundingClientRect().top < innerHeight, href.slice(1))).toBe(true);
      }
      await close();
    }
  });
});

test.describe("Forced colors", () => {
  test("the current chip, the selected tab and the band's page are underlined; tags have a border; disabled is GrayText; images keep their colours on a white mat", async ({ browser }) => {
    test.setTimeout(90_000);
    const opts = { viewport: { width: 1280, height: 900 }, forcedColors: "active" as const, reducedMotion: "reduce" as const };
    const f3 = await openLearn(browser, F3, opts);
    const page = f3.page;
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);
    const line = (l: Locator, pseudo?: string) => l.evaluate((e, p) => getComputedStyle(e, p).textDecorationLine, pseudo);
    await expect.poll(() => line(page.locator("main nav.toc a[aria-current]")), "the current chip").toContain("underline");
    expect(await page.locator("h1 .module-id").evaluate((e) => getComputedStyle(e).borderTopStyle), "the lesson's tag").toBe("solid");
    // Disabled controls (Stop, before a run) are GrayText, the system's word for it.
    const gray = await page.evaluate(() => {
      const probe = document.body.appendChild(Object.assign(document.createElement("span"), { style: "color: GrayText" }));
      const c = getComputedStyle(probe).color;
      probe.remove();
      return c;
    });
    await waitReady(page);
    const stop = page.locator("main button[data-stop]").first();
    await expect(stop).toBeDisabled();
    expect(await stop.evaluate((b) => getComputedStyle(b).color), "a disabled button").toBe(gray);
    await f3.close();

    const playground = await openLearn(browser, PLAYGROUND, opts);
    await waitReady(playground.page);
    await runPlayground(playground.page, "-- show: cards\nSELECT id FROM species ORDER BY id LIMIT 2");
    expect(await line(playground.page.locator('header.site nav a[aria-current="page"]')), "the band's current page").toContain("underline");
    const tab = playground.page.locator('#playground-result [role="tab"][aria-selected="true"]');
    expect(await line(tab), "the selected tab").toContain("underline");
    await playground.close();

    // Diagrams and ERDs are pictures whose colours are their content: no forced recolouring, and the ERDs (drawn for
    // white) keep their white mat.
    for (const [path, sel, mat] of [[G7, "main figure.diagram img", false], [SCHEMA_LAB, "main figure.erd img", true]] as const) {
      const p = await openLearn(browser, path, opts);
      const img = p.page.locator(sel).first();
      expect(await img.evaluate((i) => getComputedStyle(i).forcedColorAdjust), path).toBe("none");
      if (mat) expect(await img.evaluate((i) => getComputedStyle(i).backgroundColor), `${path} mat`).toBe("rgb(255, 255, 255)");
      await p.close();
    }
  });
});
