// Builds the site in _site/ (node site/build.js, and part of npm install):
// the landing page, the demos and the documentation, each put in the one
// layout below, with dist/, site/ and the demos' own files beside them.
//
// A page in the repository (index.html, demo/*.html) is only what is its
// own: a <title>, a description, its stylesheets and styles, then a line
// with <body> and its content. The layout gives it the rest: the head, the
// link preview tags, the top bar and, for a demo, the list of demos.
//   <body data-bar="false">  a page with a top bar of its own (the landing page)
//   <body data-nav="false">  a demo page without the list of demos
// A file that starts with <!doctype is a whole page and is copied as it is.
//
// The documentation page is README.md, so that is the one place it is
// written. That needs marked, a dev dependency that only this file uses: the
// widget itself is built without it.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, '_site');
const address = 'https://widget.makeplans.com/';
const read = file => fs.readFileSync(path.join(root, file), 'utf8');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// The one layout. `file` is the page's place in the site (demo/inline.html),
// `head` what it adds to the head, `body` its content; `nav` is the markup
// that goes beside the content, `current` the entry of the top bar it is under.
function layout({file, title, description, head, body, bar, nav, current}) {
  const up = file.includes('/') ? '../' : '';
  const url = address + file.replace(/(^|\/)index\.html$/, '$1');
  const here = name => current === name ? ' aria-current="' + (/(^|\/)(index|docs)\.html$/.test(file) ? 'page' : 'true') + '"' : '';
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="${up}site/design/logo/favicon.svg" type="image/svg+xml">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${url}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Makeplans booking widget">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${address}site/og.jpg">
  <meta property="og:image:width" content="2400">
  <meta property="og:image:height" content="1260">
  <meta property="og:image:alt" content="The Makeplans booking widget beside the words: Booking that wears your brand.">
  <meta name="twitter:card" content="summary_large_image">
${head.trim().replace(/^/gm, '  ')}
</head>
<body>
${bar ? `  <header class="mp-bar">
    <a class="mp-bar-brand" href="${up}index.html"><img src="${up}site/design/logo/logo-white.svg" alt="Makeplans" width="125" height="20"><span class="mp-bar-name">Booking widget</span></a>
    <nav aria-label="Widget"><a href="${up}demo/index.html"${here('demos')}>Demos</a><a href="${up}docs.html"${here('docs')}>Documentation</a><a href="https://github.com/makeplans/widget">GitHub</a></nav>
    <a class="mp-bar-trial" href="https://app.makeplans.com/client/new">Start free trial</a>
  </header>
` : ''}${nav ? `  <div class="demo-layout">
${nav}
  <div class="demo-main">
${body.replace(/\s+$/, '')}
  </div>
  </div>
` : body.replace(/\s+$/, '') + '\n'}</body>
</html>
`;
}

// A page as the repository has it: its own head, a <body> line, its content
function page(file) {
  const text = read(file);
  const parts = text.match(/^([\s\S]*?)^<body([^>]*)>\n([\s\S]*)$/m);
  if (!parts) throw new Error(file + ' has no <body> line');
  let head = parts[1];
  const take = pattern => {
    const found = head.match(pattern);
    if (!found) throw new Error(file + ' has no ' + pattern);
    head = head.replace(found[0], '');
    return found[1];
  };
  const demo = file.startsWith('demo/');
  return layout({
    file: file,
    title: take(/^<title>(.*)<\/title>\n/m),
    description: take(/^<meta name="description" content="(.*)">\n/m),
    head: head,
    body: parts[3],
    bar: !/data-bar="false"/.test(parts[2]),
    // nav.js writes the list of demos where it is loaded
    nav: demo && !/data-nav="false"/.test(parts[2]) ? '  <script src="nav.js"></script>' : '',
    current: demo ? 'demos' : ''
  });
}

// The documentation: README.md, with its sections as the list beside it
function docs(Marked) {
  // The id GitHub gives a heading, so the README's own links to its sections work
  const slug = text => text.toLowerCase().trim().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');
  const sections = [];
  const marked = new Marked({
    gfm: true,
    walkTokens(token) {
      // The page is headed by what it is, not by the widget's name again
      if (token.type === 'heading' && token.depth === 1) {
        token.text = 'Documentation';
        token.tokens = [{type: 'text', raw: token.text, text: token.text}];
      }
    },
    renderer: {
      heading({tokens, depth, text}) {
        const id = slug(text.replace(/[`*]/g, ''));
        if (depth === 2) sections.push([id, text.replace(/[`*]/g, '')]);
        return '<h' + depth + (depth > 1 ? ' id="' + id + '"' : '') + '>' + this.parser.parseInline(tokens) + '</h' + depth + '>\n';
      },
      // A wide table scrolls by itself, not the page
      table(token) {
        const cells = (row, tag) => '<tr>' + row.map(cell => '<' + tag + '>' + this.parser.parseInline(cell.tokens) + '</' + tag + '>').join('') + '</tr>';
        return '<div class="table"><table><thead>' + cells(token.header, 'th') + '</thead><tbody>' + token.rows.map(row => cells(row, 'td')).join('') + '</tbody></table></div>\n';
      }
    }
  });
  const body = marked.parse(read('README.md'));
  return layout({
    file: 'docs.html',
    title: 'Makeplans widget: documentation',
    description: 'How to put the Makeplans booking widget on your website: the tags and their attributes, themes and styling, events, time zones, languages, and your own markup.',
    head: `<link rel="stylesheet" href="demo/demo.css">
<style>
  h1 { margin-inline: 0; }
  h2, h3 { scroll-margin-top: 1rem; }
  h3 { margin: 1.8rem 0 .4rem; font: 700 1.1rem/1.3 var(--font-text); }
  .page li { margin: .35rem 0; }
  .page li > pre { margin: .6rem 0; }
  .table { margin: 1rem 0; overflow-x: auto; }
  table { width: 100%; font-size: .92rem; border-collapse: collapse; }
  th, td { padding: .55rem .7rem .55rem 0; text-align: start; vertical-align: top; border-bottom: 1px solid var(--color-line); }
  th { font-size: .8rem; letter-spacing: .04em; text-transform: uppercase; color: var(--color-ink-muted); }
  td:first-child { min-width: 9rem; }
  .source { margin-top: 3rem; font-size: .9rem; color: var(--color-ink-muted); }
</style>`,
    body: `  <div class="page">
${body}
    <p class="source">This page is the widget's <a href="https://github.com/makeplans/widget#readme">README on GitHub</a>.</p>
  </div>
  <script>
    // The sections are open beside the page, folded above it on a narrow screen
    (function() {
      var details = document.querySelector('.demo-nav details');
      var wide = matchMedia('(min-width: 60rem)');
      var fit = function() { details.open = wide.matches; };
      fit();
      wide.addEventListener('change', fit);
      // Choosing a section folds the list again where it is above the page
      details.addEventListener('click', function(event) { if (event.target.closest('a') && !wide.matches) details.open = false; });
    })();
  </script>`,
    bar: true,
    nav: `  <nav class="demo-nav" aria-label="Sections">
    <details open><summary><span>On this page</span></summary>
      <div class="demo-nav-list"><ul>
${sections.map(([id, text]) => '        <li><a href="#' + id + '">' + escape(text) + '</a></li>').join('\n')}
      </ul></div>
    </details>
  </nav>`,
    current: 'docs'
  });
}

import('marked').then(({Marked}) => {
  if (!fs.existsSync(path.join(root, 'dist'))) throw new Error('dist/ is not built: run node build.js first');
  fs.rmSync(out, {recursive: true, force: true});
  fs.mkdirSync(out);
  // What the pages load, where they look for it; this file is no part of the site
  ['dist', 'demo', 'site'].forEach(dir => fs.cpSync(path.join(root, dir), path.join(out, dir), {recursive: true, filter: from => from !== __filename}));
  const pages = ['index.html'].concat(fs.readdirSync(path.join(root, 'demo')).filter(file => file.endsWith('.html')).map(file => 'demo/' + file))
    .filter(file => !/^<!doctype/i.test(read(file)));
  pages.forEach(file => fs.writeFileSync(path.join(out, file), page(file)));
  fs.writeFileSync(path.join(out, 'docs.html'), docs(Marked));
  console.log('_site/', pages.length + ' pages and docs.html');
});
