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
//    language (src/i18n/), and two attributes choose how:
//    theme: the markup and layout, one of the folders in src/themes/. So
//      far only "san-francisco" (default).
//    scheme: the colours and styling, one of the blocks in schemes.css: light
//      (default), dark, auto, warm or mono. Any scheme goes with any theme.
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
// Makeplans, default the widget's when the API has it).
//
// The language is not an attribute of the widget's: it is the lang of the
// page, or of what the element is in, or its own (bookingLanguage).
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
// one, else the popup. data-booking-slot (a slot timestamp) opens it with
// that time chosen. On a page with several services or resources the link
// says which with data-booking-service-id and data-booking-resource-id; a
// widget without a resource-id of its own then shows that resource, and one
// without a service-id that service.
//
// Without a service-id there is a step before the time: [data-step="service"]
// lists the services that are booked by the time or have events to sign up
// for (not gift cards and the like), in the account's order, each with its
// length and price, and its description to open where it has one (not with
// descriptions="false"). Choosing one shows its times. With only one service the step is skipped.
//
// A service with events (booking_type attendance) has no times: [data-events]
// in the time step lists its events, each made from template[data-part="event"],
// and the days and times stay hidden. Choosing one goes to the details step,
// where <select data-seats-select> asks how many when the event takes more
// than one. The booking is made with event_id, and all after it is the same.
// event-id on the element is for one event, and starts on the details step.
// A service that shows its events as a calendar (event_template
// week_calendar or month_calendar) has them in [data-event-calendar], where the
// markup has it: the days of a week or of the weeks of a month, each made
// from template[data-part="calendar-day"], each event a
// template[data-part="calendar-event"]. [data-event-calendar] gets data-span
// ("week" or "month"). Choosing an event writes it out in [data-chosen],
// whose [data-sign-up] goes to the details step. event-template on the
// element ("list", "week_calendar" or "month_calendar") decides it for the
// page, whatever the service says.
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
// A service with several providers (the resources that offer it) says in
// its settings how the visitor chooses one, as on the account's booking
// site: in a step before the times ([data-step="provider"], which lists
// them in [data-providers], each made from template[data-part="provider"]),
// or in a list on the time step (<select data-provider-select> in an
// element marked data-provider), with "any available" among them or
// without. Not at all when the service says so or has one provider, when
// the API doesn't give the settings, with resource-id, in a popup a link
// opened for one provider, or with provider="none": Makeplans then picks
// one. The account's own word for a provider (resource_title in
// GET /client) is written where the markup says data-provider-name.
//
// The form asks for what the account's booking form asks for: form_fields
// in GET /client (or on the service, when it has a form of its own) lists
// the fields, each with its label, type, whether it is required and where
// its value goes in the booking. Not with the fields attribute, nor in a
// page's own markup, which say for themselves. An account that confirms
// bookings with BankID or Vipps (verification_method) has the time chosen
// here and the booking finished on its booking site, in a new tab.
//
// A service that takes more than one (booking_capacity, from the list of
// services or GET /services/:id) lets the visitor say how many, from booking_minimum up:
// <select data-count-select> in an element marked data-count. The times are
// then those with room for that many, and the booking is sent with count.
//
// When no time is free in the days offered, the API is asked for the next
// day one is (next_available_date, up to 90 days on): the empty state then
// names that day (data-text-next on data-empty-text, with {date}) and a
// button marked data-next shows the times from it.
//
// What a time costs is shown once it is chosen (data-total: the time's own
// price where the API gives one, else the service's, for as many as it is
// for; an event's own price only), and on the times themselves (data-slot-price) on a day where they
// don't all cost the same.
//
// An account that requires its terms accepted gets a box to tick above the
// button, with a link to the terms on its booking site (/terms): the account
// says so in GET /client (require_terms_acceptance). The visitor ticks it;
// it is sent as terms_accepted. Own markup: a checkbox named terms_accepted,
// in a <label> with a <small data-error>, shown only for such an account.
//
// A booking the customer did not confirm in time, or that was declined or
// cancelled, is said to be so (the parts marked data-lapsed), with the way
// back to the times.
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
// Fires makeplans-booking:open, :category, :service and :provider (one was
// chosen, with detail.categoryId, detail.serviceId and detail.resourceId,
// which is null for any), :slot and :booked (bubbling), and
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
    event: parseInt(el.getAttribute('event-id'), 10) || null,
    category: parseInt(el.getAttribute('category-id'), 10) || null,
    resource: parseInt(el.getAttribute('resource-id'), 10) || null,
    daysAhead: parseInt(el.getAttribute('days-ahead'), 10) || 14,
    hours: (el.getAttribute('hours') || '').split('-').map(Number),
    locale: el.getAttribute('locale') || Makeplans.locale(bookingLanguage(el)),
    verification: el.getAttribute('verification') || 'code'
  };
}

// A language tag as Intl takes it ('en-GB'), undefined for one that is not a
// tag at all ('en_GB'), which Intl would refuse. Intl and the API know
// Norwegian as nb.
function bookingTag(tag) {
  try { tag = Intl.getCanonicalLocales(String(tag || '').trim())[0]; } catch (e) { return undefined; }
  return tag ? tag.replace(/^no(?=-|$)/, 'nb') : undefined;
}
// The language an element is in, as HTML has it: the nearest lang above it,
// its own included, also from inside another element's shadow root. A page
// that names none is taken to be in the visitor's own language. Texts, dates,
// times and numbers are all written in this one.
function bookingLanguage(el) {
  var tag;
  for (var node = el; node && !tag; node = node.parentNode || node.host) {
    if (node.getAttribute) tag = bookingTag(node.getAttribute('lang'));
  }
  return tag || bookingTag(navigator.language);
}
// The language of the i18n for `language`: its own where src/i18n/ has it,
// else English
function bookingSpoken(language) {
  var lang = String(language || 'en').toLowerCase().split('-')[0];
  if (lang === 'nn') lang = 'nb';
  return typeof bookingTheme !== 'undefined' && bookingTheme.i18n[lang] ? lang : 'en';
}
// Says of `el`, which holds the widget's texts, which language they are in
// and which way they read: the page around it may be in another
function bookingSpeak(el, language) {
  var lang = bookingSpoken(language);
  el.lang = lang;
  el.dir = lang === 'ar' || lang === 'he' ? 'rtl' : 'ltr';
}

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
function bookingFormat(language, date, options) {
  return bookingIntl(language, options, bookingZone).format(date);
}
function bookingTime(language, date) {
  return bookingFormat(language, date, {hour: 'numeric', minute: '2-digit'});
}
// A day by its key ('YYYY-MM-DD'), which is the same day in every zone
function bookingDay(language, day, options) {
  return bookingIntl(language, options, 'UTC').format(new Date(day + 'T12:00:00Z'));
}
// The day key that is `days` after the day `day`
function bookingDayAfter(day, days) {
  var date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}
