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
const css = text => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s*\n\s*/g, '').replace(/\s*([{};,])\s*/g, '$1').replace(/:\s+/g, ':');
// Every src/templates/<name>.html with its <name>.css is a template="<name>"
const templates = {};
fs.readdirSync(path.join(__dirname, 'src', 'templates')).filter(file => file.endsWith('.html')).forEach(file => {
  const name = file.replace('.html', '');
  templates[name] = {html: src('templates/' + file).replace(/\n\s*/g, ''), css: css(src('templates/' + name + '.css'))};
});
// Every src/texts/<language>.json is a language the widget has
const texts = {};
fs.readdirSync(path.join(__dirname, 'src', 'texts')).filter(file => file.endsWith('.json')).sort().forEach(file => {
  texts[file.replace('.json', '')] = JSON.parse(src('texts/' + file));
});
const theme = 'var bookingTheme = ' + JSON.stringify({themes: css(src('themes.css')), templates: templates, times: css(src('times.css')), texts: texts}) + ';';

// One scope for all the files, as they name each other's functions directly
const bundle = parts => '(function() {\n' + parts.join('\n') + '\n})();\n';
// The client is its own package, @makeplans/client: installed, or in the folder
// beside this one until it is published
const clientFile = ['node_modules/@makeplans/client', '../makeplans-js'].map(dir => path.join(__dirname, dir, 'src/makeplans.js')).find(file => fs.existsSync(file));
if (!clientFile) throw new Error('@makeplans/client not found: run npm install, or put its folder (makeplans-js) beside this one');
const client = fs.readFileSync(clientFile, 'utf8').replace(/^export default .*\n/m, '').replace(/^export /gm, '');
// The client is also the page's to use, and is there before the elements
// start: a makeplans-booking:client listener may need it at once
const code = [client + '\nwindow.Makeplans = Makeplans;\nwindow.MakeplansError = MakeplansError;'].concat(['makeplans-booking.js', 'makeplans-times.js'].map(src));

fs.mkdirSync(path.join(__dirname, 'dist'), {recursive: true});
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
