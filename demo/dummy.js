// Dummy data for the demo pages, so they work from a file with no account:
// gives the widget a client whose fetch answers as the public API would.
// The confirmation code is 123456; with ?verification=link the booking is
// confirmed after a few seconds, as if the link in the email was clicked.
// ?via=sms answers as an account that sends the code by SMS.
//
// ?state= forces a case:  full | error    no free times | times can't be fetched
//                         noservices      no services to choose from
//                         taken | failed  the booking is refused as taken | fails
//                         unverified      the link is never clicked
//                         payment | approval  the booking then needs payment | approval
//                         slow            answers after 1.5 s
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
  // The services of each category that has no categories inside
  var inside = {2: [14, 15], 3: [11, 13], 4: [12]};
  var booking = null;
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
        all.push({timestamp: start.toISOString(), timestamp_end: new Date(+start + length * 60000).toISOString(), free: 1, available_resources: [1, 2, 3].filter(function(id) { return hash(date + time + id) % 2 === 0; }), maximum_capacity: 1});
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
    if (url.pathname === '/client') return [200, {client: {name: 'Example', currency: 'NOK', time_zone: 'Europe/Oslo', locale: 'nb', country_code: 'NO'}}];
    if (url.pathname === '/categories') {
      // Sauna has two categories inside it; Treatments has its services
      var parent = +url.searchParams.get('parent_id') || null;
      return [200, [[1, 'Sauna', null], [2, 'Treatments', null], [3, 'Drop-in', 1], [4, 'Private', 1]].filter(function(c) { return c[2] === parent; }).map(function(c) {
        return {category: {id: c[0], title: c[1], parent_id: c[2]}};
      })];
    }
    if (/\/slots$/.test(url.pathname)) {
      if (forced === 'error') return [500, {error: {description: 'dummy'}}];
      return [200, forced === 'full' ? [] : slots(url.searchParams.get('from'), url.searchParams.get('to'), +url.pathname.split('/')[2]).filter(function(slot) { return slot.available_resources.length; })];
    }
    var resource = /^\/resources\/(\d+)$/.exec(url.pathname);
    if (resource) return [200, {resource: {id: +resource[1], title: ['Birch', 'Lakeside', 'Smoke'][resource[1] - 1] + ' sauna'}}];
    if (method === 'POST' && url.pathname === '/bookings') {
      if (forced === 'taken') return [400, {base: ['Not available at selected time.']}];
      if (forced === 'failed') return [500, {error: {description: 'dummy'}}];
      reads = 0;
      booking = Object.assign({id: 1, verification_method: params.get('via') || 'email', state: 'awaiting_verification', token: 'dummy', expires_at: new Date(Date.now() + 20 * 60000).toISOString()}, body.booking);
      return [200, {booking: booking}];
    }
    if (booking && method === 'GET' && url.pathname === '/bookings/1') {
      if (++reads >= 2 && forced !== 'unverified' && verification !== 'code') confirm();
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
