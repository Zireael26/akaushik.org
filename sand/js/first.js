// Runs before the first paint, so nothing on the page moves later. Without WebGL2 the page is one plain document.
document.body.className = window.WebGL2RenderingContext && window.OffscreenCanvas && !/[?&]text\b/.test(location.search) ? 'live' : 'plain nogl';
