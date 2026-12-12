// Builds docs.html, the site's documentation page, from README.md
// (node site/build-docs.js, and part of npm install). The README is the one
// place the documentation is written; this puts it in the site's frame, with
// its sections as a list beside it. Needs marked, a dev dependency that only
// this file uses: the widget itself is built without it.
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const escape = text => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// The id GitHub gives a heading, so the README's own links to its sections work
const slug = text => text.toLowerCase().trim().replace(/[^\p{L}\p{N} _-]/gu, '').replace(/ /g, '-');

import('marked').then(({Marked}) => {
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
  const body = marked.parse(fs.readFileSync(path.join(root, 'README.md'), 'utf8'));
  const description = 'How to put the Makeplans booking widget on your website: the tags and their attributes, themes and styling, events, time zones, languages, and your own markup.';
  const address = 'https://widget.makeplans.com/docs.html';

  fs.writeFileSync(path.join(root, 'docs.html'), `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <link rel="icon" href="site/design/logo/favicon.svg" type="image/svg+xml">
  <title>Makeplans widget: documentation</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${address}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="Makeplans booking widget">
  <meta property="og:title" content="Makeplans widget: documentation">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${address}">
  <meta property="og:image" content="https://widget.makeplans.com/site/og.jpg">
  <meta property="og:image:width" content="2400">
  <meta property="og:image:height" content="1260">
  <meta property="og:image:alt" content="The Makeplans booking widget beside the words: Booking that wears your brand.">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="stylesheet" href="demo/demo.css">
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
  </style>
</head>
<body>
  <header class="mp-bar">
    <a class="mp-bar-brand" href="index.html"><img src="site/design/logo/logo-white.svg" alt="Makeplans" width="125" height="20"><span class="mp-bar-name">Booking widget</span></a>
    <nav aria-label="Widget"><a href="demo/index.html">Demos</a><a href="docs.html" aria-current="page">Documentation</a><a href="https://github.com/makeplans/widget">GitHub</a></nav>
    <a class="mp-bar-trial" href="https://app.makeplans.com/client/new">Start free trial</a>
  </header>
  <div class="demo-layout">
  <nav class="demo-nav" aria-label="Sections">
    <details open><summary><span>On this page</span></summary>
      <div class="demo-nav-list"><ul>
${sections.map(([id, text]) => '        <li><a href="#' + id + '">' + escape(text) + '</a></li>').join('\n')}
      </ul></div>
    </details>
  </nav>
  <div class="demo-main">
  <div class="page">
${body}
    <p class="source">This page is the widget's <a href="https://github.com/makeplans/widget#readme">README on GitHub</a>.</p>
  </div>
  </div>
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
  </script>
</body>
</html>
`);
  console.log('docs.html', sections.length + ' sections');
});
