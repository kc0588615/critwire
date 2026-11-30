// Copy buttons (plan 2026-11-29-critwire-learn-redesign §2.4; copy-button guide): docs.js's, per page. The build puts
// each one hidden in a block's or sample's head strip, outside its <pre> and <code> (frame-html.ts copyButton), so this
// only unhides them, where the Async Clipboard API exists: elsewhere every button could only fail (home D2). One
// delegated listener on the page's signal (home D10: Enter and Space reach it as the button's native click); a swap
// (nav.ts) ends it and the next page's adds its own.

const timers = new WeakMap<HTMLButtonElement, ReturnType<typeof setTimeout>>();
let lastMessage = "";

// Shows the outcome in the button's status, which is both the visible note and the live region; clears it after 2 s.
// A message equal to the last one gets a no-break space, so screen readers announce it again. Never disables the button.
function report(button: HTMLButtonElement, ok: boolean): void {
  const status = button.nextElementSibling!;
  clearTimeout(timers.get(button));
  button.removeAttribute("data-copied");
  button.removeAttribute("data-failed");
  let message = ok ? "Copied" : "Copy failed";
  if (message === lastMessage) message += " ";
  lastMessage = message;
  button.setAttribute(ok ? "data-copied" : "data-failed", "");
  status.textContent = message;
  timers.set(button, setTimeout(() => {
    button.removeAttribute("data-copied");
    button.removeAttribute("data-failed");
    status.textContent = "";
  }, 2000));
}

// A field's value (an editor, edits included), else the element's textContent, not innerText (home D3): a <pre>'s
// literal newlines, as learn-labs reads the code.
async function copy(button: HTMLButtonElement): Promise<void> {
  const target = document.getElementById(button.dataset.copy!);
  if (!target) throw new Error(`the page has no #${button.dataset.copy}`); // the build refuses this (pages.ts idErrors)
  try {
    await navigator.clipboard.writeText(target instanceof HTMLTextAreaElement ? target.value : (target.textContent ?? ""));
    report(button, true);
  } catch {
    report(button, false); // a refused write (denied permission) is shown and announced too
  }
}

export function copyButtons(signal: AbortSignal): void {
  if (!navigator.clipboard?.writeText) return;
  for (const b of document.querySelectorAll<HTMLButtonElement>("main button[data-copy]")) b.hidden = false;
  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("main button[data-copy]") : null;
    if (button) void copy(button);
  }, { signal });
}
