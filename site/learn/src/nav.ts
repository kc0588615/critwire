// Moving between Learn pages without a full load (plan D11 "one start per visit"; 004 §7.2): a click on a same-origin
// Learn page (/learn/…/, /learn/data/ itself but nothing below it, not /learn/assets/, and no file such as .svg or .sql)
// fetches it, swaps its <main> in, takes its title, <body data-page>, the band's nav (its aria-current) and its
// description meta, pushes the URL, focuses the URL's target (else the <h1>) and announces the page in #nav-status;
// Back and Forward (popstate) to another page swap the same way. A popstate that stays on the page on screen (a
// fragment link, the skip link, Back between their entries) leaves it alone: the browser scrolls and moves focus, and
// the learner's edits stay. A click on the page on screen with no fragment (its own crumb) swaps nothing either: it
// jumps to the top and focuses the <h1>. After a swap, `onSwap` runs the new page's init, so the running database
// stays. Any failure (a non-2xx answer, no <main>, a network error) loads the page in full instead.
const LEARN_PAGE = /^\/learn\/(?:data\/|(?!data\/|assets\/)([a-z0-9-]+\/)*)$/;

export const isLearnPage = (url: URL) => url.origin === location.origin && LEARN_PAGE.test(url.pathname);

function learnLink(e: MouseEvent): URL | undefined {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return undefined;
  const a = (e.target as Element | null)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement) || a.target || a.hasAttribute("download")) return undefined;
  const url = new URL(a.href);
  if (!isLearnPage(url)) return undefined;
  // A link within this page only scrolls.
  if (url.pathname === location.pathname && url.search === location.search && url.hash) return undefined;
  return url;
}

const pageKey = (url: URL | Location) => url.pathname + url.search;

// `el` takes focus as a target: an element that can't gets tabindex="-1" (focusable, not in the tab order).
// The caller scrolls: a new page lands at once, never by the smooth scroll that same-page jumps get (base.css).
function focusTarget(el: HTMLElement): void {
  if (el.tabIndex < 0 && !el.hasAttribute("tabindex")) el.tabIndex = -1;
  el.focus({ preventScroll: true });
}

export function installNav(onSwap: () => void): void {
  let latest = 0; // a swap overtaken by a newer click mustn't land
  let shown = pageKey(location); // the page whose <main> is on screen (history.state can't say where a popstate came from)

  async function swap(url: URL, push: boolean): Promise<void> {
    const me = ++latest;
    try {
      const response = await fetch(url, { headers: { Accept: "text/html" } });
      if (!response.ok) throw new Error(`${url.pathname} answered ${response.status}`);
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      const main = doc.querySelector("main");
      if (!main || doc.body.dataset.page === undefined) throw new Error(`${url.pathname} is no Learn page`);
      if (me !== latest) return;
      if (push) history.pushState(null, "", url);
      shown = pageKey(url);
      document.querySelector("main")!.replaceWith(main);
      document.title = doc.title;
      document.body.dataset.page = doc.body.dataset.page;
      const band = doc.querySelector("header.site nav");
      if (band) document.querySelector("header.site nav")?.replaceWith(band);
      document.head.querySelector('meta[name="description"]')?.remove();
      const description = doc.head.querySelector('meta[name="description"]');
      if (description) document.head.append(description);
      const target = url.hash ? document.getElementById(decodeURIComponent(url.hash.slice(1))) : null;
      const h1 = main.querySelector("h1");
      if (target) {
        focusTarget(target);
        target.scrollIntoView({ behavior: "instant" });
      } else {
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
        if (h1) focusTarget(h1);
      }
      document.getElementById("nav-status")!.textContent = doc.title;
      onSwap();
    } catch {
      if (me === latest) location.assign(url);
    }
  }

  // The page on screen, linked without a fragment: keep its <main>, as a same-page jump.
  function toTop(url: URL): void {
    latest++; // drop a swap in flight: this page stays
    if (url.href !== location.href) history.pushState(null, "", url);
    window.scrollTo({ top: 0, left: 0 });
    const h1 = document.querySelector("main h1");
    if (h1 instanceof HTMLElement) focusTarget(h1);
  }

  document.addEventListener("click", (e) => {
    const url = learnLink(e);
    if (!url) return;
    e.preventDefault();
    if (pageKey(url) === shown && !url.hash) toTop(url);
    else void swap(url, true);
  });
  window.addEventListener("popstate", () => {
    const url = new URL(location.href);
    if (pageKey(url) === shown) latest++; // same page: drop a swap in flight, keep what's on screen
    else void swap(url, false);
  });
}
