// First thing in the body: choose the layout before anything is drawn.
// Without scripts the page stays one plain document, with the same words.
if ('WebGL2RenderingContext' in window && !(navigator.connection && navigator.connection.saveData)) {
  document.body.className = 'live';
}
