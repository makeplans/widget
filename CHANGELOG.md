# Changelog

What changed in each version of `@makeplans/widget`, newest first: what a
page with the widget on it can notice. Before 1.0 a new minor version (0.5,
0.6) can change names a page has written; those changes are listed first,
under "Changed names", with what to write now.

## 0.6.2

24 December 2026

For a project that loads the widget's stylesheets from the package, as the
Makeplans booking site does. A page with the widget on it notices nothing.

New:

- `src/schemes.css` sets its variables on a page too, not only in the
  widget. The page has the light scheme, or the one `data-mb-scheme` on
  `<html>` names: `dark`, `auto`, `warm` or `mono`.
- `src/schemes.css` and the files in `src/components/` are named in the
  package's `exports`. A file that gets a new name is from now on listed
  under "Changed names".
- A chosen day or slot has its look as a toggle button too
  (`aria-pressed="true"`), beside the radio button the widget has
  (`aria-checked="true"`).

## 0.6.1

23 December 2026

Changed names:

- The stylesheet `src/components/times.css` is `slots-grid.css`.

- The event `makeplans-booking:time`, which fires when the visitor chooses
  a time, is `makeplans-booking:slot`. It was the one name 0.6.0 left as
  it was when a free time became a slot in what a page writes.

New:

- The demos show the choice of provider: two cases on "What the widget
  handles for you", beside the one on the page with several resources.

## 0.6.0

23 December 2026

