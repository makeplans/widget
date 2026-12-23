// <makeplans-slots count="3">: the next free times as links, each opening
// <makeplans-booking> with that time chosen. Part of the widget (see
// makeplans-booking.js) and takes the same attributes, resource-id among
// them: the times of one resource. Picks times at least three hours apart,
// so they aren't all the same morning.
//
// Like the booking element it works in two ways:
//
// 1. With a <template> holding the page's own link: one clone per time, and
//    the page styles them. With no free times it hides the
//    [data-booking-bar] it sits in, and once a booking is confirmed it marks
//    that bar .is-booked.
// 2. Empty. It then draws the times itself as pills in a shadow root, in the
//    theme and scheme named by its theme and scheme attributes (and accent), followed by a "More
//    times" pill that opens the widget with no time chosen. The pills are
//    ::part(slot) and ::part(more).
class MakeplansSlots extends HTMLElement {
  connectedCallback() {
    if (!this.isConnected) return;
    // Put back in the page after being taken out of it
    if (this.started) {
      if (this.store && this.store.views.indexOf(this) < 0) {
        this.store.views.push(this);
        document.addEventListener('makeplans-booking:confirmed', this.booked);
        this.render();
      }
      return;
    }
    // Met by the parser before its <template>: wait for the rest of the page
    if (document.readyState === 'loading') return document.addEventListener('DOMContentLoaded', this.connectedCallback.bind(this), {once: true});
    this.started = true;
    var self = this;
    var template = this.querySelector('template');
    var count = parseInt(this.getAttribute('count'), 10) || 3;
    var bar = this.closest('[data-booking-bar]');
    bookingStart(this);
    var cfg = bookingConfig(this);
    var language = bookingLanguage(this);
    var list = null; // the ready-made row
    var i18n;

    if (!template) {
      if (typeof bookingTheme === 'undefined') return console.error('<makeplans-slots> has no <template>, and this build of the widget has no theme.');
      i18n = bookingI18n(language);
      var root = this.attachShadow({mode: 'open'});
      root.innerHTML = '<div class="mb-slots" part="slots"></div>';
      list = root.firstElementChild;
      bookingSpeak(list, language);
      bookingStyles(root, bookingTheme.schemes + bookingThemeOf(this).slots);
      for (var i = 0; i < count; i++) list.appendChild(document.createElement('i'));
      bookingAccent(this);
    }

    // A link to the widget for this service and resource, at `slot` if given
    var link = function(slot, text) {
      var el = template ? template.content.firstElementChild.cloneNode(true) : document.createElement('button');
      if (!template) {
        el.type = 'button';
        el.setAttribute('part', slot ? 'slot' : 'more');
        el.setAttribute('data-booking-open', '');
        if (!slot) el.className = 'mb-slots-more';
      }
      el.textContent = text;
      if (slot) el.setAttribute('data-booking-slot', slot.id);
      el.setAttribute('data-booking-service-id', cfg.service);
      if (cfg.resource) el.setAttribute('data-booking-resource-id', cfg.resource);
      return el;
    };

    // Drawn again when the store changes: a time just booked is no longer offered
    var store = bookingStoreFor(cfg);
    this.render = function() {
      if (!store.slots) return;
      var last = 0;
      // Of a service with events: the next ones that can be signed up for, with their dates
      var events = store.kind === 'event';
      var picked = store.slots.filter(function(slot) {
        if (events) return bookingOpen(store, slot);
        if (slot.start - last < 3 * 3600000) return false;
        last = slot.start;
        return true;
      }).slice(0, count).map(function(slot) {
        if (slot.days) return link(slot, bookingDays(language, slot.days, {weekday: 'short', day: 'numeric', month: 'short'}));
        return link(slot, bookingFormat(language, slot.start, events ? {weekday: 'short', day: 'numeric', month: 'short'} : {weekday: 'short'}) + ' ' + bookingTime(language, slot.start));
      });
      // The same times read differently in another zone
      var stamps = bookingZone + picked.map(function(el) { return el.getAttribute('data-booking-slot'); }).join();
      if (stamps === self.shown) return;
      self.shown = stamps;
      if (bar) bar.hidden = !picked.length;
      if (list) {
        if (picked.length) list.replaceChildren.apply(list, picked.concat(link(null, i18n.more)));
        else list.textContent = events ? i18n.no_events : i18n.full;
        return;
      }
      self.querySelectorAll('span, [data-booking-slot]').forEach(function(old) { old.remove(); });
      picked.forEach(function(el) { self.appendChild(el); });
    };
    this.store = store;
    this.booked = function() {
      if (bar) bar.classList.add('is-booked');
    };
    store.views.push(this);
    store.load(cfg).then(this.render, function() {
      if (bar) bar.hidden = true;
      if (list) list.textContent = i18n.load_error;
    });
    document.addEventListener('makeplans-booking:confirmed', this.booked);
  }

  // Taken out of the page: no longer drawn when the store changes
  disconnectedCallback() {
    if (!this.store) return;
    var at = this.store.views.indexOf(this);
    if (at >= 0) this.store.views.splice(at, 1);
    document.removeEventListener('makeplans-booking:confirmed', this.booked);
  }
}
customElements.define('makeplans-slots', MakeplansSlots);
