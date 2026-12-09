// Dummy data for the demo pages, so they work from a file with no account:
// gives the widget a client whose fetch answers as the public API would.
// The confirmation code is 123456; with ?verification=link the booking is
// confirmed after a few seconds, as if the link in the email was clicked.
// ?via=sms answers as an account that sends the code by SMS.
//
// ?state= forces a case:  full | error    no free times | times can't be fetched
//                         later           no free times for three weeks, then some
//                         noservices      no services to choose from
//                         taken | failed  the booking is refused as taken | fails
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
  var inside = {2: [14, 15], 3: [11, 13], 4: [12]};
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
    var length = known ? known.service.interval : 30;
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
    // One service by its id: the first two seat several
    var one = /^\/services\/(\d+)$/.exec(url.pathname);
    if (one) {
      var found = services.filter(function(s) { return s.service.id === +one[1]; })[0] || {service: {id: +one[1], title: 'Sauna session', interval: 30, booking_type: 'appointment'}};
      return [200, {service: Object.assign({booking_minimum: 1, booking_capacity: seats[one[1]] || 1}, found.service)}];
    }
    if (url.pathname === '/client') return [200, {client: {name: 'Example', currency: 'NOK', time_zone: 'Europe/Oslo', locale: 'nb', country_code: 'NO', require_terms_acceptance: forced === 'terms', verification_method: forced === 'vipps' ? 'vipps' : 'email', form_fields: forced === 'form' ? form : undefined}}];
    if (url.pathname === '/categories') {
      // Sauna has two categories inside it; Treatments has its services
      var parent = +url.searchParams.get('parent_id') || null;
      return [200, [[1, 'Sauna', null], [2, 'Treatments', null], [3, 'Drop-in', 1], [4, 'Private', 1]].filter(function(c) { return c[2] === parent; }).map(function(c) {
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

  document.querySelectorAll('makeplans-booking, makeplans-times').forEach(function(el) {
    if (params.get('account')) {
      el.setAttribute('account', params.get('account'));
      el.setAttribute('service-id', params.get('service-id'));
    }
    ['template', 'theme', 'verification', 'accent', 'fields', 'timezone', 'hours', 'logo', 'categories'].forEach(function(name) {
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
