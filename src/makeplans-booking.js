// <makeplans-booking mode="inline | panel | popup">: book a time in three
// steps (time, details, done) with the Makeplans public API, through the
// client, the package @makeplans/client.
//
// The element works in two ways:
//
// 1. With the page's own markup inside it (full customisation). Every step
//    is then in the page; this only shows the right one and fills in the days
//    and times by cloning the <template data-part> elements. The page styles
//    it. A part the page leaves out is skipped.
// 2. Empty. The widget then draws itself in a shadow root, in the page's
//    language (texts.json), and two attributes choose how:
//    template: the markup and layout, one of src/templates/. So far only
//      "steps" (default).
//    theme: the colours and styling, one of the blocks in themes.css: light
//      (default), dark, auto, warm or mono. Any theme goes with any template.
//    Also accent="#0a7" (the main colour) and fields="name email
//    phonenumber* notes" (which fields to ask for; * = required, and name
//    and email always are). The card ends with the Makeplans logo, linked
//    to makeplans.com; logo="false" leaves it out and logo="mono"
//    shows it in one colour. The logo is a file beside the script, not
//    part of it.
//
// Attributes: account (the account's name, as in name.makeplans.com, or the
// full address of its booking site), service-id (the service to book;
// without it the visitor first chooses among the account's services, or
// those of category-id),
// resource-id (only this resource of the service: one sauna of five, one
// hairdresser; without it any free resource),
// days-ahead (how far ahead times are offered, default 14), hours ("7-21":
// only offer times within these hours of the day, in the time zone shown),
// timezone (the zone the page starts in, such as "Europe/Oslo"; default the
// visitor's own) and locale (the customer's language for emails from
// Makeplans, default the page's when the API has it).
//
// Times are shown in one time zone for the whole page: the visitor's own
// until they choose another in a <select data-zone-select>, which the widget
// fills with the zones the browser knows.
//
// Form fields: name, email and phonenumber are the customer, notes go on the
// booking, and a field with any other name is sent in custom_data.
//
// mode: inline sits in the page, panel opens in place (under a bar, say; own
// markup only), popup is a <dialog>. Any link with data-booking-open opens a
// widget instead of following its href: the mode it names, else the inline
// one, else the popup. data-booking-time (a slot timestamp) opens it with
// that time chosen. On a page with several services or resources the link
// says which with data-booking-service-id and data-booking-resource-id; a
// widget without a resource-id of its own then shows that resource, and one
// without a service-id that service.
//
// Without a service-id there is a step before the time: [data-step="service"]
// lists the services that are booked as appointments (not events, gift cards
// and the like, which have no times), in the account's order, each with its
// length and price, and its description to open where it has one (not with
// descriptions="false"). Choosing one shows its times. With only one service the step is skipped.
//
// An account with categories gets a step before that one, where the markup
// has it: [data-step="category"] lists the categories, and choosing one
// lists its services. Not with category-id (which names the category), with
// categories="false" (every service in one list), or when there is only one
// category. A category with categories of its own lists those when chosen,
// and so on down to one with services: the widget asks for them with
// GET /categories?parent_id=…. A service that is in no category is not
// offered when the categories are.
//
// After the customer has confirmed, a booking can still need payment
// (the done step then links to Makeplans' payment page) or the account's
// approval, depending on the account and service.
//
// A booking is made unverified, and the customer confirms it with a code
// that Makeplans sends by email or SMS and the customer types into the done
// step. An account can instead send a link by email; the API doesn't say
// when it does, so such an account's widget is told with
// verification="link", and the done step then follows the booking until the
// link has been clicked. An element marked data-via="email" or "sms" shows
// for that way of sending.
//
// Fires makeplans-booking:open, :category and :service (one was chosen, with
// detail.categoryId and detail.serviceId), :time and :booked (bubbling), and
// makeplans-booking:confirmed on the document once the booking is confirmed
// (not while it awaits payment or approval), with detail.serviceId and
// detail.resourceId, and makeplans-booking:zone on the document when the
// time zone shown changes, with detail.timeZone. Before its first request it fires
// makeplans-booking:client on the document; a listener can set
// event.detail.client to use its own client (a proxy, test data) for
// event.detail.cfg.

function bookingConfig(el) {
  return {
    api: el.getAttribute('account'),
    service: parseInt(el.getAttribute('service-id'), 10) || null,
    category: parseInt(el.getAttribute('category-id'), 10) || null,
    resource: parseInt(el.getAttribute('resource-id'), 10) || null,
    daysAhead: parseInt(el.getAttribute('days-ahead'), 10) || 14,
    hours: (el.getAttribute('hours') || '').split('-').map(Number),
    locale: el.getAttribute('locale') || Makeplans.locale(bookingLocale),
    verification: el.getAttribute('verification') || 'code'
  };
}

// Dates and times are written in the page's language. Intl and the API know Norwegian as nb.
var bookingLocale = (document.documentElement.lang === 'no' ? 'nb' : document.documentElement.lang) || undefined;

// The time zone every widget on the page shows its times in, by IANA name:
// the visitor's own until the page (timezone="…") or the visitor says otherwise
var bookingHome = Intl.DateTimeFormat().resolvedOptions().timeZone;
var bookingZone = bookingHome;
// The zone a timezone attribute asked for, listed first among the choices
var bookingStartZone = null;

