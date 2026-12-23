// The landing page's stage: a made-up site with the widget in it, in that
// site's brand or in the visitor's own look. Below it, the code for the look.
(function() {
  var BRANDS = {
    sauna: {
      site: {host: 'fjordsauna.example', path: '/book', name: 'Fjord Sauna', nav: ['Sessions', 'Prices', 'Find us'], title: 'Wood-fired sauna by the fjord', text: 'Sessions all year round. Book a seat, or the whole sauna for you and your friends.', small: 'Open every day, 7 to 22',
        vars: {bg: '#17241f', text: '#f3ece1', title: '#f3ece1', muted: '#b9b0a2', rule: 'rgba(243, 236, 225, .14)', font: '"Bricolage Grotesque", system-ui, sans-serif', 'head-font': '"Bricolage Grotesque", system-ui, sans-serif', 'name-weight': '800', 'title-weight': '700', 'title-tracking': '-.02em'}},
      scheme: 'dark',
      art: '<svg viewBox="0 0 1200 400" preserveAspectRatio="xMidYMax slice">'
        + '<circle cx="470" cy="222" r="62" fill="#e8854b"/>'
        + '<path d="M0 250 140 172 240 214 380 122 520 212 640 158 760 236 900 140 1040 206 1200 150V400H0Z" fill="#20372d"/>'
        + '<path d="M0 302 180 232 330 276 470 216 640 290 820 242 980 286 1200 236V400H0Z" fill="#111d18"/>'
        + '<rect y="304" width="1200" height="96" fill="#0d1713"/>'
        + '<path d="M420 322h100M438 340h64M455 358h30" stroke="#e8854b" stroke-width="3" stroke-linecap="round" opacity=".5"/>'
        + '<path d="M70 334h130M290 356h90M860 328h150M1030 364h90" stroke="#f3ece1" stroke-width="2" stroke-linecap="round" opacity=".1"/></svg>',
      widget: {accent: '#e8854b', 'on-accent': '#1b130d', bg: '#22332c', soft: '#2d4239', text: '#f3ece1', muted: '#bdb3a4', line: '#3d5248', radius: '6px', 'radius-s': '4px', shadow: '0 18px 40px rgba(0, 0, 0, .35)'},
      list: [['Sauna session', '30 min · NOK 190'], ['Private sauna', '60 min · NOK 890'], ['Sauna and cold plunge', '90 min · NOK 290']],
      note: 'A dark card in their ember orange, with squarer corners. The widget took the site\'s font by itself.'
    },
    salon: {
      site: {host: 'bloomsalon.example', path: '/booking', name: 'Bloom Salon', nav: ['Treatments', 'Our team', 'Contact'], title: 'Cuts, colour and calm', text: 'Book your chair online at any time of day. We will be ready for you.', small: 'Tuesday to Saturday',
        vars: {bg: '#f4e6e1', text: '#3b1f24', title: '#8c2f45', muted: '#7a5a5f', rule: 'rgba(59, 31, 36, .12)', font: '"Figtree", system-ui, sans-serif', 'head-font': '"Gloock", Georgia, serif', 'name-weight': '400', 'title-weight': '400', 'title-tracking': '0'}},
      widget: {accent: '#8c2f45', 'on-accent': '#ffffff', bg: '#fffaf8', soft: '#f6e6e1', text: '#3b1f24', muted: '#7a5a5f', line: '#ecd9d3', radius: '28px', 'radius-s': '999px', shadow: '0 18px 50px rgba(140, 47, 69, .12)', 'heading-font': '"Gloock", Georgia, serif'},
      list: [['Cut and finish', '60 min · NOK 890'], ['Colour', '120 min · from NOK 1,490'], ['Beard trim', '30 min · NOK 390']],
      note: 'Their burgundy, round times and their own serif for the headings.'
    },
    clinic: {
      site: {host: 'northclinic.example', path: '/book-a-time', top: 'Weekdays 8 to 18', cta: 'Book a time', name: 'North Clinic', nav: ['Treatments', 'Therapists', 'Prices'], title: 'Physiotherapy close to home', text: 'See a physiotherapist this week. Pick a time that suits you, and get a reminder the day before.', small: 'Weekdays 8 to 18',
        vars: {bg: '#eef5f5', text: '#16302f', title: '#16302f', muted: '#55706f', rule: 'rgba(22, 48, 47, .1)', font: '"Figtree", system-ui, sans-serif', 'head-font': '"Figtree", system-ui, sans-serif', 'name-weight': '700', 'title-weight': '700', 'title-tracking': '-.02em'}},
      widget: {accent: '#0f6e73', 'on-accent': '#ffffff', bg: '#ffffff', soft: '#e7f1f1', text: '#16302f', muted: '#55706f', line: '#d3e2e2', radius: '12px', 'radius-s': '8px', shadow: '0 10px 30px rgba(15, 110, 115, .1)'},
      list: [['First consultation', '60 min · NOK 890'], ['Follow-up', '30 min · NOK 590'], ['Sports massage', '45 min · NOK 750']],
      note: 'Their teal and calmer corners. The widget took the site\'s font by itself.'
    },
    tennis: {
      site: {host: 'bergentennis.example', path: '/courts', top: 'Courts from 7 in the morning', name: 'Bergen Tennis Club', nav: ['Courts', 'Membership', 'Coaching'], title: 'Book a court', text: 'Indoor and outdoor courts, open to members and guests.', small: 'Courts from 7 in the morning',
        vars: {bg: '#f1efe4', text: '#13261b', title: '#1d5c3a', muted: '#566357', rule: 'rgba(19, 38, 27, .14)', font: '"Archivo", system-ui, sans-serif', 'head-font': '"Archivo", system-ui, sans-serif', 'name-weight': '800', 'name-case': 'uppercase', 'name-stretch': '70%', 'name-tracking': '.01em', 'title-weight': '800', 'title-case': 'uppercase', 'title-tracking': '0'}},
      widget: {accent: '#1d5c3a', 'on-accent': '#ffffff', action: '#d6ea4c', 'on-action': '#13261b', bg: '#fbfaf4', soft: '#e8ecdb', text: '#13261b', muted: '#566357', line: '#d9dcc8', radius: '2px', 'radius-s': '2px', shadow: '0 10px 30px rgba(19, 38, 27, .12)'},
      list: [['Indoor court, daytime', 'NOK 890 an hour'], ['Indoor court, evening', 'NOK 1,090 an hour'], ['Ball machine', 'NOK 150']],
      note: 'Court green, a ball-yellow button and square corners.'
    },
    own: {
      site: {host: 'your-site.example', path: '/book', name: 'Your site', nav: ['About', 'Services', 'Contact'], title: 'This could be your page', text: 'Pick your colour, heading font, corners and card below, and the widget follows.', small: 'Nothing here is saved',
        vars: {bg: '#ffffff', text: '#222222', title: '#222222', muted: '#5f5f5f', rule: 'rgba(0, 0, 0, .1)', font: '"Nunito Sans", sans-serif', 'head-font': '"Nunito Sans", sans-serif', 'name-weight': '700', 'title-weight': '700', 'title-tracking': '-.02em'}},
      widget: {},
      list: [],
      note: 'Your colour, heading font, corners and card. The text on your colour turns dark or light by itself.'
    }
  };

  var stage = document.getElementById('stage');
  var viewport = document.getElementById('viewport');
  var brandWidget = document.getElementById('widget-brand');
  var codeLook = document.getElementById('code-look');
  var lede = document.getElementById('make-lede');
  var own = document.getElementById('own');
  var current = document.querySelector('.tabs [aria-checked="true"]').getAttribute('data-brand');
  var applied = [];

  // ---- The made-up site and the branded widget ----
  function onColour(hex) {
    var n = parseInt(hex.slice(1), 16);
    return (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 150 ? '#16181d' : '#ffffff';
  }

  function ownLook() {
    var accent = document.getElementById('own-accent').value;
    var radius = Number(document.getElementById('own-radius').value);
    var font = document.getElementById('own-font').value;
    var dark = own.querySelector('input[name="own-card"]:checked').value === 'dark';
    var vars = {accent: accent, 'on-accent': onColour(accent), radius: radius + 'px', 'radius-s': Math.round(radius / 2) + 'px'};
    if (font !== 'inherit') vars['heading-font'] = font;
    return {widget: vars, scheme: dark ? 'dark' : null, headFont: font === 'inherit' ? null : font};
  }

  function apply(id) {
    var brand = BRANDS[id];
    var look = id === 'own' ? ownLook() : {widget: brand.widget, scheme: brand.scheme || null};
    var siteVars = Object.assign({}, brand.site.vars);
    if (look.headFont) siteVars['head-font'] = look.headFont;
    Object.keys(siteVars).forEach(function(k) { stage.style.setProperty('--site-' + k, siteVars[k]); });
    ['name-case', 'name-stretch', 'name-tracking', 'title-case'].forEach(function(k) { if (!(k in siteVars)) stage.style.removeProperty('--site-' + k); });
    document.querySelectorAll('[data-site]').forEach(function(el) {
      var key = el.getAttribute('data-site');
      el.textContent = (key.indexOf('nav') === 0 ? brand.site.nav[Number(key.slice(3)) - 1] : brand.site[key]) || '';
    });
    viewport.querySelector('.site-art').innerHTML = brand.art || '';
    document.querySelectorAll('[data-site-list]').forEach(function(list) {
      list.innerHTML = brand.list.map(function(row) { return '<li><b>' + esc(row[0]) + '</b><span>' + esc(row[1]) + '</span></li>'; }).join('');
    });
    applied.forEach(function(k) { brandWidget.style.removeProperty('--mb-' + k); });
    applied = Object.keys(look.widget);
    applied.forEach(function(k) { brandWidget.style.setProperty('--mb-' + k, look.widget[k]); });
    if (look.scheme) brandWidget.setAttribute('scheme', look.scheme); else brandWidget.removeAttribute('scheme');
    stage.setAttribute('data-brand', id);
    requestAnimationFrame(relogo);
    own.hidden = id !== 'own';
    placeOwn();
    lede.textContent = brand.note;
    writeCode(look);
  }

  // The widget picks its logo (dark or light name) for the card's colour when it
  // draws; a card recoloured afterwards needs the pick made again.
  function relogo() {
    var root = brandWidget.shadowRoot;
    var img = root && root.querySelector('[data-logo] img');
    var card = root && root.querySelector('.mb-card');
    if (!img || !card || !img.src) return;
    var rgb = getComputedStyle(card).backgroundColor.match(/[\d.]+/g) || [];
    var dark = rgb.length >= 3 && rgb[3] !== '0' && (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) < 110;
    var src = img.src.replace(/makeplans-logo(-mono)?(-dark)?\.svg/, 'makeplans-logo$1' + (dark ? '-dark' : '') + '.svg');
    if (img.src !== src) img.src = src;
  }

  function esc(s) { return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function writeCode(look) {
    var attrs = [['account', 'youraccount'], ['service-id', '15']].concat(look.scheme ? [['scheme', look.scheme]] : []);
    var html = '<span class="p">&lt;</span><span class="k">makeplans-booking</span>' + attrs.map(function(a) { return '\n  ' + a[0] + '=<span class="v">"' + esc(a[1]) + '"</span>'; }).join('') + '<span class="p">&gt;&lt;/makeplans-booking&gt;</span>';
    var keys = Object.keys(look.widget);
    if (keys.length) {
      html += '\n\n<span class="p">&lt;style&gt;</span>\n  <span class="k">makeplans-booking</span> {\n' +
        keys.map(function(k) { return '    --mb-' + k + ': <span class="v">' + esc(look.widget[k]) + '</span>;'; }).join('\n') +
        '\n  }\n<span class="p">&lt;/style&gt;</span>';
    }
    codeLook.innerHTML = html;
  }

  document.querySelectorAll('.tabs button').forEach(function(tab, i, tabs) {
    tab.addEventListener('click', function() { select(tab); });
    tab.addEventListener('keydown', function(e) {
      var step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[e.key];
      if (!step) return;
      e.preventDefault();
      var next = tabs[(i + step + tabs.length) % tabs.length];
      next.focus();
      select(next);
    });
  });
  function select(tab) {
    document.querySelectorAll('.tabs button').forEach(function(t) {
      var on = t === tab;
      t.setAttribute('aria-checked', String(on));
      t.tabIndex = on ? 0 : -1;
    });
    current = tab.getAttribute('data-brand');
    apply(current);
    if (tab.scrollIntoView) tab.scrollIntoView({block: 'nearest', inline: 'nearest'});
  }
  document.querySelectorAll('.tabs button').forEach(function(t) { t.tabIndex = t.getAttribute('aria-checked') === 'true' ? 0 : -1; });
  own.addEventListener('input', function() { apply('own'); });
  own.addEventListener('change', function() { apply('own'); });
  own.addEventListener('submit', function(e) { e.preventDefault(); });


  function placeOwn() {
    if (own.hidden) return;
    var intro = viewport.querySelector('.site-intro');
    var title = intro.querySelector('h2');
    var v = viewport.getBoundingClientRect();
    var t = title.getBoundingClientRect();
    var i = intro.getBoundingClientRect();
    own.style.left = (i.left - v.left) + 'px';
    own.style.top = (t.bottom - v.top + 16) + 'px';
    own.style.width = Math.min(i.width, 420) + 'px';
    stage.style.setProperty('--own-h', (t.bottom - i.top + 16 + own.offsetHeight + 16) + 'px');
  }
  window.addEventListener('resize', placeOwn);
  if (document.fonts) document.fonts.ready.then(placeOwn);

  // ---- Copy buttons ----
  document.querySelectorAll('[data-copy]').forEach(function(button) {
    button.addEventListener('click', function() {
      var text = document.getElementById(button.getAttribute('data-copy')).textContent;
      var done = function() { button.textContent = 'Copied'; setTimeout(function() { button.textContent = 'Copy'; }, 1600); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function() {});
    });
  });

  apply(current);
})();
