// The page's section index (nav.toc, scripts/build/learn/frame-html.ts) follows the reader: docs.js's scrollspy, in TS
// and per page (plan 2026-11-29-critwire-learn-redesign §2.5; scrollspy guide). The highlight is CSS
// (`:is(:target-current, .target-current)`); this mirrors it in aria-current, which :target-current doesn't expose, and
// keeps the current chip in view in the narrow chip row. Every listener ends with the page's signal, so a swap
// (nav.ts) starts the new page's index afresh. Where scroll-target-group is missing, the section at the anchor landing
// line is current (home D9), not the guide's -50% observer band, which picks the wrong section in tall windows.

/** `fn` once, 100 ms after the last call (performance guide: debounce); cancelled with `signal`. */
function debounce(fn: () => void, signal: AbortSignal): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  signal.addEventListener("abort", () => clearTimeout(timer));
  return () => {
    clearTimeout(timer);
    timer = setTimeout(fn, 100);
  };
}

export function toc(signal: AbortSignal): void {
  const nav = document.querySelector<HTMLElement>("main nav.toc");
  if (!nav) return;
  const row = nav.querySelector("ul")!;
  const links = [...nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]')];
  const passive = { passive: true, signal };
  let current: HTMLAnchorElement | null | undefined;

  // Scrolls only the chip row, never the page (no scrollIntoView, which moves every ancestor), and only when `link`
  // isn't fully inside the row's box minus its scroll-padding (the fade's size where the fade runs, else 0). Instant:
  // a short sideways nudge after the page has stopped. Physical sides: the page is left to right.
  function reveal(link: HTMLAnchorElement): void {
    if (row.scrollWidth <= row.clientWidth) return;
    const style = getComputedStyle(row);
    const box = row.getBoundingClientRect();
    const chip = link.getBoundingClientRect();
    const left = box.left + (parseFloat(style.scrollPaddingLeft) || 0);
    const right = box.right - (parseFloat(style.scrollPaddingRight) || 0);
    const delta = chip.left < left ? chip.left - left : chip.right > right ? chip.right - right : 0;
    if (delta) row.scrollTo({ left: row.scrollLeft + delta, behavior: "instant" });
  }

  // Marks `link` (or none) as the current section and reveals its chip; nothing when it already is.
  function setCurrent(link: HTMLAnchorElement | null): void {
    if (link === current) return;
    current = link;
    for (const a of links) {
      if (a === link) a.setAttribute("aria-current", "true");
      else a.removeAttribute("aria-current");
    }
    if (link) reveal(link);
  }

  // A resize can make the chip row overflow without a change of section, which setCurrent skips: reveal the current
  // chip once the window settles. Registered after the fallback's own resize update.
  const revealCurrent = debounce(() => current && reveal(current), signal);

  if (CSS.supports("scroll-target-group: auto")) {
    // Native (Chromium 140+): the browser tracks the target; mirror it at start, after load and once scrolling stops.
    // :target-current updates while a frame renders, after rAF callbacks, so each sync runs in a task queued from the
    // next frame.
    const sync = () => requestAnimationFrame(() => setTimeout(() => {
      if (!signal.aborted) setCurrent(nav.querySelector<HTMLAnchorElement>("a:target-current"));
    }));
    sync();
    document.addEventListener("scrollend", sync, { signal });
    addEventListener("load", sync, { signal });
    document.addEventListener("toggle", sync, { capture: true, signal }); // a <details> moves the sections without a scroll
  } else {
    const root = document.documentElement;
    const sections = links.map((a) => {
      const section = document.getElementById(decodeURIComponent(a.hash.slice(1)));
      if (!section) throw new Error(`toc.ts: no section for ${a.hash}`);
      return section;
    });
    const at = () => {
      if (scrollY + root.clientHeight >= root.scrollHeight - 2) return sections.length - 1; // the page end: the last one
      const line = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 2; // 2 px of sub-pixel slack
      let i = 0; // the head is still in view: the first one
      sections.forEach((section, j) => {
        if (section.getBoundingClientRect().top <= line) i = j;
      });
      return i;
    };
    const update = () => {
      const link = links[at()]!;
      for (const a of links) a.classList.toggle("target-current", a === link);
      setCurrent(link);
    };
    const later = debounce(update, signal);
    update();
    addEventListener("scroll", later, passive);
    addEventListener("resize", later, passive);
    document.addEventListener("toggle", later, { capture: true, signal });
  }
  addEventListener("resize", revealCurrent, passive);
}