The widget takes the names Makeplans uses. The old names are not read:
[Moving from 0.5](README.md#moving-from-05)
has them side by side.

Changed names:

- `theme` is now the whole look of the widget, its markup and layout, and a
  theme has the name of the city it was designed in. The first is
  `san-francisco`, the look the widget has had all along. It was
  `template="steps"`.
- A set of colours is a scheme: `theme="dark"` is `scheme="dark"`, and the
  same for `light`, `auto`, `warm` and `mono`.
- `<makeplans-times>` is `<makeplans-slots>`, with the parts `slot` and
  `slots` where it had `time` and `times`. `data-booking-time` is
  `data-booking-slot`. What the visitor reads still says "times".
- In a page's own markup, `data-times` in the `group` part is
  `data-group-slots`.

Changed for widgets already on a page:

- A widget for a service with several providers gets the choice of provider
  by itself, once the Makeplans API gives the service's settings: nothing
  on the page changes, and the widget then shows what the service is set to
  on the booking site. With none of the three settings on, that is a list on
  the time step with "Any available" chosen, where there was no choice
  before. To keep a widget as it was, add `provider="none"` to its tag, or
  tick "Hide button for selecting resource" on the service in Makeplans.
- After a booking for any provider, the confirmation names the provider
  Makeplans picked, in the element marked `data-resource`. It was empty
  there without `resource-id`.

New:

- The visitor can choose the provider, as on the account's booking site. A
  service's settings in Makeplans say how: in a list on the time step with
  "Any available", in that list with a provider required, in a step of its
  own before the times, or not at all. Every theme has both the step and the
  list, in 20 languages, and the provider chosen is named on the form and
  the confirmation. It needs the service's settings from the Makeplans API,
  and until the API gives them the widget is as before.
- `provider="none"` leaves the choice out, for a page that shows each
  provider itself. So do `resource-id` and a link with
  `data-booking-resource-id`, as they name the provider.
- `makeplans-booking:provider` fires when the visitor chooses one, with
  `event.detail.resourceId`.
- For a page's own markup: `data-step="provider"` with `data-providers` and
  a `provider` template part, `<select data-provider-select>` in an element
  marked `data-provider`, and `data-provider-name` for the account's own
  word for a provider. The parts `provider` and `providers` for `::part()`.
- Three more themes. `copenhagen` shows the month as a calendar with the
  times of the chosen day beside it, `tokyo` has the next free time in a
  band over the days and keeps the steps on the page, and `berlin` is a
  poster in black with its own colours and its own font, Archivo. The font
  is two files beside the script, fetched only on a page that shows
  `berlin`.
- For a page's own markup, the same three ways of drawing are there to use:
  the days as a month (`data-span="month"` on `data-days`), the next free
  time named over them, with a button that chooses it (`data-next-up`),
  and the steps kept on the page (`data-flow="page"`, with `data-state`
  on every step). `data-day-title` is filled with the chosen day by name.
- On a phone the popup is a sheet: at the bottom of the screen and as wide
  as it, in every theme.
- `theme` works on `<makeplans-slots>` as on `<makeplans-booking>`.
- A `theme` there is no theme of shows `san-francisco` and says so in the
  console, which is also what an unchanged `theme="dark"` gets.
- A [Themes](https://widget.makeplans.com/demo/themes.html) demo.

For those who work on the widget:

- A theme is a folder, `src/themes/<name>/`, with `booking.html`,
  `booking.css` and `slots.css`. `src/base.css` holds what every theme
  gets, and the build and the tests check each theme.
- `src/components/` has a standard look for each part of the widget. A
  theme gets them all with `@import "../../components/standard.css";` and
  changes what it wants after that line, or imports them one by one. A
  shared file is in the built script once.
- A theme can come with fonts: files in its `fonts/` folder, listed in
  `fonts.json`.
- `src/themes.css` is `src/schemes.css`, and `src/texts/` is `src/i18n/`.
- Two new i18n keys, `next_time` and `choose_this`, in every language.

## 0.5.0

21 December 2026

Changed names, in
[Moving from 0.4](README.md#moving-from-04):

- `events="week"` is `event-template="week_calendar"`, and `events="list"`
  is `event-template="list"`: the values Makeplans has.
- In a page's own markup, the `data-week` parts are `data-event-calendar`
  and `data-calendar-*`.

New:

- A service's events can be shown as a month: `month_calendar`, set on the
  service in Makeplans or with `event-template`.
- Each widget speaks the language of the nearest `lang` above it, its own
  included, so two widgets on a page can differ. Arabic and Hebrew read
  right to left on a page that does not, and a screen reader is told which
  language the widget is in.
- The times on screen stay while new ones are fetched (after choosing how
  many, say), so the card no longer shrinks and grows back. They are dimmed
  if it takes more than a moment; a page's own markup gets `data-stale` on
  `data-picker` for it.

Fixed:

- A `lang` that is no language tag (`en_GB`) stopped the widget.

## 0.4.0

11 December 2026

New:

- A service set to a week calendar in Makeplans has its events as a week in
  the widget: the seven days beside each other, the weeks before and after
  a press away, and the event chosen written out under the week.
  `events="week"` or `events="list"` on the tag decides it for a page.
- The card is up to 1100px wide for a calendar, and puts the days under each
  other where there is no room for seven.

Fixed:

- A popup could be taller than the screen, which hid its button on a phone.

## 0.3.1

10 December 2026

Fixed:

- An event with no price of its own was shown with its service's price. It
  now shows none.
- An event that lasts whole days is written by its day, or its first and
  last day, and not with midnight as its time.

## 0.3.0

9 December 2026

New:

- Events: a service with events (a class, a course, a tour) lists them where
  another has its times, each with when and where it is, what it costs and
  the places left. `event-id` is for a page about one event, and
  `<makeplans-times>` shows the next events of such a service.
- The widget follows the account's own rules with nothing to set up: the
  fields of its booking form, its terms to accept, how many a booking is
  for, and a price for each time where prices differ. An account that
  confirms with BankID or Vipps has the booking finished on its booking
  site.
- A service's description can be opened before it is chosen.
  `descriptions="false"` leaves them out.
- When the coming days are full, the form says when the next free time is.
  A booking that is made links to the page where it can be changed or
  cancelled.

Fixed:

- A visitor on another day than the account's lost some of the times.
- A refused booking sent the visitor back to the times as if the time were
  taken. Now only a time that is gone does; other refusals stay on the form
  with the reason.
- A booking that lapsed, or was declined or cancelled, was shown as
  confirmed.

## 0.2.0

9 December 2026

New:

- Without `service-id` the form starts with the account's services, and the
  visitor chooses one. `category-id` narrows the list to one category, and
  a link with `data-booking-service-id` opens the widget at that service.
- An account with two or more categories starts with those.
  `categories="false"` keeps every service in one list.
- A service shows what it costs beside its length.
- The card ends with "Powered by" and the Makeplans logo. `logo` chooses
  it: `color`, `mono` or `false`. The logo is a file beside the script, so
  a page that hosts the script itself needs the logo files too.

## 0.1.1

2 December 2026

New:

- The visitor can choose the time zone the times are shown in, and
  `timezone` sets the one a page starts in.

Fixed:

- A code check whose answer was lost left the visitor stuck on a booking
  that was confirmed. The widget now asks the booking its state.

## 0.1.0

30 November 2026

The first version: `<makeplans-booking>` takes a booking in three steps
(time, details, done) through the Makeplans public API, with no API key and
no server, and `<makeplans-times>` shows the next free times. Ready-made
with themes, or with a page's own markup.
