// Runs before the first paint. Without WebGL2 the page is one plain document. Whether there is a real graphics card is asked
// later, after the words are up, because that question alone can take a slow computer more than a second. See without() in main.js.
document.body.className = window.WebGL2RenderingContext && window.OffscreenCanvas && !/[?&]text\b/.test(location.search) ? 'live' : 'plain nogl';
