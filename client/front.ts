/**
 * The front page's own loader. The words are already on screen; this waits for a quiet moment
 * and then fetches the sand. A visitor who clicks or types first gets it at once.
 */
const body = document.body;
const engine = document.querySelector<HTMLElement>('#matter')?.dataset.engine;
const form = document.querySelector<HTMLFormElement>('#ask');
const plain = document.querySelector<HTMLButtonElement>('#plain');
let asked = false;
let started: Promise<unknown> | undefined;

function start(): Promise<unknown> {
  started ??= import(engine!).then(
    () => {
      form?.removeEventListener('submit', early);
      if (asked) form?.requestSubmit();
    },
    () => {
      body.className = 'plain nogl';
    },
  );
  return started;
}

function early(event: Event): void {
  event.preventDefault();
  asked = true;
  void start();
}

if (engine) {
  form?.addEventListener('submit', early);
  if (body.className === 'live') {
    for (const type of ['pointerdown', 'keydown']) {
      addEventListener(type, () => void start(), { once: true, passive: true });
    }
    const quiet = () => {
      const idle = window.requestIdleCallback ?? ((run: () => void) => setTimeout(run, 200));
      void document.fonts.ready.then(() => idle(() => void start(), { timeout: 3000 }));
    };
    if (document.readyState === 'complete') quiet();
    else addEventListener('load', quiet, { once: true });
  } else if (plain && 'WebGL2RenderingContext' in window) {
    // Data saver is on: nothing heavy is fetched until it is asked for.
    plain.textContent = 'Show the sand';
    plain.addEventListener('click', () => void start(), { once: true });
  }
}
