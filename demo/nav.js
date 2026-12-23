// The list of demos beside each demo page, and the previous and next demo
// under it. Loaded where the list goes, so it is there before the page shows.
(function() {
  var groups = [
    ['Make it yours', [
      ['themes.html', 'Themes'],
      ['schemes.html', 'Colour schemes'],
      ['styling.html', 'Match your brand'],
      ['custom.html', 'Your own markup'],
      ['languages.html', 'Languages (i18n)']
    ]],
    ['Ways to use it', [
      ['inline.html', 'A booking form in the page'],
      ['services.html', 'Choose a service first'],
      ['events.html', 'Sign up for an event'],
      ['calendar.html', 'A calendar of events'],
      ['popup.html', 'A "Book" button, and the next free times'],
      ['resources.html', 'Several rooms or people'],
      ['cases.html', 'What the widget handles for you']
    ]]
  ];
  var here = location.pathname.split('/').pop() || 'index.html';
  var all = [];
  var current;
  var lists = groups.map(function(group) {
    return '<p class="demo-nav-group">' + group[0] + '</p><ul>' + group[1].map(function(demo) {
      all.push(demo);
      if (demo[0] === here) current = demo;
      return '<li><a href="' + demo[0] + '"' + (demo[0] === here ? ' aria-current="page"' : '') + '>' + demo[1] + '</a></li>';
    }).join('') + '</ul>';
  }).join('');

  var nav = document.createElement('nav');
  nav.className = 'demo-nav';
  nav.setAttribute('aria-label', 'Demos');
  nav.innerHTML = '<details><summary><span>All demos</span>' + (current ? '<b>' + current[1] + '</b>' : '') + '</summary>'
    + '<div class="demo-nav-list"><a class="demo-nav-all" href="index.html">All demos</a>' + lists + '</div></details>';
  document.currentScript.after(nav);

  // Open beside the page, folded above it on a narrow screen
  var details = nav.querySelector('details');
  var wide = matchMedia('(min-width: 60rem)');
  var fit = function() { details.open = wide.matches; };
  fit();
  wide.addEventListener('change', fit);

  var at = all.indexOf(current);
  if (at < 0) return;
  document.addEventListener('DOMContentLoaded', function() {
    var link = function(demo, rel, label) {
      return demo ? '<a class="' + rel + '" rel="' + rel + '" href="' + demo[0] + '"><small>' + label + '</small>' + demo[1] + '</a>' : '';
    };
    var pager = document.createElement('nav');
    pager.className = 'demo-pager';
    pager.setAttribute('aria-label', 'Previous and next demo');
    pager.innerHTML = link(all[at - 1], 'prev', 'Previous') + link(all[at + 1], 'next', 'Next');
    document.querySelector('.demo-main').append(pager);
  });
})();
