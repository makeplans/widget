// Shows the markup of each [data-show] element under it, so a demo page
// can't drift from the code it tells you to copy. Loaded before the widget.
document.querySelectorAll('[data-show]').forEach(function(example, i) {
  // Without what is only there for this page's own looks
  var lines = example.innerHTML.replace(/=""/g, '').replace(/ class="btn"/g, '').replace(/^\s*\n/, '').replace(/\s+$/, '').split('\n');
  var indent = Math.min.apply(null, lines.filter(function(line) { return line.trim(); }).map(function(line) { return line.match(/^ */)[0].length; }));
  var pre = document.createElement('pre');
  var code = document.createElement('code');
  // The script is needed once on a page; data-show can name another build of it
  code.textContent = (i ? '' : '<script src="' + (example.getAttribute('data-show') || 'makeplans-widget.js') + '" defer></script>\n\n') + lines.map(function(line) { return line.slice(indent); }).join('\n');
  pre.appendChild(code);
  example.after(pre);
});