// A formatter for `options` in `zone`, made once: there can be thousands of times
var bookingFormats = {};
function bookingIntl(locale, options, zone) {
  var key = [locale, zone, JSON.stringify(options)].join(' ');
  return bookingFormats[key] || (bookingFormats[key] = new Intl.DateTimeFormat(locale, Object.assign({timeZone: zone}, options)));
}
function bookingFormat(date, options) {
  return bookingIntl(bookingLocale, options, bookingZone).format(date);
}
function bookingTime(date) {
  return bookingFormat(date, {hour: 'numeric', minute: '2-digit'});
}
// A day by its key ('YYYY-MM-DD'), which is the same day in every zone
function bookingDay(day, options) {
  return bookingIntl(bookingLocale, options, 'UTC').format(new Date(day + 'T12:00:00Z'));
}
// The day key that is `days` after the day `day`
function bookingDayAfter(day, days) {
  var date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
// The day ('YYYY-MM-DD') and hour (0-23) of a date in the zone shown
function bookingParts(date) {
  var parts = {};
  bookingIntl('en-u-nu-latn', {year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hourCycle: 'h23'}, bookingZone)
    .formatToParts(date).forEach(function(part) { parts[part.type] = part.value; });
  return {day: parts.year + '-' + parts.month + '-' + parts.day, hour: parts.hour % 24};
}

// A time zone's name as the browser knows it, or null when it doesn't
function bookingZoneName(name) {
  if (!name) return null;
  try {
    return new Intl.DateTimeFormat('en', {timeZone: name}).resolvedOptions().timeZone;
  } catch (e) {
    return null;
  }
}

// Shows every widget's times in another zone. The times are the same ones,
// so a time already chosen stays chosen.
function bookingSetZone(name) {
  name = bookingZoneName(name);
  if (!name || name === bookingZone) return;
  bookingZone = name;
  Object.keys(bookingStores).forEach(function(key) {
    bookingStores[key].zoned();
    bookingStores[key].set({});
  });
  document.dispatchEvent(new CustomEvent('makeplans-booking:zone', {detail: {timeZone: name}}));
}

// timezone="Europe/Oslo": the zone the page starts in, from the first
// element that names one
function bookingStart(el) {
  var name = bookingZoneName(el.getAttribute('timezone'));
  if (!name || bookingStartZone) return;
  bookingStartZone = name;
  bookingSetZone(name);
}

// The zones to choose from as [{name, label}], "(GMT+1) Europe/Oslo", from
// west to east; null in a browser that can't list them. Worked out once.
var bookingZoneList;
function bookingZones() {
  if (bookingZoneList !== undefined) return bookingZoneList;
  if (!Intl.supportedValuesOf) return (bookingZoneList = null);
  bookingZoneList = Intl.supportedValuesOf('timeZone').map(bookingZoneOption).sort(function(a, b) {
    return a.offset - b.offset || (a.name < b.name ? -1 : 1);
  });
  return bookingZoneList;
}
function bookingZoneOption(name) {
  var offset = 'GMT';
  try {
    offset = new Intl.DateTimeFormat('en', {timeZone: name, timeZoneName: 'shortOffset'}).formatToParts(new Date())
      .filter(function(p) { return p.type === 'timeZoneName'; })[0].value;
  } catch (e) {}
  var at = /([+-])(\d+)(?::(\d+))?/.exec(offset);
  return {
    name: name,
    label: '(' + offset + ') ' + name.replace(/_/g, ' '),
    offset: at ? (at[1] === '-' ? -1 : 1) * (at[2] * 60 + +(at[3] || 0)) : 0
  };
}

// What the widgets on a page share. The free times of a service are fetched
// once (bookingTimes), there is one client per account (bookingClients), and
// one store per account, service and resource: <makeplans-booking> and
// <makeplans-times> elements for the same thing show the same times, and a
// time chosen or a field filled in one shows in the others.
var bookingTimes = {};
var bookingClients = {};
var bookingStores = {};
// What the visitor has typed, by field name: kept for every widget on the
// page, so a second booking doesn't ask again
var bookingFields = {};
// For ids that stay unique with several widgets in one page
var bookingIds = 0;

// A checkbox or radio button: its value is fixed, and checked says whether it counts
function bookingChoice(field) {
  return field.type === 'checkbox' || field.type === 'radio';
}

function bookingClient(cfg) {
  if (!bookingClients[cfg.api]) {
    var ask = new CustomEvent('makeplans-booking:client', {detail: {cfg: cfg, client: null}});
    document.dispatchEvent(ask);
    bookingClients[cfg.api] = ask.detail.client || new Makeplans(cfg.api);
  }
  return bookingClients[cfg.api];
}

// The services a widget without a service-id offers: those booked as
// appointments, as only they have times. Fetched once for an account (and
// category) and shared by its widgets.
var bookingServiceLists = {};
function bookingServices(cfg) {
  var key = cfg.api + ' ' + (cfg.category || '');
  if (!bookingServiceLists[key]) {
    var client = bookingClient(cfg);
    bookingServiceLists[key] = (cfg.category ? client.categoryServices(cfg.category) : client.services()).then(function(services) {
      return services.filter(function(service) { return !service.booking_type || service.booking_type === 'appointment'; });
    });
    bookingServiceLists[key].catch(function() { delete bookingServiceLists[key]; });
  }
  return bookingServiceLists[key];
}

// The account (its currency, for the prices of the services), fetched once.
// Resolves with null when it can't be fetched: the services are then listed
// without prices.
var bookingAccounts = {};
function bookingAccount(cfg) {
  if (!bookingAccounts[cfg.api]) {
    bookingAccounts[cfg.api] = bookingClient(cfg).get('/client').catch(function() {
      delete bookingAccounts[cfg.api];
      return null;
    });
  }
  return bookingAccounts[cfg.api];
}

// A price in `currency` as the page's language writes it, without decimals
// when it has none. Empty without a price or a currency.
function bookingPrice(price, currency) {
  price = Number(price);
  if (!(price > 0) || !currency) return '';
  var options = {style: 'currency', currency: currency};
  if (price % 1 === 0) options.minimumFractionDigits = options.maximumFractionDigits = 0;
  try { return new Intl.NumberFormat(bookingLocale, options).format(price); } catch (error) { return ''; }
}

// A description as the account wrote it in Makeplans: a line or a whole page,
// plain text or HTML. Built anew from the tags below with nothing but a
// link's address and a picture's source kept, so no script, style or
// handler of the description's gets into the page. A tag not listed is left
// out and its text kept; the ones in bookingDropped go with what is in them.
var bookingTags = /^(P|BR|HR|B|STRONG|I|EM|U|S|SMALL|SUB|SUP|UL|OL|LI|BLOCKQUOTE|PRE|CODE|A|IMG|TABLE|THEAD|TBODY|TR|TH|TD|H[1-6])$/;
var bookingDropped = /^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT|IFRAME|OBJECT|EMBED|SVG|MATH|FORM|BUTTON|INPUT|SELECT|TEXTAREA|AUDIO|VIDEO|HEAD|TITLE)$/;
var bookingRiches = new WeakMap();
function bookingCopy(from, to) {
  from.childNodes.forEach(function(node) {
    if (node.nodeType === 3) return to.appendChild(document.createTextNode(node.data));
    if (node.nodeType !== 1 || bookingDropped.test(node.nodeName)) return;
    var name = node.nodeName;
    var address = name === 'A' ? node.getAttribute('href') || '' : name === 'IMG' ? node.getAttribute('src') || '' : '';
    if (!bookingTags.test(name) || (name === 'A' && !/^(https?:|mailto:|tel:)/i.test(address.trim())) || (name === 'IMG' && !/^https?:/i.test(address.trim()))) return bookingCopy(node, to);
    // Every heading is one below the step's own
    var copy = document.createElement(/^H\d$/.test(name) ? 'h4' : name.toLowerCase());
    if (name === 'A') {
      copy.href = address.trim();
      copy.target = '_blank';
      copy.rel = 'noopener noreferrer';
    }
    if (name === 'IMG') {
      copy.src = address.trim();
      copy.alt = node.getAttribute('alt') || '';
      copy.loading = 'lazy';
    }
    bookingCopy(node, copy);
    to.appendChild(copy);
  });
}
// Resolves to a fragment to put in the page, empty when there is nothing to show
function bookingRich(service) {
  var made = bookingRiches.get(service);
  if (!made) {
    var html = String(service.description || '');
    // Plain text keeps its paragraphs and line breaks
    if (!/<[a-z!\/]/i.test(html)) {
      html = html.trim().split(/\n\s*\n/).map(function(text) {
        return '<p>' + text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/\n/g, '<br>') + '</p>';
      }).join('');
    }
    made = document.createDocumentFragment();
    bookingCopy(new DOMParser().parseFromString(html, 'text/html').body, made);
    if (!made.textContent.trim() && !made.querySelector('img')) made = document.createDocumentFragment();
    bookingRiches.set(service, made);
  }
  return made.cloneNode(true);
}

// The account's top-level categories, or those inside the category
// `parent`, for a widget that starts with categories. Only what the answer
// has on that level counts, should a server ignore parent_id and answer
// with the top level again.
var bookingCategoryLists = {};
function bookingCategories(cfg, parent) {
  var key = cfg.api + ' ' + (parent || '');
  if (!bookingCategoryLists[key]) {
    bookingCategoryLists[key] = bookingClient(cfg).get('/categories', parent ? {parent_id: parent} : undefined).then(function(categories) {
      return categories.filter(function(category) { return (category.parent_id || null) === (parent || null); });
    });
    bookingCategoryLists[key].catch(function() { delete bookingCategoryLists[key]; });
  }
  return bookingCategoryLists[key];
}