// The days of an event that lasts whole days: {from, to}, both day keys and
// `to` its last day. Null for one with times. The API writes an event's start
// and end as the clock shows them where the account is, and a whole day is
// from midnight to midnight there, so this is read from what is written: the
// days are the same ones wherever the visitor is and whichever zone is shown.
function bookingWholeDays(raw) {
  var midnight = /^(\d{4}-\d\d-\d\d)T00:00(:00(\.0+)?)?(Z|[+-]\d\d(:?\d\d)?)?$/;
  var start = midnight.exec(raw.starts_at || '');
  var end = midnight.exec(raw.ends_at || '');
  if (!start || !end || end[1] <= start[1]) return null;
  return {from: start[1], to: bookingDayAfter(end[1], -1)};
}
// From one date to another as text that, where it is too long for its line,
// breaks after the dash between the two and not inside either: the spaces
// are no-break spaces, but for the one after what stands between them
function bookingRange(format, from, to) {
  if (!format.formatRange) return format.format(from);
  if (!format.formatRangeToParts) return format.formatRange(from, to);
  var parts = format.formatRangeToParts(from, to);
  return parts.map(function(part, i) {
    var text = part.value.replace(/ /g, '\u00a0');
    var between = part.source === 'shared' && i && parts[i - 1].source === 'startRange' && parts[i + 1] && parts[i + 1].source === 'endRange';
    return between ? text.replace(/\u00a0$/, ' ') : text;
  }).join('');
}
// Those days as text: one day, or the first to the last
function bookingDays(language, days, options) {
  var format = bookingIntl(language, options, 'UTC');
  var from = new Date(days.from + 'T12:00:00Z');
  if (days.from === days.to) return format.format(from);
  return bookingRange(format, from, new Date(days.to + 'T12:00:00Z'));
}
// The first day of the week holding the day `day`, as a week starts in the
// language `language` (Monday where the browser can't say)
function bookingWeekOf(language, day) {
  var first = 1;
  try {
    var locale = new Intl.Locale(language);
    var info = locale.getWeekInfo ? locale.getWeekInfo() : locale.weekInfo;
    if (info && info.firstDay) first = info.firstDay % 7;
  } catch (e) {}
  return bookingDayAfter(day, -((new Date(day + 'T12:00:00Z').getUTCDay() - first + 7) % 7));
}
// The first day of the month holding the day `day`
function bookingMonthOf(day) {
  return day.slice(0, 8) + '01';
}
// The first day of the month that is `months` after the month starting on `first`
function bookingMonthAfter(first, months) {
  var date = new Date(first + 'T12:00:00Z');
  date.setUTCMonth(date.getUTCMonth() + months);
  return date.toISOString().slice(0, 10);
}
// The span of the calendar an event template is, or nothing for a list
function bookingSpan(template) {
  return {week_calendar: 'week', month_calendar: 'month'}[template] || null;
}
// The days an event is on: its day, or each of its days when it lasts whole days
function bookingDaysOf(slot) {
  if (!slot.days) return [slot.day];
  var days = [];
  for (var day = slot.days.from; day <= slot.days.to && days.length < 62; day = bookingDayAfter(day, 1)) days.push(day);
  return days;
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
// once (bookingSlots), there is one client per account (bookingClients), and
// one store per account, service and resource: <makeplans-booking> and
// <makeplans-slots> elements for the same thing show the same times, and a
// time chosen or a field filled in one shows in the others.
var bookingSlots = {};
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
var bookingServiceKinds = {}; // booking_type by account and service, as the lists said
// How a service's events are shown (its event_template: a list, a week or a
// month calendar), by account and service: the service says, in a list or
// by itself
var bookingServiceTemplates = {};
function bookingServices(cfg) {
  var key = cfg.api + ' ' + (cfg.category || '');
  if (!bookingServiceLists[key]) {
    var client = bookingClient(cfg);
    bookingServiceLists[key] = (cfg.category ? client.categoryServices(cfg.category) : client.services()).then(function(services) {
      // A list that says how many each service takes saves asking for the service
      services.forEach(function(service) {
        var one = cfg.api + ' ' + service.id;
        if ('booking_capacity' in service && !bookingServiceInfos[one]) bookingServiceInfos[one] = Promise.resolve(service);
        if (service.booking_type) bookingServiceKinds[one] = service.booking_type;
        if ('event_template' in service) bookingServiceTemplates[one] = service.event_template;
      });
      // Booked by the time of day, or with events to sign up for: not
      // services booked by the day, nor gift cards and the like
      return services.filter(function(service) {
        var type = service.booking_type || 'appointment';
        return type === 'attendance' || (type === 'appointment' && !service.has_day_booking);
      });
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

// A price in `currency` as `language` writes it, without decimals when it
// has none. Empty without a price or a currency.
function bookingPrice(language, price, currency) {
  price = Number(price);
  if (!(price > 0) || !currency) return '';
  var options = {style: 'currency', currency: currency};
  if (price % 1 === 0) options.minimumFractionDigits = options.maximumFractionDigits = 0;
  try { return new Intl.NumberFormat(language, options).format(price); } catch (error) { return ''; }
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

// A service as GET /services/:id gives it, for how many it is booked for
// (booking_minimum to booking_capacity). Resolves with null when it can't be
// fetched: it is then booked for one, as a service for one is.
var bookingServiceInfos = {};
function bookingServiceInfo(cfg) {
  var key = cfg.api + ' ' + cfg.service;
  if (!bookingServiceInfos[key]) {
    bookingServiceInfos[key] = bookingClient(cfg).service(cfg.service).catch(function() {
      delete bookingServiceInfos[key];
      return null;
    });
  }
  return bookingServiceInfos[key];
}

// How the visitor chooses the provider of a service, as the service's
// settings say it for the account's booking site: {mode, any}. The mode is
// 'none' (Makeplans picks one), 'optional' or 'required' (a list on the time
// step, with or without "any available") or 'step' (a step before the
// times); `any` is whether "any available" is offered. Null for a service
// the API gives no settings of.
function bookingProviderMode(service) {
  var settings = service && service.settings;
  if (!settings || typeof settings !== 'object') return null;
  var on = function(name) { return [true, 1, '1', 'true'].indexOf(settings[name]) >= 0; };
  if (on('hide_resources')) return {mode: 'none', any: false};
  var any = !on('hide_all_available');
  return {mode: on('select_resource') ? 'step' : (any ? 'optional' : 'required'), any: any};
}

// The providers of a service as [{id, title}], the id being the resource's:
// in the order the API has them, which is by name. Fetched once.
var bookingProviderLists = {};
function bookingProviders(cfg) {
  var key = cfg.api + ' ' + cfg.service;
  if (!bookingProviderLists[key]) {
    bookingProviderLists[key] = bookingClient(cfg).providers(cfg.service).then(function(providers) {
      return providers.map(function(provider) {
        var resource = provider.resource || {};
        return {id: parseInt(provider.resource_id || resource.id, 10) || null, title: resource.title || ''};
      }).filter(function(provider) { return provider.id; });
    });
    bookingProviderLists[key].catch(function() { delete bookingProviderLists[key]; });
  }
  return bookingProviderLists[key];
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

// Where a booking stands, for the done step: pending (the customer has yet
// to confirm it), payment, approval, confirmed, or lapsed: it expired before
// it was confirmed, or was declined or cancelled, and holds no time.
function bookingStanding(booking) {
  if (!booking || !booking.state) return 'pending';
  if (booking.state === 'awaiting_verification') return booking.expires_at && new Date(booking.expires_at) <= new Date() ? 'lapsed' : 'pending';
  return {awaiting_payment: 'payment', awaiting_confirmation: 'approval', confirmed: 'confirmed'}[booking.state] || 'lapsed';
}

// Whether `slot`, an event, can be signed up for: sign-up is open, and it
// has the places a sign-up takes
function bookingOpen(store, slot) {
  var raw = slot.raw;
  return raw.bookable !== false && (raw.availability == null || raw.availability >= store.seats(slot).min);
}

// The events fetched: those of a service, or the one event of an element with event-id
var bookingEvents = {};
function bookingEventsKey(cfg) {
  return cfg.api + ' ' + (cfg.event ? 'event ' + cfg.event : cfg.service);
}

// One store for each service and resource, or for one event. A widget whose
// visitor has yet to choose a service has the store of no service, which
// never has times.
//
// A service is booked by the time (kind 'time') or has events to sign up
// for (kind 'event'). An event is held as a time is, so that all that
// follows the choice is the same: {start, end, day, hour, id, raw: the
// API's event}.
function bookingStoreFor(cfg) {
  var key = [cfg.api, cfg.event ? 'event ' + cfg.event : cfg.service, cfg.resource || ''].join(' ');
  if (!bookingStores[key]) bookingStores[key] = {
    cfg: cfg,
    kind: cfg.event ? 'event' : null, // 'time' or 'event', once the service has said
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
      // The times there are depend on how many they are for. Before the
      // visitor has said, the API gives those for the fewest the service takes.
      var times = this.key();
      if (!this.request && this.kind === 'event') return this.attend(cfg);
      // Which kind the service is, it says itself. The times are asked for
      // meanwhile, as most services are booked by the time.
      if (!this.request && !this.kind) {
        // The list the service was chosen from has said already
        var known = bookingServiceKinds[cfg.api + ' ' + cfg.service];
        if (known) {
          this.kind = known === 'attendance' ? 'event' : 'time';
          return this.load(cfg);
        }
        this.fetch(cfg).catch(function() {});
        this.request = bookingServiceInfo(cfg).then(function(info) {
          store.kind = info && info.booking_type === 'attendance' ? 'event' : 'time';
          if (info && 'event_template' in info) bookingServiceTemplates[cfg.api + ' ' + cfg.service] = info.event_template;
          store.request = null;
          return store.load(cfg);
        });
        return this.request;
      }
      if (!this.request) {
        this.request = this.fetch(cfg).then(function(items) {
          store.hours = cfg.hours;
          store.days = cfg.daysAhead;
          var chosen = store.slot && store.slot.id;
          store.all = items.map(function(raw) {
            return {start: raw.start, end: raw.end, id: raw.timestamp, raw: raw};
          }).filter(function(slot) {
            return slot.raw.free >= (store.count || 1) && (!cfg.resource || (slot.raw.available_resources || []).indexOf(cfg.resource) >= 0);
          }).sort(function(a, b) { return a.start - b.start; });
          // Fetched again for another number: the time chosen stays chosen if it is still there
          if (chosen) store.slot = store.all.filter(function(slot) { return slot.id === chosen; })[0] || null;
          store.zoned();
          // Nothing free in these days: the API is asked for the next day
          // there is something, from the day after them
          if (!store.slots.length && store.next === undefined) {
            store.next = null;
            var after = {from: bookingDayAfter(store.from || Makeplans.day(new Date()), cfg.daysAhead + 1)};
            if (store.count) after.count = store.count;
            if (cfg.resource) after.selected_resources = [cfg.resource];
            bookingClient(cfg).nextAvailableDate(cfg.service, after).then(function(date) {
              if (store.request && /^\d{4}-\d\d-\d\d/.test(date || '') && !store.slots.length) store.set({next: String(date).slice(0, 10)});
            }, function() {});
          }
          return store.slots;
        });
        this.request.catch(function() {
          store.request = null;
          delete bookingSlots[times];
        });
        this.limits(cfg);
        // The resource's name, for [data-resource], unless the list of providers has said
        if (cfg.resource && !store.title) bookingClient(cfg).resource(cfg.resource).then(function(resource) {
          store.set({title: resource.title || ''});
        }, function() {});
      }
      return this.request;
    },

    // The service's times from the API, asked for once
    fetch: function(cfg) {
      var times = this.key();
      if (!bookingSlots[times]) {
        // The API reads from and to as days in the account's zone, and the
        // days offered are those of the zone shown. Either can be a day or
        // two from the day it is here, so two days more are asked for at
        // each end: a from before the account's today counts as its today,
        // and zoned() leaves out what is after the last day offered.
        // From today, or from the day the visitor went on to when today's days were full
        var from = this.from ? new Date(this.from + 'T12:00:00') : new Date();
        var to = new Date(from);
        from.setDate(from.getDate() - 2);
        to.setDate(to.getDate() + cfg.daysAhead + 2);
        var range = {from: from, to: to};
        if (this.count) range.count = this.count;
        bookingSlots[times] = bookingClient(cfg).slots(cfg.service, range);
      }
      return bookingSlots[times];
    },

    // How many the service is booked for, where it is for more than one, and
    // what it costs, where the times don't say
    limits: function(cfg) {
      var store = this;
      bookingServiceInfo(cfg).then(function(info) {
        if (!info || store.max) return;
        store.min = Math.max(1, parseInt(info.booking_minimum, 10) || 1);
        store.max = Math.max(store.min, parseInt(info.booking_capacity, 10) || 1);
        store.price = info.price;
        store.set({});
      });
    },

    // The events of the service, or the one event, soonest first. One that
    // has started is not listed.
    attend: function(cfg) {
      var store = this;
      var key = bookingEventsKey(cfg);
      this.kind = 'event';
      // As a calendar, where the service says so. Not the one event of an element with event-id
      this.template = (!cfg.event && bookingServiceTemplates[cfg.api + ' ' + cfg.service]) || null;
      if (!bookingEvents[key]) {
        bookingEvents[key] = cfg.event ? bookingClient(cfg).event(cfg.event).then(function(event) { return [event]; }) : bookingClient(cfg).events(cfg.service);
      }
      this.request = bookingEvents[key].then(function(items) {
        var chosen = store.slot && store.slot.id;
        store.all = items.map(function(raw) {
          return {start: new Date(raw.starts_at), end: new Date(raw.ends_at), id: String(raw.id), raw: raw, days: bookingWholeDays(raw)};
        }).filter(function(slot) {
          return slot.start > new Date() && (!cfg.resource || (slot.raw.resource && slot.raw.resource.id === cfg.resource));
        }).sort(function(a, b) { return a.start - b.start; });
        if (chosen) store.slot = store.all.filter(function(slot) { return slot.id === chosen; })[0] || null;
        store.zoned();
        // An event's own limits and price come first; the service's are for one without
        var service = cfg.service || (items[0] && items[0].service && items[0].service.id);
        if (service) store.limits(Object.assign({}, cfg, {service: service}));
        return store.slots;
      });
      this.request.catch(function() {
        store.request = null;
        delete bookingEvents[key];
      });
      return this.request;
    },

    // How many one sign-up for the event `slot` can be for: the event's own
    // limits, else the service's, and no more than the places left
    seats: function(slot) {
      var raw = (slot || this.slot || {}).raw || {};
      var min = Math.max(1, parseInt(raw.booking_minimum, 10) || this.min || 1);
      var max = Math.max(1, parseInt(raw.booking_capacity, 10) || this.max || 1);
      if (raw.availability != null) max = Math.min(max, raw.availability);
      return {min: min, max: Math.max(min, max)};
    },

    // What the times fetched are the times of
    key: function() {
      return [this.cfg.api, this.cfg.service, this.count || '', this.from || ''].join(' ');
    },

    // On to the next day with something free, and the days after it
    jump: function() {
      if (!this.next) return;
      this.from = this.next;
      this.reload();
    },

    // How many the booking is for: what the visitor chose, else the fewest
    // the service takes
    people: function() {
      if (this.kind !== 'event') return this.count || this.min || 1;
      var range = this.seats();
      return Math.min(Math.max(this.count || range.min, range.min), range.max);
    },

    // The visitor says how many: the times are fetched again, for that many
    recount: function(count) {
      var store = this;
      var range = this.kind === 'event' ? this.seats() : {min: this.min || 1, max: this.max || 1};
      count = Math.min(Math.max(parseInt(count, 10) || 1, range.min), range.max);
      if (count === this.people()) return;
      this.count = count;
      // The events are the same for any number; the times are not
      if (this.kind === 'event') return this.set({});
      this.reload();
    },

    // Works out `slots` from `all` for the zone shown: the day and hour of
    // each time, and which of them the hours attribute lets through (the
    // account's office hours can be the middle of the night where the
    // visitor is). Again whenever the zone changes.
    zoned: function() {
      var hours = this.hours || [];
      if (!this.all) return;
      // Today and days-ahead days after it, as the days are in the zone shown
      var events = this.kind === 'event'; // all of them, whenever they are
      var last = events ? '' : bookingDayAfter(this.from || bookingParts(new Date()).day, this.days);
      this.slots = this.all.filter(function(slot) {
        Object.assign(slot, bookingParts(slot.start));
        // An event of whole days is on its own days in every zone
        if (slot.days) slot.day = slot.days.from;
        return events || (slot.day <= last && (hours.length < 2 || (slot.hour >= hours[0] && slot.hour < hours[1])));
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
      clearTimeout(this.expiry);
      if (!booking || bookingStanding(booking) !== 'pending' || booking.state !== 'awaiting_verification') return;
      // When the time to confirm it runs out, the booking is asked for once
      // more (it may have been confirmed elsewhere), and is then drawn as it stands
      if (booking.expires_at) this.expiry = setTimeout(function() {
        clearTimeout(store.timer);
        bookingClient(cfg).booking(booking.id, booking.token).then(function(fresh) {
          if (store.booking === booking) store.set({booking: Object.assign({}, booking, fresh)});
        }, function() { store.set({}); });
      }, Math.min(new Date(booking.expires_at) - new Date() + 500, 2147483647));
      if (cfg.verification !== 'link') return;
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
      var standing = bookingStanding(this.booking);
      if (!this.booking || ['confirmed', 'approval', 'lapsed'].indexOf(standing) < 0) return;
      this.confirmed = false;
      this.set({booked: false, booking: null, slot: null});
      // The time a lapsed booking held is free again: the times are fetched afresh
      if (standing === 'lapsed') this.reload();
    },

    // Fetches the times again, for every widget that shows them
    reload: function() {
      var store = this;
      delete bookingSlots[this.key()];
      delete bookingEvents[bookingEventsKey(this.cfg)];
      this.request = null;
      this.next = undefined;
      this.views.slice().forEach(function(view) {
        if (typeof view.load !== 'function') return store.load(store.cfg).then(view.render, function() {});
        // A widget that shows times keeps them on screen, set aside, until
        // the new ones are there: no empty card in between
        view.stale = view.state === 'ready' && store.kind !== 'event';
        view.state = 'idle';
        view.tallest = 0;
        view.load();
      });
    },

    set: function(patch) {
      Object.assign(this, patch);
      if (this.booking && this.booking.state === 'confirmed' && !this.confirmed) {
        this.confirmed = true;
        document.dispatchEvent(new CustomEvent('makeplans-booking:confirmed', {detail: {serviceId: cfg.service || this.booking.service_id || null, resourceId: cfg.resource, eventId: this.booking.event_id || null}}));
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
// page left empty. bookingTheme ({schemes, base, themes: {name: {html, css,
// slots}}, i18n}) is added by the build. A theme's outermost element is .mb-card,
// and its optional form fields are marked data-field. Its pieces carry the
// part names a page can style with ::part(): card, steps, heading, day,
// slot, category, service, provider, providers, button, field, status,
// resource and logo; the chosen day, time, category, service and provider
// are also part "selected".
// The ready-made widget's i18n in `language`, English where a key is missing
function bookingI18n(language) {
  return Object.assign({}, bookingTheme.i18n.en, bookingTheme.i18n[bookingSpoken(language)]);
}

// accent="#rrggbb" as the scheme's main colour. Text on it is white or near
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
// scheme="mono". Where the script's address isn't known (a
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
  var mono = (el.getAttribute('logo') || el.getAttribute('scheme')) === 'mono';
  var pick = function() {
    var rgb = getComputedStyle(root.querySelector('.mb-card')).backgroundColor.match(/[\d.]+/g) || [];
    var dark = rgb.length >= 3 && rgb[3] !== '0' && (0.299 * rgb[0] + 0.587 * rgb[1] + 0.114 * rgb[2]) < 110;
    var src = new URL('makeplans-logo' + (mono ? '-mono' : '') + (dark ? '-dark' : '') + '.svg', bookingScript).href;
    if (img.src !== src) img.src = src;
  };
  img.addEventListener('error', written);
  pick();
  // scheme="auto" turns with the system
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', pick);
}

// The fields of the account's (or the service's) own booking form, as
// form_fields in GET /client and on a service lists them, made into the
// fields of the ready-made form. Name, email, phone and message are labelled
// in the widget's language; the others have the label the account gave them.
var bookingOwnLabels = {name: 'name', email: 'email', phone_number: 'phone', notes: 'notes'};
var bookingAutofill = {name: 'name', email: 'email', phone_number: 'tel', street: 'street-address', postal_code: 'postal-code', city: 'address-level2', state: 'address-level1', country_code: 'country', date_of_birth: 'bday'};
var bookingCountries = 'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW';
function bookingField(entry, i18n, language) {
  var name = entry && entry.name;
  var own = !entry.custom;
  // The terms and the number of people have their own places; a hidden field has nothing to ask
  if (!name || entry.type === 'hidden' || (own && (name === 'terms_accepted' || name === 'count'))) return null;
  var label = document.createElement('label');
  var span = document.createElement('span');
  var error = document.createElement('small');
  var text = (own && i18n[bookingOwnLabels[name]]) || entry.label || name;
  var field;
  var option = function(value, said) { return new Option(said === undefined ? value : said, value); };
  if (own && name === 'country_code') {
    var names = null;
    try { names = new Intl.DisplayNames(language, {type: 'region'}); } catch (e) {}
    field = document.createElement('select');
    field.append.apply(field, [option('', '')].concat(bookingCountries.split(' ').map(function(code) {
      return option(code, (names && names.of(code)) || code);
    }).sort(function(a, b) { return a.text.localeCompare(b.text, language); })));
  } else if (entry.type === 'select' && Array.isArray(entry.options)) {
    field = document.createElement('select');
    field.append.apply(field, [option('', '')].concat(entry.options.map(function(o) {
      return Array.isArray(o) ? option(o[1], o[0]) : option(o);
    })));
  } else if (entry.type === 'textarea') {
    field = document.createElement('textarea');
    field.rows = 2;
  } else {
    field = document.createElement('input');
    field.type = own && name === 'date_of_birth' ? 'date' : (['checkbox', 'email', 'tel', 'url', 'number'].indexOf(entry.type) >= 0 ? entry.type : 'text');
    if (field.type === 'checkbox') field.value = '1';
    if (field.type === 'email') {
      field.pattern = '[^@\\s]+@[^@\\s]+\\.[^@\\s]+';
      field.inputMode = 'email';
      error.setAttribute('data-invalid', i18n.email_invalid);
    }
  }
  // The phone number keeps the name it has in a form without form_fields
  field.name = own && name === 'phone_number' ? 'phonenumber' : name;
  field.required = !!entry.required;
  if (own && bookingAutofill[name]) field.autocomplete = bookingAutofill[name];
  error.hidden = true;
  error.setAttribute('data-error', '');
  error.setAttribute('data-required', i18n.required);
  span.textContent = text;
  label.className = 'bk-field';
  label.setAttribute('data-field', name);
  if (field.type === 'checkbox') {
    label.className += ' bk-check';
    label.append(field, span, error);
  } else {
    field.setAttribute('part', 'field');
    if (!entry.required && text.indexOf('(') < 0) {
      var em = document.createElement('em');
      em.textContent = '(' + i18n.optional + ')';
      span.append(' ', em);
    }
    label.append(span, field, error);
  }
  return label;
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

// A theme's own fonts, which are files beside the script as the logo is.
// They are made known to the page the first time the theme is shown, and
// the browser fetches one when there is text for it: a page without the
// theme loads none of them. A shadow root can't declare a font, so the page
// is told. Where the script's address isn't known (a bundler) the theme is
// shown in the next font it names.
function bookingFonts(theme) {
  if (theme.fontsKnown || !theme.fonts || !theme.fonts.length) return theme;
  theme.fontsKnown = true;
  if (!bookingScript || typeof FontFace === 'undefined' || !document.fonts) return theme;
  theme.fonts.forEach(function(font) {
    try {
      document.fonts.add(new FontFace(font.family, 'url("' + new URL(font.file, bookingScript).href + '") format("woff2")',
        {weight: font.weight || 'normal', stretch: font.stretch || 'normal', style: font.style || 'normal', unicodeRange: font.unicodeRange || 'U+0-10FFFF', display: 'swap'}));
    } catch (e) {}
  });
  return theme;
}

// The theme an element names with theme="…", or the default one: also for a
// name there is no theme of, which is said once in the console
var bookingDefaultTheme = 'san-francisco';
var bookingUnknownThemes = {};
function bookingThemeOf(el) {
  var name = el.getAttribute('theme');
  if (name && Object.prototype.hasOwnProperty.call(bookingTheme.themes, name)) return bookingFonts(bookingTheme.themes[name]);
  if (name && !bookingUnknownThemes[name]) {
    bookingUnknownThemes[name] = true;
    console.warn('<' + el.localName + '> has theme="' + name + '", and there is no such theme: ' + bookingDefaultTheme + ' is shown. The themes are ' + Object.keys(bookingTheme.themes).join(', ') + '.');
  }
  return bookingTheme.themes[bookingDefaultTheme];
}

function bookingThemed(el) {
  var i18n = bookingI18n(el.language);
  var escape = function(text) {
    return text.replace(/[&<>"]/g, function(c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; });
  };
  var theme = bookingThemeOf(el);
  var html = theme.html.replace(/\{(\w+)\}/g, function(all, key) { return key in i18n ? escape(i18n[key]) : all; });
  var root = el.attachShadow({mode: 'open'});
  root.innerHTML = html;
  bookingStyles(root, bookingTheme.schemes + bookingTheme.base + theme.css);
  bookingSpeak(root.querySelector('.mb-card'), el.language);

  var asked = {name: true, email: true};
  (el.getAttribute('fields') || 'name email phonenumber notes').split(/[\s,]+/).forEach(function(name) {
    asked[name.replace('*', '')] = asked[name.replace('*', '')] || name.slice(-1) === '*';
  });
  root.querySelectorAll('[data-field]').forEach(function(label) {
    var required = asked[label.getAttribute('data-field')];
    if (required === undefined) return label.remove();
    label.querySelector('[name]').required = required;
    if (!required) label.querySelector('span').insertAdjacentHTML('beforeend', ' <em>(' + escape(i18n.optional) + ')</em>');
  });

  if (el.getAttribute('mode') === 'popup') {
    var dialog = document.createElement('dialog');
    dialog.className = 'mb-host';
    dialog.setAttribute('aria-label', i18n.title);
    bookingSpeak(dialog, el.language);
    dialog.appendChild(root.querySelector('.mb-card'));
    dialog.firstChild.insertAdjacentHTML('beforeend', '<button type="button" class="mb-close" data-close aria-label="' + escape(i18n.close) +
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
  static observedAttributes = ['account', 'service-id', 'event-id', 'category-id', 'categories', 'resource-id', 'provider', 'timezone', 'event-template'];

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
    // Read once, here: the texts are written into the card now
    this.language = bookingLanguage(this);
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
      // An event is chosen and gone on with in one press
      else if (button.hasAttribute('data-event') || button.hasAttribute('data-choose-event')) {
        self.choose(button.getAttribute('data-key'));
        if (self.elsewhere) self.handoff(); else self.go('details');
      }
      else if (button.hasAttribute('data-more-events')) { self.rows += 20; self.render(); }
      // In a calendar of events one is chosen to read about, and signed up for from there
      else if (button.hasAttribute('data-calendar-event')) {
        self.choose(button.getAttribute('data-key'));
        // It is written out under the calendar, which can be below what is on screen
        var chosen = self.part('chosen');
        if (chosen.scrollIntoView) chosen.scrollIntoView({block: 'nearest', behavior: 'smooth'});
      }
      else if (button.hasAttribute('data-sign-up')) { if (self.elsewhere) self.handoff(); else self.go('details'); }
      // A week or a month on, by what the calendar shows
      else if (button.hasAttribute('data-calendar-turn')) {
        var turns = +button.getAttribute('data-calendar-turn');
        self.period = self.span === 'month' ? bookingMonthAfter(self.period, turns) : bookingDayAfter(self.period, 7 * turns);
        self.picked = null;
        self.store.set({slot: null});
      }
      // Today's week or month: the calendar finds which from the day
      else if (button.hasAttribute('data-calendar-now')) { self.period = bookingParts(new Date()).day; self.picked = null; self.store.set({slot: null}); }
      // A day of a month that has no room for its events: they are shown under
      // it. A day of the month before or after goes to that month.
      else if (button.hasAttribute('data-calendar-pick')) { self.picked = self.period = button.getAttribute('data-key'); self.store.set({slot: null}); }
      else if (button.hasAttribute('data-page')) self.turn(+button.getAttribute('data-page'));
      // The next free time, where a theme offers it over the days: chosen as
      // a time among them is, and the way on is the same button
      else if (button.hasAttribute('data-next-slot')) self.choose(button.getAttribute('data-key'));
      else if (button.hasAttribute('data-continue')) { if (self.elsewhere) self.handoff(); else self.go('details'); }
      else if (button.hasAttribute('data-back')) self.go('time');
      else if (button.hasAttribute('data-service') || button.hasAttribute('data-choose')) self.pick(button.getAttribute('data-key'));
      else if (button.hasAttribute('data-choose-provider')) { self.chooseProvider(button.getAttribute('data-key')); self.focusStep(); }
      else if (button.hasAttribute('data-change-provider')) self.go('provider');
      else if (button.hasAttribute('data-providers-retry')) { self.providers = null; self.load(); }
      else if (button.hasAttribute('data-category')) self.narrow(button.getAttribute('data-key'));
      else if (button.hasAttribute('data-change-category')) self.go('category');
      else if (button.hasAttribute('data-category-up')) self.up();
      // The only service of a category was not chosen from a list: back to the categories
      else if (button.hasAttribute('data-change-service')) self.go(self.single ? 'category' : 'service');
      else if (button.hasAttribute('data-retry') || button.hasAttribute('data-services-retry')) self.load();
      else if (button.hasAttribute('data-next')) self.store.jump();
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
      var radios = Array.from(event.target.closest('[data-days], [data-slots]').querySelectorAll('[role=radio]:not(:disabled)'));
      var next = radios[radios.indexOf(event.target) + (getComputedStyle(event.target).direction === 'rtl' ? -step : step)];
      if (next) { event.preventDefault(); next.focus(); next.click(); }
    });

    this.root.addEventListener('change', function(event) {
      if (event.target.hasAttribute('data-zone-select')) bookingSetZone(event.target.value);
      if (event.target.hasAttribute('data-count-select') || event.target.hasAttribute('data-seats-select')) self.store.recount(event.target.value);
      if (event.target.hasAttribute('data-provider-select')) self.chooseProvider(event.target.value);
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
    // How the events are shown is this element's own; the events are the same
    if (name === 'event-template') return this.render();
    // Whether the visitor chooses the provider: one they chose is let go of
    if (name === 'provider') {
      var begun = this.state !== 'idle' || this.listState !== 'idle' || !!this.providers;
      this.providerChosen = false;
      if (!this.providerFromLink) this.use(this.getAttribute('resource-id'));
      this.render();
      if (this.isConnected && begun) this.load();
      return;
    }
    var cfg = bookingConfig(this);
    var loaded = this.state !== 'idle' || this.listState !== 'idle' || !!this.providers;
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
    this.choosing = !cfg.service && !cfg.event;
    this.services = null;
    this.currency = null; // the account's, for the prices in the list
    this.terms = undefined; // whether the account has terms to accept, once it has said
    this.ruled = null; // the account and service whose rules the form follows
    this.elsewhere = false; // the booking is finished on the account's booking site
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
    this.providers = null; // how the provider of the service is chosen, and which there are
    this.providerChosen = false; // the visitor has chosen one in the provider step ("any" is a choice)
    this.providerFromLink = false; // a link opened the widget for one provider
    this.wantedTime = null; // a time a link named, kept until the provider is chosen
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
      this.stale = false; // its times are on screen while new ones are fetched
      this.day = null;
      this.tallest = 0;
      this.rows = 20; // how many events are listed
      this.period = null; // the first day of the week or month of events shown
      this.picked = null; // the day of a month whose events are shown, where there is no room for every day's
      this.begun = false; // an element for one event has gone to its form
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
      self.join(self.configForService(null, {category: inside.length ? null : item.id}));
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

  // What the element is set to for another service (null: none yet). A
  // provider the visitor chose was one of the service left, and is let go
  // of; one the page named stays.
  configForService(service, more) {
    var cfg = Object.assign({}, this.cfg, {service: service}, more);
    if (this.canChooseProvider()) cfg.resource = null;
    this.providerChosen = false;
    return cfg;
  }

  // The service the visitor chose in the list, or a link named: on to its times
  pick(service) {
    service = parseInt(service, 10);
    if (service !== this.cfg.service) this.join(this.configForService(service));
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
    this.rules();
    if (this.sorting && !this.categories) return this.sort().then(function() { if (self.categories) return self.load(); });
    // The visitor has a category to choose before anything more is fetched
    if (this.sorted && !this.cfg.category && !this.cfg.service) return Promise.resolve();
    var listed = this.choosing ? this.list() : null;
    if (!this.cfg.service && !this.cfg.event) return Promise.resolve(listed).then(function() { if (self.cfg.service) return self.load(); });
    // How the provider is chosen, where the visitor may: the service says.
    // In a step of its own the times wait for the choice; where one must be
    // chosen in the list, the first is to begin with.
    if (this.cfg.service && !this.cfg.event && this.canChooseProvider()) {
      var found = this.providers;
      if (!found || found.key !== this.cfg.api + ' ' + this.cfg.service || !found.settled) return this.loadProviders().then(function() { return self.load(); });
      var how = this.providerMode();
      if (how === 'step' && !this.providerChosen) return Promise.resolve();
      if (how === 'required' && !found.list.some(function(provider) { return provider.id === self.cfg.resource; })) this.showProvider(found.list[0]);
    }
    // Its own promise, which is done when this element has drawn what came
    if (this.state === 'loading' || this.state === 'ready') return this.loading;
    this.state = 'loading';
    this.render();
    var store = this.store;
    this.loading = store.load(this.cfg).then(function() {
      if (self.store !== store) return;
      self.state = 'ready';
      self.stale = false;
      self.render();
      return self.only();
    }, function() {
      if (self.store !== store) return;
      self.state = 'error';
      self.stale = false;
      self.render();
    });
    return this.loading;
  }

  // Whether the visitor may choose the provider here: not where the page has
  // named one (resource-id, or a link that opened the widget for one) or
  // has said provider="none"
  canChooseProvider() {
    return !this.providerFromLink && !this.hasAttribute('resource-id') && this.getAttribute('provider') !== 'none';
  }

  // How the visitor chooses the provider of the service shown: 'step',
  // 'optional', 'required', or 'none' when they don't
  providerMode() {
    var found = this.providers;
    if (!found || !found.mode || found.key !== this.cfg.api + ' ' + this.cfg.service || !this.canChooseProvider()) return 'none';
    return found.mode;
  }

  // Finds out how the provider of the service is chosen, and which there
  // are: the service's settings say how, and its providers are asked for
  // only when the visitor is to choose. With one provider, or none, there is
  // nothing to choose. Resolves when it is known, or can't be.
  loadProviders() {
    var self = this;
    var cfg = this.cfg;
    var key = cfg.api + ' ' + cfg.service;
    if (this.providers && this.providers.key === key) return this.providers.ready;
    var mine = this.providers = {key: key, mode: null, any: false, list: null, failed: false, settled: false, ready: null};
    // The times are asked for meanwhile, as they are without this: they are
    // the service's, whichever provider is shown
    if (bookingServiceKinds[key] !== 'attendance' && this.store.kind !== 'event') this.store.fetch(cfg).catch(function() {});
    // The page's own markup has a step for it, a list, both or neither: the
    // way the service asks for where there is a place for it, else the other
    var stepped = !!this.root.querySelector('[data-step="provider"]') && !!this.root.querySelector('template[data-part="provider"]');
    var listed = !!this.root.querySelector('select[data-provider-select]');
    mine.ready = bookingServiceInfo(cfg).then(function(info) {
      var said = info && info.booking_type !== 'attendance' ? bookingProviderMode(info) : null;
      if (!said || said.mode === 'none' || (!stepped && !listed)) return;
      var mode = said.mode === 'step' ? (stepped ? 'step' : (said.any ? 'optional' : 'required')) : (listed ? said.mode : 'step');
      // The step is shown while its providers are fetched
      if (mode === 'step' && self.providers === mine) {
        mine.mode = 'step';
        mine.any = said.any;
        self.render();
      }
      return bookingProviders(cfg).then(function(list) {
        mine.list = list;
        mine.mode = list.length > 1 ? mode : null;
        mine.any = said.any;
      }, function() {
        // The step says so, with a way to try again; a list is left out
        mine.failed = mode === 'step';
        mine.mode = mine.failed ? 'step' : null;
        mine.any = said.any;
      });
    }).then(function() {
      mine.mode = mine.mode || 'none';
      mine.list = mine.list || [];
      mine.settled = true;
      if (self.providers === mine) self.render();
    });
    return mine.ready;
  }

  // Shows the times of `provider`, which the visitor did not choose
  showProvider(provider) {
    this.use(provider.id);
    if (!this.store.title) this.store.title = provider.title;
  }

  // The provider the visitor chose (nothing: any of them): on to its times.
  // The times are the service's and already fetched, so they are there at
  // once, for as many as were asked for and from the day that was shown.
  chooseProvider(resource) {
    var self = this;
    var found = this.providers || {list: []};
    resource = parseInt(resource, 10) || null;
    var was = this.store;
    var day = this.day;
    var time = (was.slot && was.slot.id) || this.wantedTime;
    this.wantedTime = null;
    this.providerChosen = true;
    this.use(resource);
    var store = this.store;
    if (store !== was) {
      var named = (found.list || []).filter(function(provider) { return provider.id === resource; })[0];
      if (named && !store.title) store.title = named.title;
      if ((store.count || null) !== (was.count || null) || (store.from || null) !== (was.from || null)) {
        store.count = was.count;
        store.from = was.from;
        if (store.request) store.reload();
      }
      this.day = day;
    }
    this.step = 'time';
    this.dispatchEvent(new CustomEvent('makeplans-booking:provider', {bubbles: true, detail: {resourceId: resource}}));
    var loading = this.load().then(function() {
      // The time that was chosen stays chosen where this provider has it too
      var same = time && self.store === store && !store.slot && (store.slots || []).filter(function(slot) { return slot.id === time; })[0];
      if (same) store.set({slot: same});
    });
    this.render();
    return loading;
  }

  // An element for one event (event-id) follows the rules of the event's
  // service, and starts on the form when the event can be signed up for
  only() {
    var self = this;
    var store = this.store;
    var event = this.cfg.event && store.slots[0];
    if (!event || this.begun) return;
    this.begun = true;
    if (!this.cfg.service && event.raw.service) this.cfg.service = event.raw.service.id;
    return this.rules().then(function() {
      if (self.store !== store || store.booked || store.slot || self.elsewhere || !bookingOpen(store, event)) return;
      self.step = 'details';
      store.set({slot: event});
    });
  }

  // What the account asks of a booking: whether its terms must be accepted.
  // An account that can't be asked counts as asking nothing.
  rules() {
    var self = this;
    var cfg = this.cfg;
    return Promise.all([bookingAccount(cfg), cfg.service ? bookingServiceInfo(cfg) : null]).then(function(answers) {
      var account = answers[0];
      var service = answers[1];
      if (self.cfg.api !== cfg.api || self.cfg.service !== cfg.service) return;
      var first = self.terms === undefined;
      self.currency = account && account.currency;
      self.terms = !!(account && account.require_terms_acceptance);
      // The account's own word for a provider: "Hairdresser", "Room"
      self.providerName = (account && typeof account.resource_title === 'string' && account.resource_title.trim()) || '';
      if (first && self.terms && !self.root.querySelector('form [name="terms_accepted"]')) console.error('<makeplans-booking>: the account requires its terms accepted, and the form has no checkbox named terms_accepted.');
      // Confirmed with BankID or Vipps, which is done on the account's booking site
      self.elsewhere = !!account && ['id_porten', 'vipps'].indexOf(account.verification_method) >= 0;
      // A service with a form of its own has that one, else the account's
      var fields = service && Array.isArray(service.form_fields) ? service.form_fields : account && account.form_fields;
      self.shape(Array.isArray(fields) ? fields : null, account);
      self.ruled = cfg.api + ' ' + (cfg.service || '');
      self.render();
    });
  }

  // The ready-made form with the fields the account asks for. Not for a
  // page with its own markup, nor one that says which fields with `fields`.
  shape(entries, account) {
    var self = this;
    if (!entries || this.root === this || this.hasAttribute('fields')) return;
    var sign = JSON.stringify(entries);
    if (sign === this.shaped) return;
    this.shaped = sign;
    var i18n = bookingI18n(self.language);
    var form = this.root.querySelector('form');
    var before = form.querySelector('[data-terms]') || form.querySelector('[data-submit]');
    form.querySelectorAll('[data-field]').forEach(function(label) { label.remove(); });
    this.places = {}; // where each field's value goes in the booking, by the field's name
    entries.forEach(function(entry) {
      var label = bookingField(entry, i18n, self.language);
      if (!label) return;
      self.places[label.querySelector('[name]').name] = entry;
      before.parentNode.insertBefore(label, before);
    });
    // The account's own country is where a country starts
    if (this.places.country_code && !this.store.fields.country_code && account && account.country_code) this.store.fields.country_code = String(account.country_code).toUpperCase();
  }

  // The time chosen, to book on the account's booking site: for an account
  // that confirms bookings in a way the widget can't
  handoff() {
    var slot = this.store.slot;
    var query = new URLSearchParams();
    if (this.cfg.service) query.set('booking[service_id]', this.cfg.service);
    if (this.store.kind === 'event') query.set('booking[event_id]', slot.raw.id);
    else {
      query.set('booking[booked_from]', slot.raw.timestamp);
      query.set('booking[booked_to]', slot.raw.timestamp_end);
    }
    if (this.cfg.resource) query.set('booking[resource_id]', this.cfg.resource);
    if (this.store.people() > 1) query.set('booking[count]', this.store.people());
    window.open(bookingClient(this.cfg).base + '/bookings/new?' + query, '_blank', 'noopener');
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
    if (service && service !== this.cfg.service) this.join(this.configForService(service));
    // A provider the link names is the page's choice, as resource-id is.
    // Without one, a provider the visitor chose here earlier is still chosen.
    resource = parseInt(resource, 10) || null;
    if (resource || !this.providerChosen) {
      this.providerFromLink = !!resource;
      this.providerChosen = false;
      this.use(resource || this.getAttribute('resource-id'));
    }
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
    var begin = function() {
      var slot = (self.store.slots || []).find(function(s) { return s.id === time; });
      if (slot && (self.store.kind !== 'event' || bookingOpen(self.store, slot))) {
        self.step = 'details';
        self.store.set({slot: slot});
      }
      self.focusStep();
    };
    loading.then(function() {
      // The time is one of any provider's. Where the provider is chosen in a
      // step first, any of them is the choice when that can be chosen; when
      // one must be, the time is kept for the provider the visitor chooses.
      // Where one must be chosen in the list and the one shown doesn't have
      // the time, a provider that has it is shown
      var has = function(s) { return s.id === time; };
      if (self.providerMode() === 'required' && !self.providerChosen && !(self.store.slots || []).some(has)) {
        return self.store.fetch(self.cfg).then(function(items) {
          var raw = items.filter(function(item) { return item.timestamp === time; })[0];
          var free = (raw && raw.available_resources) || [];
          var other = self.providers.list.filter(function(provider) { return free.indexOf(provider.id) >= 0; })[0];
          if (!other) return begin();
          self.showProvider(other);
          return self.load().then(begin);
        }, begin);
      }
      if (self.providerMode() !== 'step' || self.providerChosen) return begin();
      if (!self.providers.any) {
        self.wantedTime = time;
        return self.focusStep();
      }
      self.providerChosen = true;
      return self.load().then(begin);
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
    var slot = this.store.slots.find(function(s) { return s.id === timestamp; });
    this.store.set({slot: slot});
    if (this.store.kind === 'event') this.dispatchEvent(new CustomEvent('makeplans-booking:event', {bubbles: true, detail: {eventId: slot.raw.id}}));
    else this.dispatchEvent(new CustomEvent('makeplans-booking:slot', {bubbles: true}));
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
    // A month of days: to the month before or after with a free day, and its first one
    if (this.monthly()) {
      var month = bookingMonthOf(this.day);
      var others = days.filter(function(day) { return by > 0 ? bookingMonthOf(day) > month : bookingMonthOf(day) < month; });
      if (!others.length) return;
      var to = bookingMonthOf(others[by > 0 ? 0 : others.length - 1]);
      this.day = others.filter(function(day) { return bookingMonthOf(day) === to; })[0];
    } else {
      this.first = Math.max(0, Math.min(from + by * 5, days.length - 5));
      this.day = days[by > 0 ? Math.max(this.first, from + 5) : this.first];
    }
    this.store.set({slot: null});
    // An arrow that just became disabled can't keep the focus
    if (this.root.querySelector('[data-page="' + by + '"]').disabled) this.part('days').querySelector('[aria-checked="true"]').focus();
  }

  // The days are a strip of five, or the weeks of a month where the theme's
  // [data-days] says data-span="month"
  monthly() {
    return this.part('days').getAttribute('data-span') === 'month';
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
    if (this.providerMode() === 'step' && (!this.providerChosen || this.step === 'provider')) return 'provider';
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
    this.root.querySelectorAll('[data-service-chosen]').forEach(function(el) { el.hidden = !named; });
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
      if (minutes) minutes.textContent = service.interval ? new Intl.NumberFormat(self.language, {style: 'unit', unit: 'minute'}).format(service.interval) : '';
      if (price) price.textContent = bookingPrice(self.language, service.price, self.currency);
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

  // The providers to choose from, in the step or in the list on the time
  // step, and the name of the one chosen wherever the markup has a place
  // for it
  renderProviders() {
    var self = this;
    var found = this.providers || {};
    var mode = this.providerMode();
    var list = (mode !== 'none' && found.list) || [];
    var any = mode !== 'none' && found.any;
    var chosen = list.filter(function(provider) { return provider.id === self.cfg.resource; })[0] || null;
    // The account's word for a provider, where it has one, in place of the widget's
    this.root.querySelectorAll('[data-provider-name]').forEach(function(el) {
      var select = el.matches('select');
      if (!el.hasAttribute('data-text')) el.setAttribute('data-text', select ? el.getAttribute('aria-label') || '' : el.textContent);
      var text = self.providerName || el.getAttribute('data-text');
      if (select) el.setAttribute('aria-label', text); else el.textContent = text;
    });
    // What "any of them" is called, as the element that shows it says in data-any
    var called = function(el, provider) { return provider ? provider.title : (el.getAttribute('data-any') || ''); };
    var stepped = mode === 'step';
    this.root.querySelectorAll('[data-provider-chosen]').forEach(function(el) { el.hidden = !stepped || !self.providerChosen; });
    this.root.querySelectorAll('[data-provider-title]').forEach(function(el) { el.textContent = stepped && self.providerChosen ? called(el, chosen) : ''; });
    this.part('providers-loading').hidden = !stepped || !!found.list || found.failed;
    this.part('providers').hidden = !stepped || !found.list || found.failed;
    this.part('providers-empty').hidden = !stepped || !found.failed;
    var rows = this.part('providers');
    if (stepped && found.list && this.root.querySelector('template[data-part="provider"]')) {
      this.fill(rows, 'provider', (any ? [null] : []).concat(list), function(node, provider) {
        // The template is the button itself, or has it inside
        var button = node.matches('[data-choose-provider]') ? node : node.querySelector('[data-choose-provider]') || node;
        var title = node.querySelector('[data-title]') || button;
        var current = self.providerChosen && provider === chosen;
        button.setAttribute('data-key', provider ? provider.id : '');
        title.textContent = called(rows, provider);
        node.toggleAttribute('data-any', !provider);
        if (current) button.setAttribute('aria-current', 'true');
        [node, button].forEach(function(el) {
          if (el.hasAttribute('part')) el.part.toggle('selected', current);
        });
      });
    }
    // In the list on the time step
    var select = this.root.querySelector('select[data-provider-select]');
    var listed = !!select && (mode === 'optional' || mode === 'required');
    this.part('provider').hidden = !listed;
    if (!listed) return;
    var sign = (any ? 'any ' : '') + list.map(function(provider) { return provider.id + ' ' + provider.title; }).join('|');
    if (select.getAttribute('data-list') !== sign) {
      select.setAttribute('data-list', sign);
      select.replaceChildren.apply(select, (any ? [new Option(called(select, null), '')] : []).concat(list.map(function(provider) {
        return new Option(provider.title, provider.id);
      })));
    }
    select.value = chosen ? chosen.id : '';
    this.part('provider-label').textContent = called(select, chosen);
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
    var steps = (this.sorted ? ['category'] : []).concat(this.choosing && !this.single ? ['service'] : [], this.providerMode() === 'step' ? ['provider'] : [], ['time', 'details', 'done']);
    // Until the categories are there, the step line is the one without them
    var place = function(name) { return steps.indexOf(name === 'category' && !self.sorted ? 'service' : name); };

    // One step is shown at a time. A theme whose card says data-flow="page"
    // keeps them all on the page, the booking's own steps that is, until it
    // is made: each says with data-state if it is done, current or to do,
    // and the theme shows a done one as a line and a coming one as a name
    var paged = !!this.root.querySelector('[data-flow="page"]') && step !== 'done';
    this.root.querySelectorAll('[data-step]').forEach(function(el) {
      var name = el.getAttribute('data-step');
      var at = steps.indexOf(name);
      el.hidden = name !== step && (!paged || name === 'done' || at < 0);
      el.setAttribute('data-state', name === step ? 'current' : (at < place(step) ? 'done' : 'todo'));
    });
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
    this.renderProviders();
    this.part('status').textContent = this.message;
    this.part('status').hidden = !this.message;

    // A service with events has them listed where the times would be, and
    // the step is named for them
    var eventful = this.store.kind === 'event';
    this.root.querySelectorAll('[data-text-time]').forEach(function(el) { el.textContent = el.getAttribute(eventful && el.hasAttribute('data-text-event') ? 'data-text-event' : 'data-text-time'); });
    if (eventful && !this.warned && !this.root.querySelector('[data-events]')) {
      this.warned = true;
      console.error('<makeplans-booking>: the service has events to sign up for, and the markup has no [data-events] to list them in.');
    }
    var days = this.days();
    var full = this.state === 'ready' && !days.length;
    // Times being fetched again (for another number of people, say) stay
    // where they are until the new ones are there, dimmed and out of reach:
    // the card keeps its height, and nothing old can be chosen
    var stale = !!this.stale && this.state !== 'ready' && this.state !== 'error' && !eventful && days.length > 0;
    this.part('loading').hidden = stale || (this.state !== 'loading' && this.state !== 'idle');
    var picker = this.part('picker');
    picker.hidden = (this.state !== 'ready' && !stale) || full || eventful;
    picker.toggleAttribute('data-stale', stale);
    picker.inert = stale;
    if (stale) picker.setAttribute('aria-busy', 'true'); else picker.removeAttribute('aria-busy');
    // A theme with [data-next-up] names the next free time there, with a
    // button that chooses it, wherever the days and their times are shown
    var hero = this.root.querySelector('[data-next-up]');
    var offered = !!hero && !picker.hidden;
    if (hero) hero.hidden = !offered;
    // As a calendar of a week or a month, where the service shows its events
    // so, or the page says how (event-template, whatever the service says),
    // and the markup has a place for it. Not the one event of an element with event-id.
    var asked = this.getAttribute('event-template');
    var span = (eventful && !this.cfg.event && this.root.querySelector('[data-event-calendar]') && bookingSpan(asked || this.store.template)) || null;
    this.span = span;
    this.part('events').hidden = this.state !== 'ready' || full || !eventful || !!span;
    this.part('more-events').hidden = this.state !== 'ready' || !eventful || !!span || (this.store.slots || []).length <= this.rows;
    this.part('event-calendar').hidden = this.state !== 'ready' || full || !span;
    // A calendar needs the width; the form and what follows are as wide as ever
    this.root.querySelectorAll('.mb-card').forEach(function(card) { card.toggleAttribute('data-wide', !!span && step === 'time'); });
    if (this.part('duration').parentNode) this.part('duration').parentNode.hidden = eventful;
    this.part('empty').hidden = this.state !== 'error' && !full;
    // Full, with free times further on: says when, with a button to go there
    var next = full && this.store.next && this.part('empty-text').getAttribute('data-text-next');
    this.part('empty-text').textContent = next ? next.replace('{date}', bookingDay(self.language, this.store.next, {weekday: 'long', day: 'numeric', month: 'long'})) : this.part('empty-text').getAttribute(full ? (eventful && this.part('empty-text').hasAttribute('data-text-none') ? 'data-text-none' : 'data-text-full') : 'data-text-error');
    this.part('retry').hidden = full;
    this.part('next').hidden = !next;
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
    if (any) this.part('duration').textContent = new Intl.NumberFormat(self.language, {style: 'unit', unit: 'minute'}).format(Math.round((any.end - any.start) / 60000));

    if (this.state === 'ready' && !full && span) this.renderCalendar(slot, span);
    else if (this.state === 'ready' && !full && eventful) this.renderEvents();
    else if (this.state === 'ready' && !full) {
      // A time chosen in another widget decides the day shown here
      if (slot && slot !== this.seen) this.day = slot.day;
      if (days.indexOf(this.day) < 0) this.day = days[0];
      this.seen = slot;
      this.renderPicker(days, slot);
      if (offered) this.renderNext();
    }

    // The done step shows the parts marked for the booking's state; a part
    // can be marked for several
    var booking = this.store.booking;
    var now = bookingStanding(booking);
    this.root.querySelectorAll('[data-pending], [data-payment], [data-approval], [data-confirmed], [data-lapsed]').forEach(function(el) {
      el.hidden = !el.hasAttribute('data-' + now);
    });
    if (now === 'payment') this.part('pay').href = booking.payment_url;
    var via = booking && booking.verification_method === 'sms' ? 'sms' : 'email';
    this.root.querySelectorAll('[data-by]').forEach(function(el) { el.hidden = el.hidden || el.getAttribute('data-by') !== self.cfg.verification; });
    this.root.querySelectorAll('[data-via]').forEach(function(el) { el.hidden = el.hidden || el.getAttribute('data-via') !== via; });
    var verify = this.part('verify');
    verify.disabled = !!this.verifying;
    verify.textContent = verify.getAttribute(this.verifying ? 'data-sending' : 'data-label');
    // The provider by name: the one shown, or after a booking for any of
    // them, the one Makeplans picked. On the time step it is named where it
    // was chosen, when the visitor chose it.
    var chooses = this.providerMode() !== 'none';
    var given = chooses && !this.cfg.resource && booking && (this.providers.list || []).filter(function(provider) { return provider.id === booking.resource_id; })[0];
    var provider = this.cfg.resource ? this.store.title : (given ? given.title : '');
    this.root.querySelectorAll('[data-resource]').forEach(function(el) { el.textContent = chooses && el.closest('[data-step="time"]') ? '' : provider; });
    this.root.querySelectorAll('[data-email]').forEach(function(el) { el.textContent = self.store.fields[via === 'sms' ? 'phonenumber' : 'email'] || ''; });
    // "Add to calendar" is the booking as a calendar file from Makeplans
    if (this.store.booking) this.part('calendar').href = bookingClient(this.cfg).calendarUrl(this.store.booking.id, this.store.booking.token);
    // "Change or cancel" is the booking's own page on the account's booking
    // site, where the customer can do what the account allows
    if (this.store.booking) this.part('manage').href = bookingClient(this.cfg).base + '/bookings/' + encodeURIComponent(this.store.booking.id) + '?token=' + encodeURIComponent(this.store.booking.token);

    if (slot) {
      var when = this.when(slot);
      // An event with a name of its own is named, unless the service just chosen says the same
      var called = eventful && slot.raw.title;
      if (called && (this.part('service-chosen').hidden || !slot.raw.service || called !== slot.raw.service.title)) when = called + ', ' + when;
      this.root.querySelectorAll('[data-when]').forEach(function(el) { el.textContent = when; });
    }
    this.root.querySelectorAll('form [name]').forEach(function(field) {
      var value = self.store.fields[field.name] || '';
      if (bookingChoice(field)) field.checked = field.value === value;
      else if (field !== self.active()) field.value = value;
    });
    // How many, for a service that takes more than one: chosen with the
    // times, and said again with the time chosen
    var store = this.store;
    var many = !eventful && store.max > 1;
    // For an event it is asked with the form, when the event is known: as
    // many as the event takes and has places for
    var range = eventful && slot ? store.seats(slot) : null;
    var seats = this.root.querySelector('[data-seats-select]');
    this.part('seats').hidden = !seats || !range || range.max <= 1;
    if (seats && range && range.max > 1) {
      if (seats.getAttribute('data-span') !== range.min + '-' + range.max) {
        seats.setAttribute('data-span', range.min + '-' + range.max);
        seats.replaceChildren.apply(seats, Array.from({length: Math.min(range.max - range.min + 1, 100)}, function(none, i) {
          return new Option(new Intl.NumberFormat(self.language).format(range.min + i), range.min + i);
        }));
      }
      seats.value = store.people();
    }
    var counter = this.root.querySelector('[data-count-select]');
    this.part('count').hidden = !many || !counter;
    if (many && counter) {
      var span = store.min + '-' + store.max;
      if (counter.getAttribute('data-span') !== span) {
        counter.setAttribute('data-span', span);
        counter.replaceChildren.apply(counter, Array.from({length: Math.min(store.max - store.min + 1, 100)}, function(none, i) {
          return new Option(new Intl.NumberFormat(self.language).format(store.min + i), store.min + i);
        }));
      }
      counter.value = store.people();
      this.part('count-label').textContent = counter.getAttribute('aria-label') + ' ' + new Intl.NumberFormat(self.language).format(store.people());
    }
    this.root.querySelectorAll('[data-count-text]').forEach(function(el) {
      el.textContent = (many || eventful) && store.people() > 1 ? el.getAttribute('data-label') + ' ' + new Intl.NumberFormat(self.language).format(store.people()) : '';
    });
    // What the time chosen costs, for as many as it is for: the time's own
    // price where it has one, else the service's. An event costs only what
    // the event itself says: a booking for it never takes the service's price
    var each = slot && slot.raw.price != null ? slot.raw.price : (eventful ? null : store.price);
    // Like the time itself, it stays as it was once the booking is made and the time no longer offered
    if (slot) {
      var total = bookingPrice(self.language, Number(each) * store.people(), this.currency);
      this.root.querySelectorAll('[data-total]').forEach(function(el) { el.textContent = total; });
    }
    // The account's terms: a box to tick, only for an account that requires
    // it, with a link to the terms on its booking site
    var accept = this.root.querySelector('form [name="terms_accepted"]');
    if (accept) {
      (accept.closest('[data-terms]') || accept.closest('label') || accept).hidden = !this.terms;
      accept.disabled = !this.terms;
      accept.required = !!this.terms;
      this.root.querySelectorAll('[data-terms-link]').forEach(function(link) { link.href = bookingClient(self.cfg).base + '/terms'; });
    }
    var submit = this.part('submit');
    submit.disabled = !!this.sending;
    submit.textContent = submit.getAttribute(this.sending ? 'data-sending' : (eventful && submit.hasAttribute('data-label-event') ? 'data-label-event' : 'data-label'));
  }

  // The events, soonest first, each under its month where the template has
  // a place for it. One that is full or closed for sign-up says so and can't
  // be chosen.
  renderEvents() {
    var self = this;
    var store = this.store;
    var list = this.part('events');
    if (!this.root.querySelector('template[data-part="event"]')) return;
    var described = this.getAttribute('descriptions') !== 'false';
    var open = Array.from(list.querySelectorAll('[data-event-about][open]')).map(function(el) { return el.getAttribute('data-for'); });
    var month = '';
    this.fill(list, 'event', store.slots.slice(0, this.rows), function(node, slot) {
      var raw = slot.raw;
      var button = node.matches('[data-event]') ? node : node.querySelector('[data-event]') || node;
      var set = function(name, text) {
        var el = node.querySelector('[data-event-' + name + ']');
        if (el) el.textContent = text || '';
        return el;
      };
      var can = bookingOpen(store, slot);
      var left = raw.availability;
      var places = node.querySelector('[data-event-places]');
      var choose = node.querySelector('[data-choose-event]'); // at the end of the description
      var description = node.querySelector('[data-event-description]');
      var about = node.querySelector('[data-event-about]');
      var heading = set('month', bookingDay(self.language, slot.day, {month: 'long', year: 'numeric'}));
      if (heading) heading.hidden = slot.day.slice(0, 7) === month;
      month = slot.day.slice(0, 7);
      button.setAttribute('data-key', slot.id);
      button.disabled = !can;
      if (choose) { choose.setAttribute('data-key', slot.id); choose.hidden = !can; }
      set('when', self.when(slot));
      set('title', raw.title && (!raw.service || raw.title !== raw.service.title) ? raw.title : '');
      set('resource', raw.resource && !self.cfg.resource ? raw.resource.title : '');
      set('price', bookingPrice(self.language, raw.price, self.currency));
      // Full, closed for sign-up, or how many places are left when they are few
      if (places) places.textContent = !can ? places.getAttribute(left != null && left < store.seats(slot).min ? 'data-full' : 'data-closed') : (left != null && left <= 5 ? (places.getAttribute('data-left') || '').replace('{count}', new Intl.NumberFormat(self.language).format(left)) : '');
      if (description) description.replaceChildren.apply(description, described ? [bookingRich(raw)] : []);
      if (about) {
        about.hidden = !description || !description.childNodes.length;
        about.open = open.indexOf(slot.id) >= 0;
        about.setAttribute('data-for', slot.id);
      }
      if (slot === store.slot) button.setAttribute('aria-current', 'true');
    });
  }

  // A calendar of events: the seven days of a week beside each other, or
  // the weeks of a month under each other, each day with its events, and the
  // event chosen written out under them
  renderCalendar(slot, span) {
    var self = this;
    var store = this.store;
    var monthly = span === 'month';
    var calendar = this.part('event-calendar');
    var on = {};
    store.slots.forEach(function(s) {
      bookingDaysOf(s).forEach(function(day) { (on[day] = on[day] || []).push(s); });
    });
    var held = Object.keys(on).sort();
    var today = bookingParts(new Date()).day;
    // The week or month a day is in, by its first day
    var of = function(day) { return monthly ? bookingMonthOf(day) : bookingWeekOf(self.language, day); };
    // From this week or month to that of the last event; it starts on the first with any
    var first = [of(today), of(held[0])].sort()[0];
    var last = of(held[held.length - 1]);
    // The days shown of the week or month starting on `period`. Of a month,
    // whole weeks: from the first day of the week it starts in to the last
    // day of the week it ends in
    var shown = function(period) {
      var days = [];
      if (!monthly) return [0, 1, 2, 3, 4, 5, 6].map(function(n) { return bookingDayAfter(period, n); });
      var end = bookingDayAfter(bookingMonthAfter(period, 1), -1);
      for (var day = bookingWeekOf(self.language, period); day <= end || days.length % 7; day = bookingDayAfter(day, 1)) days.push(day);
      return days;
    };
    // A day, as "now" leaves it, or the week shown before the page asked for a month
    if (this.period) this.period = of(this.period);
    // An event chosen elsewhere (a link to it, another widget) decides which,
    // unless it is on a day already shown
    if (slot && slot !== this.seen && !(this.period && bookingDaysOf(slot).some(function(day) { return shown(self.period).indexOf(day) >= 0; }))) {
      this.period = of(slot.days ? slot.days.from : slot.day);
    }
    if (!this.period || this.period < first || this.period > last) this.period = of(held.filter(function(day) { return day >= today; })[0] || held[0]);
    this.seen = slot;
    var period = this.period;
    var days = shown(period);
    var inside = function(day) { return !monthly || bookingMonthOf(day) === period; };
    // Where there is no room for every day's events, a month shows those of
    // one day: that of the event chosen, else today, else its first with any
    if (monthly) {
      var busy = days.filter(function(day) { return on[day]; });
      if (slot && bookingDaysOf(slot).indexOf(this.picked) < 0) this.picked = bookingDaysOf(slot).filter(function(day) { return days.indexOf(day) >= 0; })[0] || null;
      if (busy.indexOf(this.picked) < 0) this.picked = (on[today] && inside(today) && today) || busy.filter(inside)[0] || busy[0] || null;
    }
    var picked = monthly ? this.picked : null;

    calendar.setAttribute('data-span', span);
    // What is said of a week is said otherwise of a month
    calendar.querySelectorAll('[data-text-' + span + ']').forEach(function(el) {
      var text = el.getAttribute('data-text-' + span);
      if (el.hasAttribute('data-calendar-turn')) el.setAttribute('aria-label', text); else el.textContent = text;
    });
    this.part('calendar-title').textContent = monthly ? bookingDay(self.language, period, {month: 'long', year: 'numeric'}) :
      bookingDays(self.language, {from: days[0], to: days[6]}, {day: 'numeric', month: 'long', year: 'numeric'});
    this.root.querySelectorAll('[data-calendar-turn]').forEach(function(button) {
      button.disabled = button.getAttribute('data-calendar-turn') < 0 ? period <= first : period >= last;
    });
    this.part('calendar-now').disabled = period === of(today);
    this.part('calendar-none').hidden = days.some(function(day) { return on[day]; });

    var list = this.part('calendar-days');
    this.fill(list, 'calendar-day', days, function(column, day) {
      // Whole days first, then by the time
      var events = (on[day] || []).slice().sort(function(a, b) { return (b.days ? 1 : 0) - (a.days ? 1 : 0) || a.start - b.start; });
      var set = function(node, name, text) {
        node.querySelectorAll('[data-' + name + ']').forEach(function(el) { el.textContent = text || ''; });
      };
      var named = bookingDay(self.language, day, {weekday: 'long', day: 'numeric', month: 'long'});
      column.toggleAttribute('data-today', day === today);
      column.toggleAttribute('data-none', !events.length);
      column.toggleAttribute('data-outside', !inside(day));
      column.toggleAttribute('data-picked', day === picked);
      set(column, 'day-weekday', bookingDay(self.language, day, {weekday: 'short'}));
      set(column, 'day-date', +day.slice(8));
      var name = column.querySelector('[data-day-name]');
      if (name) name.setAttribute('aria-label', named);
      // The day as a button, for a month with no room for every day's events
      var pick = column.querySelector('[data-calendar-pick]');
      if (pick) {
        pick.setAttribute('data-key', day);
        pick.setAttribute('aria-label', named);
        pick.setAttribute('aria-pressed', day === picked ? 'true' : 'false');
        pick.disabled = !events.length;
      }
      var cells = column.querySelector('[data-day-events]') || column;
      if (cells !== column) cells.setAttribute('data-label', named);
      self.fill(cells, 'calendar-event', events, function(node, s) {
        var button = node.matches('[data-calendar-event]') ? node : node.querySelector('[data-calendar-event]') || node;
        var raw = s.raw;
        var can = bookingOpen(store, s);
        var left = raw.availability;
        var places = node.querySelector('[data-event-places]');
        var title = raw.title || (raw.service && raw.service.title) || '';
        button.setAttribute('data-key', s.id);
        button.disabled = !can;
        button.setAttribute('aria-label', self.when(s) + ', ' + title);
        if (s === slot) button.setAttribute('aria-current', 'true');
        set(node, 'event-time', s.days ? list.getAttribute('data-all-day') : bookingTime(self.language, s.start));
        set(node, 'event-title', title);
        if (places) places.textContent = !can ? places.getAttribute(left != null && left < store.seats(s).min ? 'data-full' : 'data-closed') : (left != null && left <= 5 ? (places.getAttribute('data-left') || '').replace('{count}', new Intl.NumberFormat(self.language).format(left)) : '');
      });
    });
    this.renderChosen(slot);
  }

  // The event chosen in the calendar: all there is to know of it, and the way on
  renderChosen(slot) {
    var self = this;
    var chosen = this.part('chosen');
    chosen.hidden = !slot;
    if (!slot) return;
    var raw = slot.raw;
    var left = raw.availability;
    var places = chosen.querySelector('[data-chosen-places]');
    var description = chosen.querySelector('[data-chosen-description]');
    var put = function(name, text) {
      var el = chosen.querySelector('[data-chosen-' + name + ']');
      if (el) el.textContent = text || '';
    };
    put('title', raw.title || (raw.service && raw.service.title) || '');
    put('when', this.when(slot));
    put('resource', raw.resource && !this.cfg.resource ? raw.resource.title : '');
    put('price', bookingPrice(self.language, raw.price, this.currency));
    if (places) places.textContent = left != null && left <= 5 ? (places.getAttribute('data-left') || '').replace('{count}', new Intl.NumberFormat(self.language).format(left)) : '';
    if (description && description.getAttribute('data-for') !== slot.id) {
      description.setAttribute('data-for', slot.id);
      description.replaceChildren.apply(description, this.getAttribute('descriptions') !== 'false' ? [bookingRich(raw)] : []);
    }
  }

  renderPicker(days, slot) {
    var self = this;
    var at = days.indexOf(this.day);
    if (!(at >= this.first && at < this.first + 5)) this.first = Math.max(0, Math.min(Math.floor(at / 5) * 5, days.length - 5));
    var shown = days.slice(this.first, this.first + 5);
    var buttons = this.root.querySelectorAll('[data-page]');
    var monthly = this.monthly();
    var month = bookingMonthOf(this.day);
    var today = bookingParts(new Date()).day;
    if (monthly) {
      // The month of the day chosen, in whole weeks: from the first day of
      // the week it starts in to the last day of the week it ends in. A day
      // with no free time is there, and can't be chosen.
      var end = bookingDayAfter(bookingMonthAfter(month, 1), -1);
      shown = [];
      for (var day = bookingWeekOf(self.language, month); day <= end || shown.length % 7; day = bookingDayAfter(day, 1)) shown.push(day);
      if (buttons.length === 2) {
        buttons[0].disabled = !days.some(function(d) { return d < month; });
        buttons[1].disabled = !days.some(function(d) { return d > end; });
      }
      this.part('month').textContent = bookingDay(self.language, month, {month: 'long', year: 'numeric'});
      var names = this.part('weekdays');
      names.replaceChildren.apply(names, shown.slice(0, 7).map(function(d) {
        var name = document.createElement('span');
        name.textContent = bookingDay(self.language, d, {weekday: 'short'});
        return name;
      }));
    } else {
      if (buttons.length === 2) {
        buttons[0].disabled = this.first === 0;
        buttons[1].disabled = this.first + 5 >= days.length;
      }
      var months = [shown[0], shown[shown.length - 1]].map(function(day) { return bookingDay(self.language, day, {month: 'long'}); });
      this.part('month').textContent = months[0] === months[1] ? months[0] : months.join(' – ');
    }
    // The day chosen by name, where a theme has a place for it: in full, or
    // short with data-day-title="short"
    this.root.querySelectorAll('[data-day-title]').forEach(function(el) {
      var short = el.getAttribute('data-day-title') === 'short';
      el.textContent = bookingDay(self.language, self.day, {weekday: short ? 'short' : 'long', day: 'numeric', month: short ? 'short' : 'long'});
    });

    this.fill(this.part('days'), 'day', shown, function(button, day) {
      if (monthly) {
        button.disabled = days.indexOf(day) < 0;
        button.toggleAttribute('data-outside', bookingMonthOf(day) !== month);
        button.toggleAttribute('data-today', day === today);
      }
      button.setAttribute('data-key', day);
      button.setAttribute('aria-checked', day === self.day);
      if (button.hasAttribute('part')) button.part.toggle('selected', day === self.day);
      button.setAttribute('aria-label', bookingDay(self.language, day, {weekday: 'long', day: 'numeric', month: 'long'}));
      button.tabIndex = day === self.day ? 0 : -1;
      button.querySelector('[data-weekday]').textContent = bookingDay(self.language, day, {weekday: 'short'});
      button.querySelector('[data-date]').textContent = +day.slice(8);
    });

    // Every day is laid out once to find the tallest, so the card keeps its
    // height from day to day (retried while the widget is not on screen)
    var list = this.part('slots');
    if (!this.tallest) {
      this.tallest = Math.max.apply(null, days.map(function(day) {
        self.renderSlots(day, null);
        return list.offsetHeight;
      }));
      list.style.minHeight = this.tallest ? this.tallest + 'px' : '';
    }
    this.renderSlots(this.day, slot);

    var go = this.part('continue');
    go.disabled = !slot;
    go.textContent = slot ? go.getAttribute('data-label') + ' · ' + bookingFormat(self.language, slot.start, {weekday: 'short', day: 'numeric', month: 'short'}) + ', ' + bookingTime(self.language, slot.start) : go.getAttribute('data-idle');
  }

  // The next free time, for a theme that offers it over the days ([data-next-up])
  renderNext() {
    var self = this;
    var slots = this.store.slots;
    var first = slots[0];
    var hero = this.part('next-up');
    var today = bookingParts(new Date()).day;
    // "today" and "tomorrow" as the language says them, and nothing for other days
    var near = function(day) {
      var days = Math.round((Date.parse(day + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 86400000);
      try {
        if (days === 0 || days === 1) return new Intl.RelativeTimeFormat(self.language, {numeric: 'auto'}).format(days, 'day');
      } catch (e) {}
      return '';
    };
    var put = function(node, name, text) {
      node.querySelectorAll('[data-' + name + ']').forEach(function(el) { el.textContent = text || ''; });
    };
    var named = bookingDay(self.language, first.day, {weekday: 'long', day: 'numeric', month: 'long'});
    put(hero, 'next-time', bookingTime(self.language, first.start));
    put(hero, 'next-day', near(first.day) ? near(first.day) + ', ' + named : named);
    put(hero, 'next-price', bookingPrice(self.language, first.raw.price != null ? first.raw.price : this.store.price, this.currency));
    hero.querySelectorAll('[data-next-slot]').forEach(function(button) {
      button.setAttribute('data-key', first.id);
      button.setAttribute('aria-pressed', self.store.slot === first ? 'true' : 'false');
    });
  }

  // The times of a day: morning and afternoon, each a heading and a grid
  renderSlots(day, slot) {
    var self = this;
    var slots = this.store.slots.filter(function(s) { return s.day === day; });
    var groups = [
      {label: 'data-morning', slots: slots.filter(function(s) { return s.hour < 12; })},
      {label: 'data-afternoon', slots: slots.filter(function(s) { return s.hour >= 12; })}
    ].filter(function(group) { return group.slots.length; });
    var list = this.part('slots');
    var first = slot || slots[0];
    // A time's price (the API gives one for a service whose price changes
    // through the day or week) is on its button where the day has several
    var prices = slots.map(function(s) { return bookingPrice(self.language, s.raw.price, self.currency); });
    var varies = prices.some(function(price) { return price !== prices[0]; });
    this.fill(list, 'group', groups, function(node, group) {
      node.querySelector('[data-label]').textContent = list.getAttribute(group.label);
      self.fill(node.querySelector('[data-group-slots]'), 'slot', group.slots, function(button, s) {
        button.setAttribute('data-key', s.raw.timestamp);
        button.setAttribute('aria-checked', s === slot);
        if (button.hasAttribute('part')) button.part.toggle('selected', s === slot);
        button.tabIndex = s === first ? 0 : -1;
        // The page's own template can be the bare button
        var time = button.querySelector('[data-time]');
        var cost = button.querySelector('[data-slot-price]');
        (time || button).textContent = bookingTime(self.language, s.start);
        if (cost) cost.textContent = varies ? bookingPrice(self.language, s.raw.price, self.currency) : '';
      });
    });
  }

  // When a time or an event is: its day and times, or for an event that
  // lasts whole days, the day or the first and last of them
  when(slot) {
    if (slot.days) return bookingDays(this.language, slot.days, {weekday: 'short', day: 'numeric', month: 'short'});
    var format = bookingIntl(this.language, {weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit'}, bookingZone);
    return bookingRange(format, slot.start, slot.end);
  }

  // The zone the times are shown in, by name ("Central European Time")
  zone() {
    try {
      var parts = bookingIntl(this.language, {timeZoneName: 'longGeneric'}, bookingZone).formatToParts(new Date());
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
    // Not before the account and the service have said what they ask of a booking
    var asked = this.cfg.api + ' ' + (this.cfg.service || '');
    if (this.ruled !== asked) return this.rules().then(function() { if (self.ruled === asked) self.submit(); });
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
    var event = this.store.kind === 'event';
    var people = this.store.people();
    var body = event ? {event_id: slot.raw.id} : {booked_from: slot.raw.timestamp, booked_to: slot.raw.timestamp_end};
    if (this.cfg.service) body.service_id = this.cfg.service;
    body.person_attributes = {locale: this.cfg.locale};
    if (this.cfg.resource) body.resource_id = this.cfg.resource;
    if (this.store.people() > 1) body.count = this.store.people();
    // Only what this form asks for: the fields are shared by every widget on the page
    this.root.querySelectorAll('form [name]').forEach(function(field) {
      var name = field.name;
      if (!fields[name]) return;
      // A field of the account's own form goes where the account says
      var entry = self.places && self.places[name];
      if (entry) {
        var into = entry.object === 'person' ? body.person_attributes : body;
        if (entry.custom) into = into.custom_data = into.custom_data || {};
        into[entry.name] = !entry.custom && entry.type === 'checkbox' ? true : fields[name];
        return;
      }
      if (name === 'notes') body.notes = fields[name];
      else if (['name', 'email', 'phonenumber'].indexOf(name) >= 0) body.person_attributes[name] = fields[name];
      // Ticked by the visitor: a box that is not ticked has no value, and the form is not sent
      else if (name === 'terms_accepted') { if (!field.disabled) body.terms_accepted = true; }
      else (body.custom_data = body.custom_data || {})[name] = fields[name];
    });
    bookingClient(this.cfg).book(body).then(function(booking) {
      self.sending = false;
      // By SMS it is always a code
      if (booking.verification_method === 'sms') self.cfg.verification = 'code';
      self.part('code').value = '';
      // Accepted for this booking, not for the next
      delete fields.terms_accepted;
      self.store.set({booked: true, booking: booking});
      // The event is still there, with fewer places
      if (event) {
        if (slot.raw.availability != null) slot.raw.availability = Math.max(0, slot.raw.availability - people);
        self.store.set({slot: null});
      }
      else bookingTaken(self.store, slot, booking.resource_id || self.cfg.resource);
      self.store.watch(self.cfg);
      self.focusStep();
      self.dispatchEvent(new CustomEvent('makeplans-booking:booked', {bubbles: true}));
    }, function(error) {
      var failed = self.part('status').getAttribute('data-failed');
      // No answer, or not one about the booking: the visitor can send it again
      if (error.status !== 400) {
        self.sending = false;
        self.message = failed;
        return self.render();
      }
      // Refused, and for more than a time that has gone (a phone number the
      // API can't read, details that don't match the customer's earlier
      // ones, a limit on bookings). The API says which with a code for each
      // message (details); one that doesn't is asked whether the time is still free.
      var codes = error.errors.details;
      var messages = Object.assign({}, error.errors);
      delete messages.details;
      var coded = function(list, code) { return [].concat(list || []).some(function(detail) { return detail && detail.error === code; }); };
      var gone = codes && (coded(codes.base, 'fully_booked') || coded(codes.resource_id, 'time_not_available') || coded(codes.event_id, 'time_not_available'));
      return (codes ? Promise.resolve(!gone) : self.free(slot)).then(function(free) {
        self.sending = false;
        // An event that filled up is still listed, as full: the list is fetched afresh
        if (!free && event) {
          self.message = self.part('status').getAttribute('data-event-taken') || self.part('status').getAttribute('data-taken');
          self.step = 'time';
          self.store.set({slot: null});
          self.store.reload();
          return self.focusStep();
        }
        if (!free) {
          self.message = self.part('status').getAttribute('data-taken');
          self.step = 'time';
          self.store.set({slot: null, all: self.store.all.filter(function(s) { return s !== slot; }), slots: self.store.slots.filter(function(s) { return s !== slot; })});
          return self.focusStep();
        }
        // Still free: the visitor stays with what they typed, and is told
        // what the API said, under the field it is about where there is one
        // One sign-up for each person: the API says so of the person's id
        if (event && messages.person_id && self.part('status').getAttribute('data-signed-up')) {
          delete messages.person_id;
          delete messages.person;
          messages.base = [].concat(messages.base || [], self.part('status').getAttribute('data-signed-up'));
        }
        var said = self.refused(messages);
        self.message = said.rest || (said.fields.length ? '' : failed);
        self.render();
        if (said.fields.length) said.fields[0].focus();
      });
    });
  }

  // Whether `slot` can still be booked, asked of the API afresh. Yes when
  // the API doesn't answer: the time is not called taken on a guess.
  free(slot) {
    var cfg = this.cfg;
    var people = this.store.people();
    if (this.store.kind === 'event') return bookingClient(cfg).event(slot.raw.id).then(function(event) {
      return event.bookable !== false && (event.availability == null || event.availability >= people);
    }, function() { return true; });
    var range = {from: new Date(+slot.start - 2 * 86400000), to: new Date(+slot.start + 2 * 86400000)};
    if (people > 1) range.count = people;
    return bookingClient(cfg).slots(cfg.service, range).then(function(items) {
      return items.some(function(raw) {
        return +raw.start === +slot.start && raw.free >= people && (!cfg.resource || (raw.available_resources || []).indexOf(cfg.resource) >= 0);
      });
    }, function() { return true; });
  }

  // Shows what the API said of a refused booking: a message about a field
  // of the form goes under that field. Gives those fields, and the other
  // messages as one text.
  refused(errors) {
    var self = this;
    var fields = [];
    var rest = [];
    var say = function(text) { text = String(text); return text.charAt(0).toUpperCase() + text.slice(1); };
    var place = function(name, messages) {
      var field = self.root.querySelector('form [name="' + name + '"]');
      messages = [].concat(messages || []).filter(Boolean);
      if (!messages.length) return true;
      if (!field || field.disabled || !field.closest('label') || !field.closest('label').querySelector('[data-error]')) return false;
      self.invalid(field, messages.map(say).join(' '));
      fields.push(field);
      return true;
    };
    var person = errors.person_attributes || {};
    Object.keys(person).forEach(function(name) {
      if (!place(name, person[name])) rest.push(say(name.replace(/_/g, ' ') + ' ' + [].concat(person[name]).join(', ')));
    });
    Object.keys(errors).forEach(function(name) {
      // "person is invalid" says no more than the messages about the person do
      if (name === 'person_attributes' || (name === 'person' && Object.keys(person).length)) return;
      if (name === 'base') rest.push.apply(rest, [].concat(errors.base).map(say));
      else if (!place(name, errors[name])) rest.push(say(name.replace(/_/g, ' ') + ' ' + [].concat(errors[name]).join(', ')));
    });
    return {fields: fields, rest: rest.join(' ')};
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
  // By the path, as the times of a ready-made <makeplans-slots> are in its shadow root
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
  widget.open(trigger.getAttribute('data-booking-slot') || trigger.getAttribute('data-booking-event-id'), resource, service);
});
