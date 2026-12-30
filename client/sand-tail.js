
// ---------- added by the site (client/sand-tail.js) ----------
SCENES.services = { ...SCENES.chai, panel: 1, w: 7.4, h: 6, ty: 1.3, park: [2.6, 3] };
LABEL.services = 'the services';
SAY.services = 'A glass of chai, for talking it over.';
{
  // pointing at a post writes its title on the sheet; the link itself opens the post
  const posts = $$('#p-writing a[data-post]');
  if (posts[0]) SCENES.writing.args = { title: posts[0].dataset.post };
  let shown = posts[0]?.dataset.post;
  for (const on of ['pointerover', 'focusin']) {
    $('#p-writing').addEventListener(on, (e) => {
      const title = e.target.closest('a[data-post]')?.dataset.post;
      if (!title || title === shown || st.id !== 'writing') return;
      shown = title;
      rewrite({ title });
    });
  }
  // the name written in type steps aside once the name written in sand stands
  const seen = setInterval(() => {
    if (st.phase !== 'build' && st.phase !== 'live') return;
    clearInterval(seen);
    document.documentElement.dataset.sand = 'on';
  }, 120);
  route();
}
