// Dummy data for the demo pages, so they work from a file with no account:
// gives the widget a client whose fetch answers as the public API would.
// The confirmation code is 123456; with ?verification=link the booking is
// confirmed after a few seconds, as if the link in the email was clicked.
// Services 16, 17 and 18 have events to sign up for, not times (events
// 160-183); those of 18 last whole days. Service 19 has its events shown as a
// week calendar (events 1890 and up), service 20 as a month calendar (events
// 2000 and up).
// ?via=sms answers as an account that sends the code by SMS.
// Services 21 to 24 are one massage with three providers, and differ in how
// the provider is chosen: 21 in a list on the time step with "any available",
// 22 there without it, 23 in a step before the times, 24 in that step
// without "any available". ?providers= says the same of any other service:
// optional | required | step | strict | hidden.
//
// ?state= forces a case:  full | error    no free times | times can't be fetched
//                         later           no free times for three weeks, then some
//                         noservices      no services to choose from
//                         noevents        a service with events has none
//                         taken | failed  the booking is refused as taken (an event: as full) | fails
//                         unverified      the link is never clicked
//                         expired         the booking is not confirmed within ten seconds
//                         payment | approval  the booking then needs payment | approval
//                         slow            answers after 1.5 s
//                         terms           the account requires its terms accepted
//                         form            the account has a booking form of its own
//                         refused         the booking is refused once, for the email and a limit
//                         vipps           the account confirms with Vipps, on its booking site
// ?account=youraccount&service-id=10 uses the real API instead (the
// page's address must then be the account's embed URL).
(function() {
  var params = new URLSearchParams(location.search);
  var forced = params.get('state');
  var hours = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30'];
  var services = [
    [11, 'Sauna session', 30, 190, '<p>A seat in the shared sauna by the water.</p><p>Bring a towel.</p>'],
    [12, 'Private sauna', 60, 890, '<p>The whole sauna for you and up to seven friends, with the jetty to yourselves.</p><h3>Included</h3><ul><li>Firewood and water for the stones</li><li>Changing room with lockers</li><li>Tea afterwards</li></ul><h3>Good to know</h3><p>Come <strong>ten minutes early</strong>. Towels can be rented at the door. Read the <a href="https://example.com/sauna-rules">sauna rules</a> before you come.</p>'],
    [13, 'Sauna and cold plunge', 90, 290, 'Three rounds of heat, with a dip in the fjord between them.\nNot for the faint of heart.'],
    [14, 'Massage', 45, 750, null],
    [15, 'Massage and sauna', 120, null, '<p>A full-body massage, then the sauna for as long as you like.</p>']
  ].map(function(s) {
    return {service: {id: s[0], title: s[1], interval: s[2], booking_type: 'appointment', price: s[3], description: s[4]}};
  });
  // Two services with events to sign up for, in place of times
  services.push(
    {service: {id: 16, title: 'Sauna yoga', interval: 60, booking_type: 'attendance', price: 250, description: '<p>An hour of slow yoga in a warm sauna, for all levels.</p>'}},
    {service: {id: 17, title: 'Aufguss evening', interval: 120, booking_type: 'attendance', price: 390, description: null}},
    {service: {id: 19, title: 'Classes', interval: 60, booking_type: 'attendance', price: null, event_template: 'week_calendar', description: '<p>Everything on this week, and the weeks to come.</p>'}},
    {service: {id: 20, title: 'Courses and evenings', interval: 120, booking_type: 'attendance', price: null, event_template: 'month_calendar', description: '<p>What is on this month, and the months to come.</p>'}},
    {service: {id: 18, title: 'Retreats', interval: 1440, booking_type: 'attendance', price: null, description: '<p>Whole days by the lake: sauna, cold water, food and rest.</p>'}}
  );
  // Sauna yoga is every Tuesday and Saturday morning for six weeks; the
  // Aufguss evenings are three, each with a name and a price of its own; the
  // retreats last whole days, one of them a single day and two of them several
  var events = [];
  (function() {
    var add = function(id, service, days, time, minutes, more) {
      var start = new Date();
      start.setDate(start.getDate() + days);
      start.setHours(+time.split(':')[0], +time.split(':')[1], 0, 0);
      var title = services.filter(function(s) { return s.service.id === service; })[0].service.title;
      events.push(Object.assign({id: id, title: title, starts_at: start.toISOString(), ends_at: new Date(+start + minutes * 60000).toISOString(), capacity: 12, availability: 12, description: null, bookable: true, price: null, booking_minimum: null, booking_capacity: null, resource: {id: 2, title: 'Lakeside sauna'}, service: {id: service, title: title}}, more));
    };
    for (var days = 1, n = 0; days <= 42; days++) {
      var date = new Date();
      date.setDate(date.getDate() + days);
      if (date.getDay() !== 2 && date.getDay() !== 6) continue;
      // The second is full, the third nearly; the fifth takes sign-ups later
      add(160 + n, 16, days, '07:30', 60, {availability: n === 1 ? 0 : (n === 2 ? 3 : 12 - hash('yoga' + n) % 5), bookable: n !== 1 && n !== 4, price: 250, booking_capacity: 4});
      n++;
    }
    // Whole days, as the API writes them: from midnight to the midnight after the last day
    var dayKey = function(n) {
      var date = new Date();
      date.setDate(date.getDate() + n);
      return date.getFullYear() + '-' + String(date.getMonth() + 1).padStart(2, '0') + '-' + String(date.getDate()).padStart(2, '0');
    };
    var retreat = function(id, days, length, more) {
      add(id, 18, days, '00:00', 0, Object.assign({starts_at: dayKey(days) + 'T00:00:00+01:00', ends_at: dayKey(days + length) + 'T00:00:00+01:00', capacity: 16, booking_capacity: 4, resource: {id: 4, title: 'Lake house'}}, more));
    };
    retreat(181, 12, 1, {title: 'Sauna day', price: 890, availability: 9, description: '<p>A day of sauna rounds and cold dips, with lunch.</p>'});
    // The weekend is a Friday to a Sunday: the first Friday three weeks or more from today
    retreat(182, 21 + (5 - new Date().getDay() + 7) % 7, 3, {title: 'Winter weekend retreat', price: 3900, availability: 4, description: '<p>Friday to Sunday, with all meals and a bed in the lake house.</p>'});
    retreat(183, 58, 5, {title: 'Five days of silence', price: 6400, availability: 16});
    // The classes of service 19: the same week of classes for six weeks,
    // by the day of the week (1 is Monday), shown as a week calendar
    var classes = [
      [1, '07:30', 60, 'Sauna yoga', 'Lakeside sauna', 250], [1, '18:00', 75, 'Yin yoga', 'Loft', 220],
      [2, '17:00', 60, 'Yoga for beginners', 'Studio', 250], [2, '19:00', 120, 'Aufguss evening', 'Lakeside sauna', 390],
      [3, '07:30', 60, 'Sauna yoga', 'Lakeside sauna', 250], [3, '12:00', 45, 'Lunch flow', 'Studio', 180], [3, '18:00', 75, 'Yin yoga', 'Loft', 220],
      [4, '17:00', 60, 'Breath and cold water', 'Lakeside sauna', 290],
      [5, '07:30', 60, 'Sauna yoga', 'Lakeside sauna', 250],
      [6, '10:00', 90, 'Family yoga', 'Studio', 300]
    ];
    var about = {'Sauna yoga': 'An hour of slow yoga in a warm sauna, for all levels.', 'Yin yoga': 'Long, quiet poses. Bring warm clothes.', 'Yoga for beginners': 'No experience needed.', 'Aufguss evening': 'Three rounds led by our sauna master.', 'Lunch flow': 'Forty-five minutes in the middle of the day.', 'Breath and cold water': 'Breathing, then the lake. Bring a towel and a hat.', 'Family yoga': 'For children from six and their grown-ups.'};
    for (var ahead = 0, c = 0; ahead < 42; ahead++) {
      var on = new Date();
      on.setDate(on.getDate() + ahead);
      classes.forEach(function(k) {
        if (k[0] !== on.getDay()) return;
        // Some are nearly full, one in ten is full
        var seed = hash('class' + c);
        add(1900 + c++, 19, ahead, k[1], k[2], {title: k[3], price: k[5], resource: {id: 2, title: k[4]}, description: '<p>' + about[k[3]] + '</p>', booking_capacity: 4,
          availability: seed % 10 === 0 ? 0 : (seed % 4 === 0 ? 1 + seed % 5 : 12), bookable: seed % 10 !== 0});
      });
      // A whole day on the second Saturday
      if (on.getDay() === 6 && ahead >= 7 && ahead < 14) add(1890, 19, ahead, '00:00', 0, {title: 'Sauna day', price: 890, resource: {id: 4, title: 'Lake house'}, description: '<p>A whole day of sauna rounds and cold dips, with lunch.</p>',
        starts_at: dayKey(ahead) + 'T00:00:00+01:00', ends_at: dayKey(ahead + 1) + 'T00:00:00+01:00'});
    }
    // The courses and evenings of service 20: a few a month for three
    // months, shown as a month calendar
    [
      [3, '18:00', 120, 'Sauna master course', 'Smoke sauna', 1200, 6, 'The first of three evenings on heat, steam and scent.'],
      [6, '19:00', 120, 'Aufguss evening: birch and honey', 'Lakeside sauna', 390, 14, 'Three rounds led by our sauna master, with birch whisks and honey.'],
      [11, '10:00', 180, 'Cold water for beginners', 'Lakeside sauna', 450, 3, 'How to get in, how long to stay, and how to warm up again.'],
      [17, '18:00', 120, 'Sauna master course', 'Smoke sauna', 1200, 6, 'The second of three evenings.'],
      [20, '19:00', 120, 'Aufguss evening: citrus', 'Lakeside sauna', 390, 0, 'Three rounds with lemon, orange and ice.'],
      [20, '21:30', 90, 'Night sauna', 'Lakeside sauna', 290, 12, 'The late session, with the lake in the dark.'],
      [26, '11:00', 150, 'Whisk making', 'Lake house', 350, 8, 'Tie your own birch whisk and take it home.'],
      [31, '18:00', 120, 'Sauna master course', 'Smoke sauna', 1200, 6, 'The last of three evenings.'],
      [38, '19:00', 180, 'Midwinter Aufguss, with supper', 'Smoke sauna', 690, 20, 'Four rounds, then soup and bread by the fire.'],
      [45, '10:00', 180, 'Cold water for beginners', 'Lakeside sauna', 450, 12, 'How to get in, how long to stay, and how to warm up again.'],
      [52, '19:00', 120, 'Aufguss evening: spruce', 'Lakeside sauna', 390, 12, 'Three rounds with spruce and juniper.'],
      [59, '21:30', 90, 'Night sauna', 'Lakeside sauna', 290, 12, 'The late session, with the lake in the dark.'],
      [66, '11:00', 150, 'Whisk making', 'Lake house', 350, 8, 'Tie your own birch whisk and take it home.'],
      [73, '19:00', 120, 'Aufguss evening: birch and honey', 'Lakeside sauna', 390, 12, 'Three rounds led by our sauna master, with birch whisks and honey.']
    ].forEach(function(k, n) {
      add(2000 + n, 20, k[0], k[1], k[2], {title: k[3], price: k[5], resource: {id: 3, title: k[4]}, capacity: 20, availability: k[6], bookable: k[6] > 0, booking_capacity: 4, description: '<p>' + k[7] + '</p>'});
    });
    // Three whole days over the end of a month: from the day before the last
    // day of the first month that ends four days or more from today
    (function() {
      var end = new Date();
      end.setDate(end.getDate() + 4);
      end = new Date(end.getFullYear(), end.getMonth() + 1, 0);
      var ahead = Math.round((end - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000) - 1;
      add(2090, 20, ahead, '00:00', 0, {title: 'Three days by the lake', price: 2900, availability: 7, booking_capacity: 4, resource: {id: 4, title: 'Lake house'}, description: '<p>Sauna, cold water, food and rest, with a bed in the lake house.</p>',
        starts_at: dayKey(ahead) + 'T00:00:00+01:00', ends_at: dayKey(ahead + 3) + 'T00:00:00+01:00'});
    })();
    add(171, 17, 9, '19:00', 120, {title: 'Aufguss evening: birch and honey', price: 390, capacity: 20, availability: 14, booking_capacity: 6, description: '<p>Three rounds led by our sauna master, with birch whisks and honey.</p><ul><li>Doors open at 18:30</li><li>Bring two towels</li></ul>'});
    add(172, 17, 23, '19:00', 120, {title: 'Aufguss evening: citrus', price: 390, capacity: 20, availability: 4, booking_capacity: 6, description: '<p>Three rounds with lemon, orange and ice.</p>'});
    add(173, 17, 37, '18:00', 180, {title: 'Midwinter Aufguss, with supper', price: 690, capacity: 20, availability: 20, booking_capacity: 6, resource: {id: 3, title: 'Smoke sauna'}, description: '<p>A longer evening: four rounds, then soup and bread by the fire.</p>'});
  })();
  // How the provider of a service is chosen, as the settings of the booking
  // site say it; and the providers, who are the same for every service
  var providerSettings = {
    optional: {}, required: {hide_all_available: true}, step: {select_resource: true},
    strict: {select_resource: true, hide_all_available: true}, hidden: {hide_resources: true}
  };
  var providerOf = {21: 'optional', 22: 'required', 23: 'step', 24: 'strict'};
  var providers = [[1, 'Ingrid'], [2, 'Jonas'], [3, 'Maja']];
  function settings(service) {
    var how = providerOf[service] || params.get('providers');
    return providerSettings[how] ? Object.assign({select_resource: false, hide_all_available: false, hide_resources: false}, providerSettings[how]) : undefined;
  }
  // An account's own booking form, for ?state=form
  var form = [
    {name: 'name', object: 'person', custom: false, type: 'text', label: 'Name', required: true},
    {name: 'email', object: 'person', custom: false, type: 'email', label: 'Email', required: true},
    {name: 'phone_number', object: 'person', custom: false, type: 'tel', label: 'Phone', required: true},
    {name: 'postal_code', object: 'person', custom: false, type: 'text', label: 'Postcode', required: false},
    {name: 'experience', object: 'booking', custom: true, type: 'select', label: 'Have you been to a sauna before?', required: true, options: ['Yes', 'No']},
    {name: 'opt_in_marketing', object: 'person', custom: false, type: 'checkbox', label: 'Send me news and offers', required: false},
    {name: 'notes', object: 'booking', custom: false, type: 'textarea', label: 'Message', required: false}
  ];
  // How many each service seats, where it is more than one
  var seats = {11: 6, 12: 8};
  // "Private sauna" costs more in the afternoon; the others give no price per time
  function evening(service, time) {
    return service === 12 ? (time >= '13:00' ? 1090 : 890) : undefined;
  }
  // The services of each category that has no categories inside
  var inside = {2: [14, 15], 3: [11, 13], 4: [12], 5: [16, 17, 18, 19, 20]};
  var booking = null;
  var gone = {}; // the times refused as taken
  var refused = false;
  var reads = 0;

  // Stable per text, so the same day always gets the same times
  function hash(text) {
    var sum = 0;
    for (var i = 0; i < text.length; i++) sum = Math.imul(sum ^ text.charCodeAt(i), 16777619) >>> 0;
    return sum >>> 7;
  }

  function slots(from, to, service) {
    var known = services.filter(function(s) { return s.service.id === service; })[0];
    var length = known ? known.service.interval : (providerOf[service] ? 45 : 30);
    var all = [];
    var today = Makeplans.day(new Date());
    var last = new Date(to + 'T12:00:00');
    for (var day = new Date(from + 'T12:00:00'); day <= last; day.setDate(day.getDate() + 1)) {
      var date = Makeplans.day(day);
      if (date <= today || day.getDay() === 0 || day.getDay() === 6 || hash(date) % 6 === 0) continue;
      hours.filter(function(time) { return hash(date + time + (known ? service : '')) % 3 !== 0; }).forEach(function(time) {
        // In the viewer's own time zone, so the demo shows office hours anywhere
        var start = new Date(date + 'T' + time + ':00');
        all.push({timestamp: start.toISOString(), timestamp_end: new Date(+start + length * 60000).toISOString(), free: 1 + hash(date + time + 'free') % (seats[service] || 1), available_resources: [1, 2, 3].filter(function(id) { return hash(date + time + id) % 2 === 0; }), maximum_capacity: seats[service] || 1, price: evening(service, time)});
      });
    }
    return all;
  }

  function confirm() {
    booking.state = {payment: 'awaiting_payment', approval: 'awaiting_confirmation'}[forced] || 'confirmed';
    if (forced === 'payment') booking.payment_url = 'https://example.makeplans.com/pay/dummy';
  }

  function answer(method, url, body, verification) {
    if (/\/services$/.test(url.pathname)) {
      if (forced === 'noservices') return [200, []];
      var category = /^\/categories\/(\d+)\//.exec(url.pathname);
      return [200, category ? services.filter(function(s) { return (inside[category[1]] || []).indexOf(s.service.id) >= 0; }) : services];
    }
    // The events of a service, soonest first, and one event by its id
    var listed = /^\/services\/(\d+)\/events$/.exec(url.pathname);
    if (listed) return [200, forced === 'noevents' ? [] : events.filter(function(event) { return event.service.id === +listed[1]; }).map(function(event) { return {event: Object.assign({}, event)}; })];
    var held = /^\/events\/(\d+)$/.exec(url.pathname);
    if (held) {
      var event = events.filter(function(e) { return e.id === +held[1]; })[0];
      return event ? [200, {event: Object.assign({}, event)}] : [404, {error: {description: 'Not found'}}];
    }
    // One service by its id: the first two seat several
    var one = /^\/services\/(\d+)$/.exec(url.pathname);
    if (one) {
      var found = services.filter(function(s) { return s.service.id === +one[1]; })[0] || {service: {id: +one[1], title: providerOf[one[1]] ? 'Massage' : 'Sauna session', interval: providerOf[one[1]] ? 45 : 30, booking_type: 'appointment', price: providerOf[one[1]] ? 750 : undefined}};
      return [200, {service: Object.assign({booking_minimum: 1, booking_capacity: seats[one[1]] || 1, settings: settings(+one[1])}, found.service)}];
    }
    // The providers of a service: those of the massage are people
    var offered = /^\/services\/(\d+)\/providers$/.exec(url.pathname);
    if (offered) {
      return [200, providers.map(function(p) {
        return {provider: {id: 100 + p[0], service_id: +offered[1], resource_id: p[0], resource: {id: p[0], title: providerOf[offered[1]] ? p[1] : ['Birch', 'Lakeside', 'Smoke'][p[0] - 1] + ' sauna'}}};
      })];
    }
    if (url.pathname === '/client') return [200, {client: {name: 'Example', currency: 'NOK', time_zone: 'Europe/Oslo', locale: 'nb', country_code: 'NO', require_terms_acceptance: forced === 'terms', verification_method: forced === 'vipps' ? 'vipps' : 'email', form_fields: forced === 'form' ? form : undefined}}];
    if (url.pathname === '/categories') {
      // Sauna has two categories inside it; Treatments has its services
      var parent = +url.searchParams.get('parent_id') || null;
      return [200, [[1, 'Sauna', null], [2, 'Treatments', null], [5, 'Classes and events', null], [3, 'Drop-in', 1], [4, 'Private', 1]].filter(function(c) { return c[2] === parent; }).map(function(c) {
        return {category: {id: c[0], title: c[1], parent_id: c[2]}};
      })];
    }
    // ?state=later: nothing is free for three weeks. The next free day is the
    // first after that with times, and no time before it is offered.
    var soon = new Date();
    soon.setDate(soon.getDate() + 21);
    var service = +url.pathname.split('/')[2];
    var free = function(slot) { return slot.available_resources.length; };
    while (forced === 'later' && !slots(Makeplans.day(soon), Makeplans.day(soon), service).some(free)) soon.setDate(soon.getDate() + 1);
    if (/\/next_available_date$/.test(url.pathname)) return [200, [{available_date: forced === 'later' ? Makeplans.day(soon) : null}]];
    if (/\/slots$/.test(url.pathname)) {
      if (forced === 'later' && url.searchParams.get('to') < Makeplans.day(soon)) return [200, []];
      if (forced === 'later' && url.searchParams.get('from') < Makeplans.day(soon)) url.searchParams.set('from', Makeplans.day(soon));
      if (forced === 'error') return [500, {error: {description: 'dummy'}}];
      return [200, forced === 'full' ? [] : slots(url.searchParams.get('from'), url.searchParams.get('to'), +url.pathname.split('/')[2]).filter(function(slot) { return slot.available_resources.length && !gone[slot.timestamp] && slot.free >= (+url.searchParams.get('count') || 1); })];
    }
    var resource = /^\/resources\/(\d+)$/.exec(url.pathname);
    if (resource) return [200, {resource: {id: +resource[1], title: ['Birch', 'Lakeside', 'Smoke'][resource[1] - 1] + ' sauna'}}];
    if (method === 'POST' && url.pathname === '/bookings') {
      var signed = events.filter(function(e) { return e.id === body.booking.event_id; })[0];
      // ?state=taken, for an event: it filled up while the visitor typed
      if (signed && forced === 'taken') {
        signed.availability = 0;
        signed.bookable = false;
        return [400, {event_id: ['is not available'], details: {event_id: [{error: 'time_not_available'}]}}];
      }
      if (signed) signed.availability -= body.booking.count || 1;
      if (forced === 'taken') { gone[body.booking.booked_from] = true; return [400, {base: ['Not available at selected time.']}]; }
      if (forced === 'failed') return [500, {error: {description: 'dummy'}}];
      if (forced === 'refused' && !refused) {
        refused = true;
        return [400, {base: ['You already have two bookings this week.'], person_attributes: {email: ['is used by another customer']}, details: {base: [{error: 'active_bookings_limit', count: 2}], person_attributes: {email: [{error: 'taken'}]}}}];
      }
      reads = 0;
      booking = Object.assign({id: 1, verification_method: params.get('via') || 'email', state: 'awaiting_verification', token: 'dummy', expires_at: new Date(Date.now() + (forced === 'expired' ? 10000 : 20 * 60000)).toISOString()}, body.booking);
      return [200, {booking: booking}];
    }
    if (booking && method === 'GET' && url.pathname === '/bookings/1') {
      if (forced === 'expired') { if (new Date(booking.expires_at) <= new Date()) booking.state = 'verification_expired'; }
      else if (++reads >= 2 && forced !== 'unverified' && verification !== 'code') confirm();
      return [200, {booking: booking}];
    }
    if (booking && method === 'PUT' && url.pathname === '/bookings/1/verify') {
      if (body.verification_code !== '123456') return [400, {error: {description: 'Incorrect code'}}];
      confirm();
      return [200, {booking: booking}];
    }
    return [404, {error: {description: 'Not found'}}];
  }

  document.querySelectorAll('makeplans-booking, makeplans-slots').forEach(function(el) {
    if (params.get('account')) {
      el.setAttribute('account', params.get('account'));
      el.setAttribute('service-id', params.get('service-id'));
    }
    ['theme', 'scheme', 'verification', 'accent', 'fields', 'timezone', 'hours', 'logo', 'categories', 'provider'].forEach(function(name) {
      if (params.get(name)) el.setAttribute(name, params.get(name));
    });
  });
  if (params.get('lang')) document.documentElement.lang = params.get('lang');
  if (/^(ar|he)/.test(document.documentElement.lang)) document.documentElement.dir = 'rtl';

  document.addEventListener('makeplans-booking:client', function(event) {
    if (params.get('account')) return;
    var cfg = event.detail.cfg;
    event.detail.client = new Makeplans(cfg.api, {fetch: function(address, init) {
      return new Promise(function(resolve) {
        setTimeout(function() {
          var result = answer(init.method, new URL(address), init.body && JSON.parse(init.body), cfg.verification);
          resolve({ok: result[0] < 400, status: result[0], json: function() { return Promise.resolve(result[1]); }});
        }, forced === 'slow' ? 1500 : 150);
      });
    }});
  });
})();
