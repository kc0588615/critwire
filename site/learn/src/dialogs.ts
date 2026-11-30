// The Schema and Lab schema dialogs (plan 2026-11-29-critwire-learn-redesign §2.6; dialog guide): their buttons open them
// by invoker commands (`command="show-modal"`, `commandfor`), so this does nothing where the browser has those. Elsewhere
// one delegated listener on the page's signal calls showModal(), the same modal: the browser returns focus to the button
// on close, and Close is autofocused. No polyfill (the brief): without JavaScript a link to the same page shows instead.

export function dialogs(signal: AbortSignal): void {
  if ("commandForElement" in HTMLButtonElement.prototype) return;
  document.addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest<HTMLButtonElement>("main button[data-dialog][commandfor]") : null;
    if (!button) return;
    const dialog = document.getElementById(button.getAttribute("commandfor")!);
    if (!(dialog instanceof HTMLDialogElement)) throw new Error(`the page has no dialog #${button.getAttribute("commandfor")}`);
    if (!dialog.open) dialog.showModal();
  }, { signal });
}
