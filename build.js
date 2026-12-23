// Builds dist/ from src/ (node build.js). No dependencies.
//
//   makeplans-widget.js       the client, the widget and its theme: all a page
//                             needs for <makeplans-booking account="…" service-id="…">
//   makeplans-widget.core.js  without the theme, for pages with their own
//                             markup and styles
//   makeplans-logo*.svg      the logo the themed widget shows, loaded from
//                             beside the script
const fs = require('fs');
const path = require('path');

const src = name => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
// A stylesheet as the pieces it is made of, in order: its own rules, and for
// each @import "file.css"; (a file beside the one that has the line, which
// can import in turn) the name of that file. A file many themes import is
// then in the built script once: `shared` holds it by name.
const shared = {};
const sheet = file => {
  const pieces = [];
  fs.readFileSync(file, 'utf8').split(/^(@import "[^"]+";)\n?/m).forEach(piece => {
    const imported = /^@import "([^"]+)";$/.exec(piece);
    if (!imported) return css(piece) && pieces.push(css(piece));
    const found = path.resolve(path.dirname(file), imported[1]);
    if (!fs.existsSync(found)) throw new Error(path.relative(__dirname, file) + ' imports ' + imported[1] + ', and there is no such file');
    const name = path.relative(path.join(__dirname, 'src'), found);
    if (!(name in shared)) {
      shared[name] = null; // while it is read, so that a file importing itself stops
      const inner = sheet(found);
      // A file of only its own rules is kept by name; one that imports is its pieces
      shared[name] = inner.length === 1 && typeof inner[0] === 'string' ? inner[0] : inner;
    }
    if (shared[name] === null) throw new Error(name + ' imports itself');
    if (typeof shared[name] === 'string') pieces.push([name]); else pieces.push.apply(pieces, shared[name]);
  });
  return pieces;
};
const css = text => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\s*([{};,])\s*/g, '$1').replace(/:\s+/g, ':');
// Every folder src/themes/<name>/ is a theme="<name>", and holds the same
// three files: booking.html and booking.css for <makeplans-booking>, and
// slots.css for the ready-made <makeplans-slots>
const themes = {};
const themeFiles = []; // [from, name in dist/]
fs.readdirSync(path.join(__dirname, 'src', 'themes'), {withFileTypes: true}).filter(entry => entry.isDirectory()).map(entry => entry.name).sort().forEach(name => {
  const has = file => fs.existsSync(path.join(__dirname, 'src', 'themes', name, file));
  ['booking.html', 'booking.css', 'slots.css'].forEach(file => { if (!has(file)) throw new Error('The theme ' + name + ' has no ' + file); });
  // A theme with letters of its own has fonts.json: each font's family, its
  // file in the theme's fonts/ folder, and what it covers. The files go
  // beside the script, with the licences found in that folder, and the
  // widget loads them only where the theme is shown.
  const fonts = has('fonts.json') ? JSON.parse(src('themes/' + name + '/fonts.json')) : [];
  fonts.forEach(font => {
    if (!font.family || !font.file || !has('fonts/' + font.file)) throw new Error('The theme ' + name + ' names a font there is no file of: ' + (font.file || 'no file'));
    font.file = 'makeplans-' + name + '-' + font.file;
  });
  if (fonts.length) themeFiles.push.apply(themeFiles, fs.readdirSync(path.join(__dirname, 'src', 'themes', name, 'fonts')).map(file => [path.join(__dirname, 'src', 'themes', name, 'fonts', file), 'makeplans-' + name + '-' + file]));
  themes[name] = {fonts: fonts, html: src('themes/' + name + '/booking.html').replace(/\n\s*/g, ''), css: sheet(path.join(__dirname, 'src', 'themes', name, 'booking.css')), slots: sheet(path.join(__dirname, 'src', 'themes', name, 'slots.css'))};
});
// Every src/i18n/<language>.json is a language the widget has
const i18n = {};
fs.readdirSync(path.join(__dirname, 'src', 'i18n')).filter(file => file.endsWith('.json')).sort().forEach(file => {
  i18n[file.replace('.json', '')] = JSON.parse(src('i18n/' + file));
});
Object.keys(shared).forEach(name => { if (typeof shared[name] !== 'string') delete shared[name]; });
// In the script a theme's styles are its pieces, and are put together as
// the script starts: a piece in brackets is a shared file by name
const theme = 'var bookingTheme = ' + JSON.stringify({schemes: css(src('schemes.css')), base: css(src('base.css')), shared: shared, themes: themes, i18n: i18n}) + ';\n' +
  "Object.keys(bookingTheme.themes).forEach(function(name) {\n  var theme = bookingTheme.themes[name];\n  ['css', 'slots'].forEach(function(key) {\n    theme[key] = theme[key].map(function(piece) { return typeof piece === 'string' ? piece : bookingTheme.shared[piece[0]]; }).join('');\n  });\n});";

// One scope for all the files, as they name each other's functions directly
const bundle = parts => '(function() {\n' + parts.join('\n') + '\n})();\n';
// The client is its own package, @makeplans/client: installed, or in the folder
// beside this one until it is published
const clientFile = ['node_modules/@makeplans/client', '../makeplans-js'].map(dir => path.join(__dirname, dir, 'src/makeplans.js')).find(file => fs.existsSync(file));
if (!clientFile) throw new Error('@makeplans/client not found: run npm install, or put its folder (makeplans-js) beside this one');
const client = fs.readFileSync(clientFile, 'utf8').replace(/^export default .*\n/m, '').replace(/^export /gm, '');
// The client is also the page's to use, and is there before the elements
// start: a makeplans-booking:client listener may need it at once
const code = [client + '\nwindow.Makeplans = Makeplans;\nwindow.MakeplansError = MakeplansError;'].concat(['makeplans-booking.js', 'makeplans-slots.js'].map(src));

fs.mkdirSync(path.join(__dirname, 'dist'), {recursive: true});
themeFiles.forEach(([from, name]) => fs.copyFileSync(from, path.join(__dirname, 'dist', name)));
const write = (name, parts) => {
  fs.writeFileSync(path.join(__dirname, 'dist', name), bundle(parts));
  console.log(name, Math.round(fs.statSync(path.join(__dirname, 'dist', name)).size / 1024) + ' kB');
};
// The logo is not in the script: the ready-made widget loads it from beside
// the script. In colour (a red icon) or in one colour (-mono), each with the
// name dark or, for a dark card, white (-dark)
const logo = src('logo.svg');
const mono = logo.replace(/#bb4e45/g, '#1d2330');
[['', logo], ['-mono', mono]].forEach(([name, svg]) => {
  fs.writeFileSync(path.join(__dirname, 'dist', 'makeplans-logo' + name + '.svg'), svg);
  fs.writeFileSync(path.join(__dirname, 'dist', 'makeplans-logo' + name + '-dark.svg'), svg.replace(/#1d2330/g, '#fff'));
});
write('makeplans-widget.js', [code[0], theme, code[1], code[2]]);
write('makeplans-widget.core.js', code);
