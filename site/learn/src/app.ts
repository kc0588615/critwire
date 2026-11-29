// The Learn bundle's entry (plan D11): one bundle for every Learn page, built by scripts/build/learn/assets.ts as
// app-<hash>.js beside learn-<hash>.css. A page names itself in <body data-page>; its init starts the engine only if
// it has an editor, and the engine's state goes to <body data-engine> (and data-changed once the playground changed
// the tables) and the layout's #engine-status line. nav.ts swaps the next Learn page's <main> in and runs its init,
// so the engine starts once per visit; the previous page's listeners end with its AbortController. On every page, its
// section index follows the reader (toc.ts), its Copy buttons work (copy.ts) and its dialogs open (dialogs.ts).
import { copyButtons } from "./copy.ts";
import { dialogs } from "./dialogs.ts";
import { startEngine, type Engine } from "./engine.ts";
import { installHook } from "./hook.ts";
import { installNav } from "./nav.ts";
import { map } from "./pages/map.ts";
import { module } from "./pages/module.ts";
import { playground } from "./pages/playground.ts";
import { toc } from "./toc.ts";

/** Each page's init, by its data-page; `start` starts the engine (once); `signal` aborts when the page is left. */
const PAGES: Record<string, (start: () => Engine, signal: AbortSignal) => void> = { playground, module, map, track: map };

const CHANGED = "You changed its tables: Reset database restores them, and lesson checks wait until then.";

function showState(engine: Engine): void {
  const s = engine.state;
  document.body.dataset.engine = s.state;
  if (engine.changed) document.body.dataset.changed = "true";
  else delete document.body.dataset.changed;
  const status = document.getElementById("engine-status")!;
  status.textContent = s.state !== "ready" ? s.text : engine.changed ? `The database is ready. ${CHANGED}` : "The database is ready.";
}

let engine: Engine | undefined;
function start(): Engine {
  if (engine) return engine;
  installHook();
  engine = startEngine();
  engine.onChange(() => showState(engine!));
  return engine;
}

let page: AbortController | undefined;
function initPage(): void {
  page?.abort();
  page = new AbortController();
  // Any page's index, Copy buttons and dialogs, before its own init.
  toc(page.signal);
  copyButtons(page.signal);
  dialogs(page.signal);
  PAGES[document.body.dataset.page ?? ""]?.(start, page.signal);
}

installNav(initPage);
initPage();
