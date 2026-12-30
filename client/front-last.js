// Last thing in the body: the words sit above the question box, however tall it is.
(() => {
  const dock = document.querySelector('#dock');
  const fit = () =>
    document.body.style.setProperty('--dock', Math.round(innerHeight - dock.getBoundingClientRect().top) + 'px');
  if (document.body.className === 'live') fit();
})();