// One store for each service and resource. A widget whose visitor has yet to
// choose a service has the store of no service, which never has times.
function bookingStoreFor(cfg) {
  var key = [cfg.api, cfg.service, cfg.resource || ''].join(' ');
  if (!bookingStores[key]) bookingStores[key] = {
    cfg: cfg,
    all: null, // every time that can be booked, whatever the hour
    slots: null,
    slot: null,
    fields: bookingFields,
    booked: false,
    booking: null, // as the API returned it, once made
    title: '', // of the resource, when the store is for one
    views: [],
    request: null,

    // Resolves with the free times in the booking window, soonest first, in the
    // zone shown: {start, end, day: 'YYYY-MM-DD', hour, raw: API slot}
    load: function(cfg) {
      var store = this;
      var times = cfg.api + ' ' + cfg.service;
      if (!this.request) {
        if (!bookingTimes[times]) {
          // The API reads from and to as days in the account's zone, and the
          // days offered are those of the zone shown. Either can be a day or
          // two from the day it is here, so two days more are asked for at
          // each end: a from before the account's today counts as its today,
          // and zoned() leaves out what is after the last day offered.
          var from = new Date();
          var to = new Date();
          from.setDate(from.getDate() - 2);
          to.setDate(to.getDate() + cfg.daysAhead + 2);
          bookingTimes[times] = bookingClient(cfg).slots(cfg.service, {from: from, to: to});
        }
        this.request = bookingTimes[times].then(function(items) {
          store.hours = cfg.hours;
          store.days = cfg.daysAhead;
          store.all = items.map(function(raw) {
            return {start: raw.start, end: raw.end, raw: raw};
          }).filter(function(slot) {
            return slot.raw.free > 0 && (!cfg.resource || (slot.raw.available_resources || []).indexOf(cfg.resource) >= 0);
          }).sort(function(a, b) { return a.start - b.start; });
          store.zoned();
          return store.slots;
        });
        this.request.catch(function() {
          store.request = null;
          delete bookingTimes[times];
        });
        // The resource's name, for [data-resource]
        if (cfg.resource) bookingClient(cfg).resource(cfg.resource).then(function(resource) {
          store.set({title: resource.title || ''});
        }, function() {});
      }
      return this.request;
    },

    // Works out `slots` from `all` for the zone shown: the day and hour of
    // each time, and which of them the hours attribute lets through (the
    // account's office hours can be the middle of the night where the
    // visitor is). Again whenever the zone changes.
    zoned: function() {
      var hours = this.hours || [];
      if (!this.all) return;
      // Today and days-ahead days after it, as the days are in the zone shown
      var last = bookingDayAfter(bookingParts(new Date()).day, this.days);
      this.slots = this.all.filter(function(slot) {
        Object.assign(slot, bookingParts(slot.start));
        return slot.day <= last && (hours.length < 2 || (slot.hour >= hours[0] && slot.hour < hours[1]));
      });
      if (this.slot && this.slots.indexOf(this.slot) < 0) this.slot = null;
    },

    // Reads the booking every few seconds until the visitor has clicked the
    // link in the email, or the booking has expired. Not with a code: the
    // widget itself sends that, and gets the new state back.
    watch: function(cfg) {
      var store = this;
      var booking = this.booking;
      clearTimeout(this.timer);
      if (cfg.verification !== 'link') return;
      if (!booking || booking.state !== 'awaiting_verification' || new Date(booking.expires_at) < new Date()) return;
      this.timer = setTimeout(function() {
        if (document.hidden) return store.watch(cfg);
        bookingClient(cfg).booking(booking.id, booking.token).then(function(fresh) {
          store.set({booking: Object.assign({}, booking, fresh)});
        }, function() {}).then(function() { store.watch(cfg); });
      }, 4000);
    },

    // Back to choosing a time, once a booking is through: for the next one.
    // Not while it waits for the code or for payment, which would be lost.
    restart: function() {
      if (!this.booking || ['confirmed', 'awaiting_confirmation'].indexOf(this.booking.state) < 0) return;
      this.confirmed = false;
      this.set({booked: false, booking: null, slot: null});
    },

    set: function(patch) {
      Object.assign(this, patch);
      if (this.booking && this.booking.state === 'confirmed' && !this.confirmed) {
        this.confirmed = true;
        document.dispatchEvent(new CustomEvent('makeplans-booking:confirmed', {detail: {serviceId: cfg.service, resourceId: cfg.resource}}));
      }
      this.views.forEach(function(view) { view.render(); });
    }
  };
  return bookingStores[key];
}

// A time that has just been booked is no longer offered: not by the store it
// was booked in, and not by the others of the service that showed it for the
// same resource
function bookingTaken(store, slot, resource) {
  var raw = slot.raw;
  if (resource) raw.available_resources = (raw.available_resources || []).filter(function(id) { return id !== resource; });
  Object.keys(bookingStores).forEach(function(key) {
    var other = bookingStores[key];
    if (!other.slots || other.cfg.api !== store.cfg.api || other.cfg.service !== store.cfg.service) return;
    var gone = function(s) {
      if (s.raw !== raw) return false;
      if (other === store) return true;
      return other.cfg.resource ? other.cfg.resource === resource : !raw.available_resources.length;
    };
    if (!other.slots.some(gone)) return;
    other.set({all: other.all.filter(function(s) { return !gone(s); }), slots: other.slots.filter(function(s) { return !gone(s); }), slot: other.slot && gone(other.slot) ? null : other.slot});
  });
}

// The widget's own markup and styles in a shadow root, for an element the
// page left empty. bookingTheme ({themes, templates: {name: {html, css}},
// times, texts}) is added by the build. A template's outermost element is .mb-card,
// and its optional form fields are marked data-field. Its pieces carry the
// part names a page can style with ::part(): card, steps, heading, day,
// slot, category, service, button, field, status, resource and logo; the
// chosen day, time, category and service are also part "selected".
// The ready-made widget's texts in the page's language, English where one is missing
function bookingTexts() {
  var lang = (bookingLocale || navigator.language || 'en').toLowerCase().split('-')[0];
  return Object.assign({}, bookingTheme.texts.en, bookingTheme.texts[lang === 'no' || lang === 'nn' ? 'nb' : lang]);
}

// accent="#rrggbb" as the theme's main colour. Text on it is white or near
// black, whichever is easier to read.
function bookingAccent(el) {
  var accent = /^#([0-9a-f]{6})$/i.exec(el.getAttribute('accent') || '');
  if (!accent) return;
  var n = parseInt(accent[1], 16);
  var light = (0.299 * (n >> 16) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) > 150;
  el.style.setProperty('--mb-accent', accent[0]);
  el.style.setProperty('--mb-on-accent', light ? '#16181d' : '#fff');
}

// The Makeplans logo at the foot of the card, unless logo="false". It is a
// file beside the script (dist/makeplans-logo.svg), not part of it; on a dark
// card the one with a white name (-dark). logo="mono" is the logo in one
// colour and logo="color" with its red icon: the default, but for
// theme="mono". Where the script's address isn't known (a
// bundler) or the file can't be loaded, the name is written as text.
var bookingScript = document.currentScript && document.currentScript.src;
function bookingLogo(el, root) {
  var logo = root.querySelector('[data-logo]');
  if (!logo) return;
  if (el.getAttribute('logo') === 'false') return logo.remove();
  var img = logo.querySelector('img');
  var written = function() {
    img.remove();
    logo.querySelector('[data-logo-name]').hidden = false;
  };
  if (!bookingScript) return written();
  var mono = (el.getAttribute('logo') || el.getAttribute('theme')) === 'mono';
  var pick = function() {
    var rgb = getComputedStyle(root.querySelector('.mb-card')).backgroundColor.match(/[\d.]+/g) || [];
    var dark = rgb.length >= 3 && rgb[3] !== '0' && (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) < 110;
    var src = new URL('makeplans-logo' + (mono ? '-mono' : '') + (dark ? '-dark' : '') + '.svg', bookingScript).href;
    if (img.src !== src) img.src = src;
  };
  img.addEventListener('error', written);
  pick();
  // theme="auto" turns with the system
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pick);
}

