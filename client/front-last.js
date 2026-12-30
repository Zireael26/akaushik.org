// Last thing in the body: turns the plain page's links and names into the live world's, and sits the words above the question box.
(() => {
  if (document.body.className !== 'live') return;
  // in the plain page these are links to a part of it; the sand knows them by a shorter name
  for (const a of document.querySelectorAll('a[href^="#p-"]')) a.setAttribute('href', a.hash === '#p-name' ? '#home' : '#' + a.hash.slice(3));
  const skip = document.querySelector('.skip');
  skip.setAttribute('href', '#q');
  skip.textContent = 'Skip to the question box';
  for (const name of document.querySelectorAll('span[data-pot]')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.pot = name.dataset.pot;
    button.setAttribute('aria-pressed', 'false');
    button.textContent = name.textContent;
    name.replaceWith(button);
  }
  const dock = document.querySelector('#dock');
  document.body.style.setProperty('--dock', Math.round(innerHeight - dock.getBoundingClientRect().top) + 'px');
})();
