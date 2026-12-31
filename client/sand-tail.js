
// ---------- added by the site (client/sand-tail.js) ----------
/** The site's own scene, and the newest post on the sheet. Called whenever the scenes are made. */
function siteScenes(all) {
  all.services = { ...all.chai, panel: 1, w: 7.4, h: 6, ty: 1.3, park: [2.6, 3] };
  const post = $('#p-writing a[data-post]');
  if (post) all.writing.args = { title: post.dataset.post };
}

/** Wait until the page has loaded and the browser is idle. A visitor who taps or types first gets the sand at once. */
function quietly(start) {
  let begun = false;
  const once = () => { if (!begun) { begun = true; start(); } };
  for (const type of ['pointerdown', 'keydown', 'wheel']) addEventListener(type, once, { once: true, passive: true });
  const idle = window.requestIdleCallback ?? ((run) => setTimeout(run, 200));
  const rest = () => document.fonts.ready.then(() => idle(once, { timeout: 2500 }));
  if (document.readyState === 'complete') rest(); else addEventListener('load', rest, { once: true });
}

// pointing at a post writes its title on the sheet; the link itself opens the post
{
  let shown;
  for (const on of ['pointerover', 'focusin']) {
    $('#p-writing').addEventListener(on, (e) => {
      const title = e.target.closest('a[data-post]')?.dataset.post;
      if (!title || title === shown || st.id !== 'writing' || !M) return;
      shown = title;
      rewrite({ title });
    });
  }
}