// The styles of a shadow root as a stylesheet made in code: read once for all
// the widgets on a page, and let through by a Content Security Policy that
// stops <style> elements. Browsers without it get the <style>.
var bookingSheets = {};
function bookingStyles(root, css) {
  if (!('adoptedStyleSheets' in root)) return root.insertAdjacentHTML('afterbegin', '<style>' + css + '</style>');
  if (!bookingSheets[css]) (bookingSheets[css] = new CSSStyleSheet()).replaceSync(css);
  root.adoptedStyleSheets = [bookingSheets[css]];
}

function bookingThemed(el) {
  var texts = bookingTexts();
  var escape = function(text) {
    return text.replace(/[&<>"]/g, function(c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; });
  };
  var template = bookingTheme.templates[el.getAttribute('template')] || bookingTheme.templates.steps;
  var html = template.html.replace(/\{(\w+)\}/g, function(all, key) { return key in texts ? escape(texts[key]) : all; });
  var root = el.attachShadow({mode: 'open'});
  root.innerHTML = html;
  bookingStyles(root, bookingTheme.themes + template.css);

  var asked = {name: true, email: true};
  (el.getAttribute('fields') || 'name email phonenumber notes').split(/[\s,]+/).forEach(function(name) {
    asked[name.replace('*', '')] = asked[name.replace('*', '')] || name.slice(-1) === '*';
  });
  root.querySelectorAll('[data-field]').forEach(function(label) {
    var required = asked[label.getAttribute('data-field')];
    if (required === undefined) return label.remove();
    label.querySelector('[name]').required = required;
    if (!required) label.querySelector('span').insertAdjacentHTML('beforeend', ' <em>(' + escape(texts.optional) + ')</em>');
  });

  if (el.getAttribute('mode') === 'popup') {
    var dialog = document.createElement('dialog');
    dialog.className = 'mb-host';
    dialog.setAttribute('aria-label', texts.title);
    dialog.appendChild(root.querySelector('.mb-card'));
    dialog.firstChild.insertAdjacentHTML('beforeend', '<button type="button" class="mb-close" data-close aria-label="' + escape(texts.close) +
      '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>');
    root.appendChild(dialog);
    // The page behind the popup stays put
    dialog.addEventListener('close', function() { document.documentElement.style.overflow = ''; });
  }

  bookingAccent(el);
  bookingLogo(el, root);
  return root;
}

class MakeplansBooking extends HTMLElement {
  // A change to one of these, once the widget has started, shows the times of
  // what it now names
  static observedAttributes = ['account', 'service-id', 'category-id', 'categories', 'resource-id', 'timezone'];

  connectedCallback() {
    if (!this.isConnected) return;
    // Put back in the page after being taken out of it
    if (this.cfg) {
      this.join(this.cfg);
      return this.render();
    }
    // Met by the parser before what is inside it (a script in <head> without
    // defer): wait for the rest of the page
    if (document.readyState === 'loading') return document.addEventListener('DOMContentLoaded', this.connectedCallback.bind(this), {once: true});
    var self = this;
    this.root = this;
    if (!this.querySelector('[data-step]')) {
      if (typeof bookingTheme === 'undefined') return console.error('<makeplans-booking> has no markup, and this build of the widget has no theme.');
      this.root = bookingThemed(this);
    }
    this.mode = this.getAttribute('mode') || 'inline';
    this.host = this.root.querySelector('.mb-host');
    this.message = '';
    bookingStart(this);
    this.offer(bookingConfig(this));
    this.join(bookingConfig(this));

    this.root.addEventListener('click', function(event) {
      var button = event.target.closest('button');
      if (event.target === self.host && self.mode === 'popup') return self.close();
      if (!button || !self.root.contains(button)) return;
      self.message = '';
      if (button.hasAttribute('data-day')) { self.day = button.getAttribute('data-key'); self.store.set({slot: null}); }
      else if (button.hasAttribute('data-slot')) self.choose(button.getAttribute('data-key'));
      else if (button.hasAttribute('data-page')) self.turn(+button.getAttribute('data-page'));
      else if (button.hasAttribute('data-continue')) self.go('details');
      else if (button.hasAttribute('data-back')) self.go('time');
      else if (button.hasAttribute('data-service') || button.hasAttribute('data-choose')) self.pick(button.getAttribute('data-key'));
      else if (button.hasAttribute('data-category')) self.narrow(button.getAttribute('data-key'));
      else if (button.hasAttribute('data-change-category')) self.go('category');
      else if (button.hasAttribute('data-category-up')) self.up();
      // The only service of a category was not chosen from a list: back to the categories
      else if (button.hasAttribute('data-change-service')) self.go(self.single ? 'category' : 'service');
      else if (button.hasAttribute('data-retry') || button.hasAttribute('data-services-retry')) self.load();
      else if (button.hasAttribute('data-close')) self.close();
      else if (button.hasAttribute('data-verify')) self.verify();
      else if (button.hasAttribute('data-again')) { self.store.restart(); self.go('time'); }
    });

    // Arrow keys move through the days and the times, as in a radio group
    this.root.addEventListener('keydown', function(event) {
      if (event.key === 'Escape' && self.mode === 'panel') return self.close();
      if (event.key === 'Enter' && event.target.hasAttribute('data-code')) return self.verify();
      var step = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[event.key];
      if (!step || event.target.getAttribute('role') !== 'radio') return;
      var radios = Array.from(event.target.closest('[data-days], [data-slots]').querySelectorAll('[role=radio]'));
      var next = radios[radios.indexOf(event.target) + (document.dir === 'rtl' ? -step : step)];
      if (next) { event.preventDefault(); next.focus(); next.click(); }
    });

    this.root.addEventListener('change', function(event) {
      if (event.target.hasAttribute('data-zone-select')) bookingSetZone(event.target.value);
    });

    this.root.addEventListener('input', function(event) {
      if (event.target.hasAttribute('data-code')) {
        self.part('code-error').hidden = true;
        event.target.removeAttribute('aria-invalid');
      }
      if (!event.target.name) return;
      self.store.fields[event.target.name] = bookingChoice(event.target) && !event.target.checked ? '' : event.target.value;
      self.invalid(event.target, false);
      self.store.views.forEach(function(view) { if (view !== self) view.render(); });
    });

    this.root.querySelector('form').addEventListener('submit', function(event) {
      event.preventDefault();
      self.submit();
    });

    if (this.mode === 'inline') {
      new IntersectionObserver(function(entries, observer) {
        if (!entries[0].isIntersecting) return;
        observer.disconnect();
        self.load();
      }, {rootMargin: '400px'}).observe(this);
    }
    // What the page's markup starts with: a hidden field, a chosen option, a
    // value filled in. Something the visitor has already typed goes before it.
    this.root.querySelectorAll('form [name]').forEach(function(field) {
      if (field.name in self.store.fields || (bookingChoice(field) && !field.checked)) return;
      if (field.value) self.store.fields[field.name] = field.value;
    });
    this.render();
  }

  // Taken out of the page: no longer drawn when the store changes
  disconnectedCallback() {
    if (!this.store) return;
    this.leave();
    if (!this.store.views.length) clearTimeout(this.store.timer);
    // An open popup had stopped the page from scrolling
    if (this.mode === 'popup' && this.root !== this) document.documentElement.style.overflow = '';
  }

  attributeChangedCallback(name, old, value) {
    if (!this.cfg || old === value) return;
    if (name === 'timezone') {
      if (bookingZoneName(value)) bookingStartZone = bookingZoneName(value);
      return bookingSetZone(value);
    }
    var cfg = bookingConfig(this);
    var loaded = this.state !== 'idle' || this.listState !== 'idle';
    // Another resource of the service the visitor chose is still that service
    if (name === 'resource-id' && this.choosing && !cfg.service) {
      cfg.service = this.cfg.service;
      cfg.category = this.cfg.category;
    }
    else this.offer(cfg);
    if (!this.isConnected) { this.cfg = cfg; return; }
    this.join(cfg);
    this.render();
    if (loaded) this.load();
  }

  // Whether the visitor chooses the service: when the element names none.
  // Starts the list of services afresh, as for another account or category.
  offer(cfg) {
    this.choosing = !cfg.service;
    this.services = null;
    this.currency = null; // the account's, for the prices in the list
    this.listState = 'idle'; // idle, loading, ready, error
    this.listing = null;
    this.single = false; // there is one service: nothing to choose
    // The categories first, where the element doesn't name one and the markup has the step
    this.sorting = this.choosing && !cfg.category && this.getAttribute('categories') !== 'false' && !!this.root.querySelector('[data-step="category"]');
    this.categories = null; // the top level, once fetched
    this.sorted = false; // the account has categories to choose from
    this.sorter = null;
    this.levels = []; // the lists of categories from the top down to the one shown
    this.trail = []; // the categories chosen on the way down to it
    this.leaf = null; // the category whose services are listed
    this.asked = null;
    if (this.choosing && !this.root.querySelector('[data-step="service"]')) console.error('<makeplans-booking> has no service-id, and its markup has no [data-step="service"] to choose one in.');
  }

  // Shows the store for `cfg`, from the first step when it is another store
  // than before
  join(cfg) {
    var store = bookingStoreFor(cfg);
    this.leave();
    if (store !== this.store) {
      this.step = 'time';
      this.first = 0; // index of the first day shown in the strip
      this.state = 'idle'; // idle, loading, ready, error
      this.day = null;
      this.tallest = 0;
    }
    this.cfg = cfg;
    this.store = store;
    store.views.push(this);
    store.watch(cfg);
  }

  leave() {
    var at = this.store ? this.store.views.indexOf(this) : -1;
    if (at >= 0) this.store.views.splice(at, 1);
  }

  // A part the page's markup leaves out is a stand-in that is never shown
  part(name) {
    return this.root.querySelector('[data-' + name + ']') || document.createElement('span');
  }

  // The element with keyboard focus, also inside the shadow root
  active() {
    return this.root.getRootNode().activeElement;
  }

  // The services to choose from, for a widget without a service-id. The
  // only service of an account is chosen at once.
  list() {
    var self = this;
    var cfg = this.cfg;
    if (this.listing) return this.listing;
    this.listState = 'loading';
    this.render();
    this.listing = Promise.all([bookingServices(cfg), bookingAccount(cfg)]).then(function(answers) {
      var services = answers[0];
      if (self.cfg.api !== cfg.api || self.cfg.category !== cfg.category) return;
      self.services = services;
      self.currency = answers[1] && answers[1].currency;
      self.listState = 'ready';
      self.single = services.length === 1;
      if (self.single && !self.cfg.service) self.join(Object.assign({}, self.cfg, {service: services[0].id}));
      self.render();
    }, function() {
      if (self.cfg.api !== cfg.api || self.cfg.category !== cfg.category) return;
      self.listing = null;
      self.listState = 'error';
      self.render();
    });
    return this.listing;
  }

  // The account's categories, for a widget that starts with them. With one
  // or none, or when they can't be fetched, it starts with the services.
  sort() {
    var self = this;
    if (this.sorter) return this.sorter;
    var mine = this.sorter = bookingCategories(this.cfg).then(function(categories) { return categories; }, function() { return []; }).then(function(categories) {
      if (self.sorter !== mine) return;
      self.categories = categories;
      self.levels = [categories];
      self.sorted = categories.length > 1;
      self.render();
    });
    this.render();
    return mine;
  }

  // The category the visitor chose: on to the categories inside it, or,
  // when it has none, to its services
  narrow(category) {
    var self = this;
    var item = (this.levels[this.levels.length - 1] || []).find(function(c) { return c.id === parseInt(category, 10); });
    if (!item) return Promise.resolve();
    this.dispatchEvent(new CustomEvent('makeplans-booking:category', {bubbles: true, detail: {categoryId: item.id}}));
    var asked = this.asked = bookingCategories(this.cfg, item.id).then(function(inside) { return inside; }, function() { return []; }).then(function(inside) {
      if (self.asked !== asked) return;
      self.services = null;
      self.listState = 'idle';
      self.listing = null;
      self.single = false;
      self.leaf = inside.length ? null : item;
      if (inside.length) {
        self.trail.push(item);
        self.levels.push(inside);
      }
      self.join(Object.assign({}, self.cfg, {category: inside.length ? null : item.id, service: null}));
      self.step = inside.length ? 'category' : 'service';
      var loading = self.load();
      self.render();
      self.focusStep();
      return loading;
    });
    return asked;
  }

  // Back to the categories one level up
  up() {
    this.trail.pop();
    if (this.levels.length > 1) this.levels.pop();
    this.go('category');
  }

  // The service the visitor chose in the list, or a link named: on to its times
  pick(service) {
    service = parseInt(service, 10);
    if (service !== this.cfg.service) this.join(Object.assign({}, this.cfg, {service: service}));
    this.store.restart();
    this.step = 'time';
    this.dispatchEvent(new CustomEvent('makeplans-booking:service', {bubbles: true, detail: {serviceId: service}}));
    var loading = this.load();
    this.render();
    this.focusStep();
    return loading;
  }

  // The services first, where the visitor chooses one, then the times of the
  // service: resolves when what can be shown now is there
  load() {
    var self = this;
    if (this.sorting && !this.categories) return this.sort().then(function() { if (self.categories) return self.load(); });
    // The visitor has a category to choose before anything more is fetched
    if (this.sorted && !this.cfg.category && !this.cfg.service) return Promise.resolve();
    var listed = this.choosing ? this.list() : null;
    if (!this.cfg.service) return Promise.resolve(listed).then(function() { if (self.cfg.service) return self.load(); });
    if (this.state === 'loading' || this.state === 'ready') return this.store.request;
    this.state = 'loading';
    this.render();
    var store = this.store;
    return store.load(this.cfg).then(function() {
      if (self.store !== store) return;
      self.state = 'ready';
      self.render();
    }, function() {
      if (self.store !== store) return;
      self.state = 'error';
      self.render();
    });
  }

  // Shows another resource of the service (null: any), as a link with
  // data-booking-resource-id asks for
  use(resource) {
    resource = parseInt(resource, 10) || null;
    if (resource === this.cfg.resource) return;
    // A copy: the store it leaves keeps its own
    this.join(Object.assign({}, this.cfg, {resource: resource}));
  }

  // Opens the widget where it is: shows the dialog, unfolds the panel, or
  // scrolls to the inline one. `time` is a slot timestamp to start from,
  // `resource` the id of the resource to book, `service` the id of the
  // service, for a widget that lets the visitor choose it.
  open(time, resource, service) {
    var self = this;
    service = this.choosing && parseInt(service, 10);
    if (service && service !== this.cfg.service) this.join(Object.assign({}, this.cfg, {service: service}));
    this.use(resource || this.getAttribute('resource-id'));
    this.store.restart();
    if (this.mode === 'popup' && !this.host.open) {
      this.host.showModal();
      if (this.root !== this) document.documentElement.style.overflow = 'hidden';
    }
    if (this.mode === 'panel') {
      this.host.inert = false;
      this.classList.add('is-open');
    }
    if (this.mode === 'inline') this.scrollIntoView({behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center'});
    this.dispatchEvent(new CustomEvent('makeplans-booking:open', {bubbles: true}));
    this.render(); // now that it is on screen and can be measured
    var loading = this.load();
    // Without a time it opens on the times, with the one chosen earlier still marked
    if (!time) this.step = 'time';
    if (!time || this.store.booked) {
      this.render();
      return this.focusStep();
    }
    loading.then(function() {
      var slot = (self.store.slots || []).find(function(s) { return s.raw.timestamp === time; });
      if (slot) {
        self.step = 'details';
        self.store.set({slot: slot});
      }
      self.focusStep();
    });
  }

  close() {
    if (this.mode === 'popup') this.host.close();
    if (this.mode === 'panel') {
      this.host.inert = true;
      this.classList.remove('is-open');
      if (this.opener) this.opener.focus();
    }
  }

  choose(timestamp) {
    var slot = this.store.slots.find(function(s) { return s.raw.timestamp === timestamp; });
    this.store.set({slot: slot});
    this.dispatchEvent(new CustomEvent('makeplans-booking:time', {bubbles: true}));
  }

  go(step) {
    this.step = step;
    this.render();
    this.focusStep();
  }

  // Shows the five days before or after the ones shown (the last five when
  // fewer are left) and selects the first of the days that came into view
  turn(by) {
    var days = this.days();
    var from = this.first;
    this.first = Math.max(0, Math.min(from + by * 5, days.length - 5));
    this.day = days[by > 0 ? Math.max(this.first, from + 5) : this.first];
    this.store.set({slot: null});
    // An arrow that just became disabled can't keep the focus
    if (this.root.querySelector('[data-page="' + by + '"]').disabled) this.part('days').querySelector('[aria-checked="true"]').focus();
  }

  days() {
    return (this.store.slots || []).map(function(slot) { return slot.day; }).filter(function(day, i, all) { return all.indexOf(day) === i; });
  }

  current() {
    if (this.store.booked) return 'done';
    // Also while the categories are fetched, when it isn't known if there are any
    if (this.sorting && !this.cfg.service && (!this.categories || (this.sorted && !this.cfg.category))) return 'category';
    if (this.sorted && this.step === 'category') return 'category';
    if (this.choosing && !this.single && (!this.cfg.service || this.step === 'service')) return 'service';
    return this.step === 'details' && this.store.slot ? 'details' : 'time';
  }

  focusStep() {
    var heading = this.root.querySelector('[data-step="' + this.current() + '"] [tabindex="-1"]');
    // Waiting for the code, the field to type it in is the place to be
    var code = this.current() === 'done' && this.root.querySelector('[data-code]');
    if (code && code.offsetParent) heading = code;
    if (heading) heading.focus({preventScroll: this.mode !== 'panel'});
    if (this.mode === 'popup') this.host.scrollTop = 0;
  }

  // The list of services, and the name of the one chosen wherever the
  // markup has a place for it
  renderServices() {
    var self = this;
    var services = this.services || [];
    var chosen = services.find(function(service) { return service.id === self.cfg.service; });
    var none = this.listState === 'ready' && !services.length;
    var category = this.leaf && this.leaf.id === this.cfg.category ? this.leaf : null;
    var above = this.trail[this.trail.length - 1];
    // The only service of the account is not named, as nothing was chosen;
    // the only one of a category is, with the way back to the categories
    var named = this.choosing && this.cfg.service && (!this.single || this.sorted);
    this.root.querySelectorAll('[data-service-title]').forEach(function(el) { el.textContent = chosen && named ? chosen.title : ''; });
    this.part('service-chosen').hidden = !named;
    this.root.querySelectorAll('[data-category-title]').forEach(function(el) { el.textContent = self.sorted && category ? category.title : ''; });
    this.part('category-chosen').hidden = !this.sorted || !category;
    this.part('category-parent').hidden = !above;
    this.part('category-parent-title').textContent = above ? above.title : '';
    this.part('categories-loading').hidden = !!this.categories;
    this.part('categories-heading').hidden = !this.sorted;
    this.part('categories').hidden = !this.sorted;
    if (this.sorted && this.root.querySelector('template[data-part="category"]')) {
      this.fill(this.part('categories'), 'category', this.levels[this.levels.length - 1], function(node, item) {
        node.setAttribute('data-key', item.id);
        node.querySelector('[data-title]').textContent = item.title;
        if (item === category) node.setAttribute('aria-current', 'true');
        if (node.hasAttribute('part')) node.part.toggle('selected', item === category);
      });
    }
    if (!this.choosing) return;
    this.part('services-loading').hidden = this.listState === 'ready' || this.listState === 'error';
    this.part('services').hidden = this.listState !== 'ready' || none;
    this.part('services-empty').hidden = this.listState !== 'error' && !none;
    this.part('services-empty-text').textContent = this.part('services-empty-text').getAttribute(none ? 'data-text-none' : 'data-text-error');
    this.part('services-retry').hidden = none;
    if (!this.root.querySelector('template[data-part="service"]')) return;
    // A description the visitor has opened stays open when the list is drawn again
    var shown = this.getAttribute('descriptions') !== 'false';
    var open = Array.from(this.part('services').querySelectorAll('[data-about][open]')).map(function(el) { return el.getAttribute('data-for'); });
    this.fill(this.part('services'), 'service', services, function(node, service) {
      // The template is the button itself, or has it inside with the description beside it
      var button = node.matches('[data-service]') ? node : node.querySelector('[data-service]') || node;
      var minutes = node.querySelector('[data-length]');
      var price = node.querySelector('[data-price]');
      var description = node.querySelector('[data-description]');
      var about = node.querySelector('[data-about]');
      var choose = node.querySelector('[data-choose]'); // at the end of the description
      button.setAttribute('data-key', service.id);
      if (choose) choose.setAttribute('data-key', service.id);
      node.querySelector('[data-title]').textContent = service.title;
      if (minutes) minutes.textContent = service.interval ? new Intl.NumberFormat(bookingLocale, {style: 'unit', unit: 'minute'}).format(service.interval) : '';
      if (price) price.textContent = bookingPrice(service.price, self.currency);
      if (description) description.replaceChildren.apply(description, shown ? [bookingRich(service)] : []);
      if (about) {
        about.hidden = !description || !description.childNodes.length;
        about.open = open.indexOf(String(service.id)) >= 0;
        about.setAttribute('data-for', service.id);
      }
      if (service === chosen) button.setAttribute('aria-current', 'true');
      [node, button].forEach(function(el) {
        if (el.hasAttribute('part')) el.part.toggle('selected', service === chosen);
      });
    });
  }

  // Replaces the children of `parent` with one clone of the template per
  // item, keeping keyboard focus on the item it was on
  fill(parent, part, items, setup) {
    var template = this.root.querySelector('template[data-part="' + part + '"]');
    var focused = parent.contains(this.active()) && this.active().getAttribute('data-key');
    parent.replaceChildren.apply(parent, items.map(function(item, i) {
      var node = template.content.firstElementChild.cloneNode(true);
      setup(node, item, i);
      return node;
    }));
    var again = focused && parent.querySelector('[data-key="' + focused + '"]');
    if (again) again.focus();
  }

  render() {
    var self = this;
    var slot = this.store.slot;
    var step = this.current();
    var steps = (this.sorted ? ['category'] : []).concat(this.choosing && !this.single ? ['service'] : [], ['time', 'details', 'done']);
    // Until the categories are there, the step line is the one without them
    var place = function(name) { return steps.indexOf(name === 'category' && !self.sorted ? 'service' : name); };

    this.root.querySelectorAll('[data-step]').forEach(function(el) { el.hidden = el.getAttribute('data-step') !== step; });
    // An item says which step it is for with data-for, and is then numbered
    // here; without it the items are time, details and done
    this.root.querySelectorAll('[data-steps] li').forEach(function(li, i) {
      var at = steps.indexOf(li.getAttribute('data-for') || ['time', 'details', 'done'][i]);
      var now = place(step);
      var number = li.hasAttribute('data-for') && li.querySelector('b');
      li.hidden = at < 0;
      if (number) number.textContent = at + 1;
      li.classList.toggle('is-done', at < now);
      li.classList.toggle('is-current', at === now);
      if (at === now) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
    });
    this.renderServices();
    this.part('status').textContent = this.message;
    this.part('status').hidden = !this.message;

    var days = this.days();
    var full = this.state === 'ready' && !days.length;
    this.part('loading').hidden = this.state !== 'loading' && this.state !== 'idle';
    this.part('picker').hidden = this.state !== 'ready' || full;
    this.part('empty').hidden = this.state !== 'error' && !full;
    this.part('empty-text').textContent = this.part('empty-text').getAttribute(full ? 'data-text-full' : 'data-text-error');
    this.part('retry').hidden = full;
    // In another zone the days are other days, and the tallest another height
    if (this.shownZone !== bookingZone) {
      this.shownZone = bookingZone;
      this.tallest = 0;
      this.part('slots').style.minHeight = '';
      this.seen = null;
    }
    this.part('zone').textContent = this.zone();
    this.zones();
    var any = this.store.slots && this.store.slots[0];
    if (any) this.part('duration').textContent = new Intl.NumberFormat(bookingLocale, {style: 'unit', unit: 'minute'}).format(Math.round((any.end - any.start) / 60000));

    if (this.state === 'ready' && !full) {
      // A time chosen in another widget decides the day shown here
      if (slot && slot !== this.seen) this.day = slot.day;
      if (days.indexOf(this.day) < 0) this.day = days[0];
      this.seen = slot;
      this.renderPicker(days, slot);
    }

    // The done step shows the parts marked for the booking's state; a part
    // can be marked for several
    var booking = this.store.booking;
    var now = {awaiting_verification: 'pending', awaiting_payment: 'payment', awaiting_confirmation: 'approval'}[booking ? booking.state : 'awaiting_verification'] || 'confirmed';
    this.root.querySelectorAll('[data-pending], [data-payment], [data-approval], [data-confirmed]').forEach(function(el) {
      el.hidden = !el.hasAttribute('data-' + now);
    });
    if (now === 'payment') this.part('pay').href = booking.payment_url;
    var via = booking && booking.verification_method === 'sms' ? 'sms' : 'email';
    this.root.querySelectorAll('[data-by]').forEach(function(el) { el.hidden = el.hidden || el.getAttribute('data-by') !== self.cfg.verification; });
    this.root.querySelectorAll('[data-via]').forEach(function(el) { el.hidden = el.hidden || el.getAttribute('data-via') !== via; });
    var verify = this.part('verify');
    verify.disabled = !!this.verifying;
    verify.textContent = verify.getAttribute(this.verifying ? 'data-sending' : 'data-label');
    this.root.querySelectorAll('[data-resource]').forEach(function(el) { el.textContent = self.cfg.resource ? self.store.title : ''; });
    this.root.querySelectorAll('[data-email]').forEach(function(el) { el.textContent = self.store.fields[via === 'sms' ? 'phonenumber' : 'email'] || ''; });
    // "Add to calendar" is the booking as a calendar file from Makeplans
    if (this.store.booking) this.part('calendar').href = bookingClient(this.cfg).calendarUrl(this.store.booking.id, this.store.booking.token);

    if (slot) {
      var when = this.when(slot);
      this.root.querySelectorAll('[data-when]').forEach(function(el) { el.textContent = when; });
    }
    this.root.querySelectorAll('form [name]').forEach(function(field) {
      var value = self.store.fields[field.name] || '';
      if (bookingChoice(field)) field.checked = field.value === value;
      else if (field !== self.active()) field.value = value;
    });
    var submit = this.part('submit');
    submit.disabled = !!this.sending;
    submit.textContent = submit.getAttribute(this.sending ? 'data-sending' : 'data-label');
  }

  renderPicker(days, slot) {
    var self = this;
    var at = days.indexOf(this.day);
    if (!(at >= this.first && at < this.first + 5)) this.first = Math.max(0, Math.min(Math.floor(at / 5) * 5, days.length - 5));
    var shown = days.slice(this.first, this.first + 5);
    var buttons = this.root.querySelectorAll('[data-page]');
    if (buttons.length === 2) {
      buttons[0].disabled = this.first === 0;
      buttons[1].disabled = this.first + 5 >= days.length;
    }
    var months = [shown[0], shown[shown.length - 1]].map(function(day) { return bookingDay(day, {month: 'long'}); });
    this.part('month').textContent = months[0] === months[1] ? months[0] : months.join(' – ');

    this.fill(this.part('days'), 'day', shown, function(button, day) {
      button.setAttribute('data-key', day);
      button.setAttribute('aria-checked', day === self.day);
      if (button.hasAttribute('part')) button.part.toggle('selected', day === self.day);
      button.setAttribute('aria-label', bookingDay(day, {weekday: 'long', day: 'numeric', month: 'long'}));
      button.tabIndex = day === self.day ? 0 : -1;
      button.querySelector('[data-weekday]').textContent = bookingDay(day, {weekday: 'short'});
      button.querySelector('[data-date]').textContent = +day.slice(8);
    });

    // Every day is laid out once to find the tallest, so the card keeps its
    // height from day to day (retried while the widget is not on screen)
    var list = this.part('slots');
    if (!this.tallest) {
      this.tallest = Math.max.apply(null, days.map(function(day) {
        self.renderTimes(day, null);
        return list.offsetHeight;
      }));
      list.style.minHeight = this.tallest ? this.tallest + 'px' : '';
    }
    this.renderTimes(this.day, slot);

    var go = this.part('continue');
    go.disabled = !slot;
    go.textContent = slot ? go.getAttribute('data-label') + ' · ' + bookingFormat(slot.start, {weekday: 'short', day: 'numeric', month: 'short'}) + ', ' + bookingTime(slot.start) : go.getAttribute('data-idle');
  }

  // The times of a day: morning and afternoon, each a heading and a grid
  renderTimes(day, slot) {
    var self = this;
    var slots = this.store.slots.filter(function(s) { return s.day === day; });
    var groups = [
      {label: 'data-morning', slots: slots.filter(function(s) { return s.hour < 12; })},
      {label: 'data-afternoon', slots: slots.filter(function(s) { return s.hour >= 12; })}
    ].filter(function(group) { return group.slots.length; });
    var list = this.part('slots');
    var first = slot || slots[0];
    this.fill(list, 'group', groups, function(node, group) {
      node.querySelector('[data-label]').textContent = list.getAttribute(group.label);
      self.fill(node.querySelector('[data-times]'), 'slot', group.slots, function(button, s) {
        button.setAttribute('data-key', s.raw.timestamp);
        button.setAttribute('aria-checked', s === slot);
        if (button.hasAttribute('part')) button.part.toggle('selected', s === slot);
        button.tabIndex = s === first ? 0 : -1;
        button.textContent = bookingTime(s.start);
      });
    });
  }

  when(slot) {
    var format = bookingIntl(bookingLocale, {weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}, bookingZone);
    return format.formatRange ? format.formatRange(slot.start, slot.end) : format.format(slot.start);
  }

  // The zone the times are shown in, by name ("Central European Time")
  zone() {
    try {
      var parts = bookingIntl(bookingLocale, {timeZoneName: 'longGeneric'}, bookingZone).formatToParts(new Date());
      return parts.filter(function(p) { return p.type === 'timeZoneName'; })[0].value;
    } catch (e) {
      return bookingZone;
    }
  }

  // Fills <select data-zone-select> with the zones to choose from: the
  // visitor's own and the one the page starts in first, then all of them.
  // Hidden in a browser that can't list them.
  zones() {
    var select = this.root.querySelector('select[data-zone-select]');
    if (!select) return;
    var all = bookingZones();
    select.hidden = !all;
    if (!all) return;
    var first = [bookingHome, bookingStartZone].filter(function(name, i, both) { return name && both.indexOf(name) === i; });
    if (select.getAttribute('data-zones') !== first.join()) {
      select.setAttribute('data-zones', first.join());
      var option = function(zone) { return new Option(zone.label, zone.name); };
      select.replaceChildren.apply(select, first.map(bookingZoneOption).map(option).concat(document.createElement('hr'), all.map(option)));
    }
    // A zone the list doesn't have (UTC, or an older name) is still shown as chosen
    if (!Array.from(select.options).some(function(o) { return o.value === bookingZone; })) select.prepend(new Option(bookingZoneOption(bookingZone).label, bookingZone));
    select.value = bookingZone;
  }

  invalid(field, message) {
    var error = field.closest('label').querySelector('[data-error]');
    // Read out with the field, not only shown under it
    if (!error.id) error.id = 'mb-error-' + (++bookingIds);
    field.setAttribute('aria-describedby', error.id);
    field.setAttribute('aria-invalid', !!message);
    error.textContent = message || '';
    error.hidden = !message;
  }

  submit() {
    var self = this;
    var slot = this.store.slot;
    var fields = this.store.fields;
    var wrong = Array.from(this.root.querySelectorAll('form [name]')).filter(function(field) {
      var error = field.closest('label').querySelector('[data-error]');
      var message = field.validity.valueMissing ? error.getAttribute('data-required') : (field.validity.valid ? '' : error.getAttribute('data-invalid'));
      self.invalid(field, message);
      return message;
    });
    if (wrong.length) return wrong[0].focus();

    this.sending = true;
    this.message = '';
    this.render();
    var body = {
      service_id: this.cfg.service,
      booked_from: slot.raw.timestamp,
      booked_to: slot.raw.timestamp_end,
      person_attributes: {locale: this.cfg.locale}
    };
    if (this.cfg.resource) body.resource_id = this.cfg.resource;
    // Only what this form asks for: the fields are shared by every widget on the page
    this.root.querySelectorAll('form [name]').forEach(function(field) {
      var name = field.name;
      if (!fields[name]) return;
      if (name === 'notes') body.notes = fields[name];
      else if (['name', 'email', 'phonenumber'].indexOf(name) >= 0) body.person_attributes[name] = fields[name];
      else (body.custom_data = body.custom_data || {})[name] = fields[name];
    });
    bookingClient(this.cfg).book(body).then(function(booking) {
      self.sending = false;
      // By SMS it is always a code
      if (booking.verification_method === 'sms') self.cfg.verification = 'code';
      self.part('code').value = '';
      self.store.set({booked: true, booking: booking});
      bookingTaken(self.store, slot, booking.resource_id || self.cfg.resource);
      self.store.watch(self.cfg);
      self.focusStep();
      self.dispatchEvent(new CustomEvent('makeplans-booking:booked', {bubbles: true}));
    }, function(error) {
      self.sending = false;
      self.message = self.part('status').getAttribute(error.taken ? 'data-taken' : 'data-failed');
      if (error.taken) {
        self.step = 'time';
        self.store.set({slot: null, all: self.store.all.filter(function(s) { return s !== slot; }), slots: self.store.slots.filter(function(s) { return s !== slot; })});
        self.focusStep();
      } else {
        self.render();
      }
    });
  }

  // Confirms the booking with the code the customer typed
  verify() {
    var self = this;
    var booking = this.store.booking;
    var input = this.part('code');
    var error = this.part('code-error');
    if (!input.value.trim()) return input.focus();
    this.verifying = true;
    error.hidden = true;
    this.render();
    var client = bookingClient(this.cfg);
    var verified = function(fresh) {
      self.verifying = false;
      self.store.set({booking: Object.assign({}, booking, fresh)});
      self.focusStep();
    };
    var refused = function(wrong) {
      self.verifying = false;
      error.textContent = error.getAttribute(wrong ? 'data-wrong' : 'data-failed');
      error.hidden = false;
      if (!error.id) error.id = 'mb-error-' + (++bookingIds);
      input.setAttribute('aria-describedby', error.id);
      input.setAttribute('aria-invalid', 'true');
      self.render();
      // Selected, so the next attempt replaces it
      input.select();
    };
    client.verify(booking.id, input.value.trim()).then(verified, function(failure) {
      // 400 with a description is a wrong code; with errors, the booking can no longer be confirmed
      if (failure.status === 400 && !Object.keys(failure.errors).length) return refused(true);
      // Anything else says nothing about the booking: the code may have been
      // taken and only the answer lost. The booking itself knows.
      client.booking(booking.id, booking.token).then(function(fresh) {
        if (fresh.state === 'awaiting_verification') refused(false);
        else verified(fresh);
      }, function() { refused(false); });
    });
  }
}
customElements.define('makeplans-booking', MakeplansBooking);

document.addEventListener('click', function(event) {
  // By the path, as the times of a ready-made <makeplans-times> are in its shadow root
  var trigger = event.composedPath().filter(function(el) { return el.hasAttribute && el.hasAttribute('data-booking-open'); })[0];
  if (!trigger || event.metaKey || event.ctrlKey || event.shiftKey) return;
  var mode = trigger.getAttribute('data-booking-open');
  var service = trigger.getAttribute('data-booking-service-id');
  var resource = trigger.getAttribute('data-booking-resource-id');
  var all = Array.from(document.querySelectorAll('makeplans-booking')).filter(function(el) { return el.cfg; });
  // The widgets for that service, else those that let the visitor choose it
  var widgets = all.filter(function(el) { return !service || String(el.cfg.service) === service; });
  if (!widgets.length) widgets = all.filter(function(el) { return el.choosing; });
  // The widget for that resource if the page has one, else by mode
  var pick = function(test) { return widgets.filter(test)[0]; };
  var widget = (resource && pick(function(el) { return el.getAttribute('resource-id') === resource; })) ||
    (mode && pick(function(el) { return el.mode === mode; })) ||
    pick(function(el) { return el.mode === 'inline'; }) || pick(function(el) { return el.mode === 'popup'; });
  if (!widget) return;
  event.preventDefault();
  widget.opener = trigger;
  widget.open(trigger.getAttribute('data-booking-time'), resource, service);
});
