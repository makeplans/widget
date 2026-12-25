# Makeplans booking widget

Let visitors book a time on your own website: they pick a time, fill in their
details and confirm, without leaving your page. The booking lands in your
Makeplans account like any other.

It is a web component that talks to the
[Makeplans public API](https://developer.makeplans.com) from the browser. No
API key, no server of your own.

**Find your case:**

| You want | Go to |
|---|---|
| A booking form on a page | [A booking form in the page](#a-booking-form-in-the-page) |
| A "Book" button that opens the form | [A Book button](#a-book-button) |
| To show the next free times | [The next free times](#the-next-free-times) |
| It to look like your site | [Make it yours](#make-it-yours) |
| Several rooms, people or services on one page | [Several resources or services](#several-resources-or-services) |
| The visitor to choose who they book | [Letting the visitor choose the provider](#letting-the-visitor-choose-the-provider) |
| Full control of the HTML and CSS | [Your own markup](#your-own-markup-for-developers) |

Every case has a demo page with the code to copy:
[widget.makeplans.com](https://widget.makeplans.com/). The demos
use made-up times and send nothing. They are the pages in `demo/`: to run them
yourself, run `npm install` once (it builds the widget), then
`bundle install` and `bundle exec jekyll serve`.

## Before you start

1. **Tell Makeplans where the widget will be.** In Makeplans, go to
   **Setup → Developer → Embed** and enter your website's address. The widget
   only works on that address. `www.example.com` and `example.com` count as
   two different addresses, so enter the one visitors end up on.
2. **Find your account name and service id.** The account name is the first
   part of your booking site's address: `youraccount` in
   `youraccount.makeplans.com`. The service id is the number Makeplans has
   given the service you want booked.
3. **Add the script** once on the page, anywhere:

   ```html
   <script src="https://unpkg.com/@makeplans/widget@0.6" defer></script>
   ```

   Or host the file yourself: it is `dist/makeplans-widget.js` in the npm
   package `@makeplans/widget`. Put the `makeplans-logo*.svg` files from the
   same folder beside it: the widget loads its logo from where the script is.

If the widget says it could not load the free times, the address in step 1 is
the first thing to check.

## A booking form in the page

Put the tag where the form should be. Demo: `demo/inline.html`.

```html
<makeplans-booking account="youraccount" service-id="15"></makeplans-booking>
```

The widget follows your page's language (`<html lang="…">`, see
[Languages](#languages-and-accessibility)) and uses your page's font.

The form asks for the details your booking form in Makeplans asks for, with
your labels and what you have made required. To ask for something else on a
page:

```html
<makeplans-booking account="youraccount" service-id="15" fields="name email phonenumber*"></makeplans-booking>
```

Name and email are always asked for. `phonenumber` and `notes` are optional
extras; a `*` makes one required.

## A Book button

With `mode="popup"` the form stays out of the page until it is asked for. Any
link or button with `data-booking-open` opens it. Demo: `demo/popup.html`.

```html
<a href="https://youraccount.makeplans.com" data-booking-open>Book a time</a>

<makeplans-booking mode="popup" account="youraccount" service-id="15"></makeplans-booking>
```

Give the link your booking site as its address, as above, and it still works
if the script should fail to load.

On a phone the popup is a sheet: it comes up from the bottom of the screen
and is as wide as it. On a wider screen it is a dialog near the top.

## The next free times

`<makeplans-slots>` shows the next free times as buttons. A click opens the
booking widget on the page with that time already chosen; the last button,
"More times", opens it on the full list. Demo: `demo/popup.html`. For a
service with events it shows the next events, with their dates.

```html
<makeplans-slots account="youraccount" service-id="15" count="3"></makeplans-slots>

<makeplans-booking mode="popup" account="youraccount" service-id="15"></makeplans-booking>
```

## Make it yours

Demos: `demo/themes.html`, `demo/schemes.html` and `demo/styling.html`.

**Pick a theme.** A theme is the whole look of the widget: its markup and its
layout. As in Makeplans, a theme has the name of the city it was designed in.
There are four:

| `theme` | |
|---|---|
| `san-francisco` | The default. A card with the steps on a line at the top, the days as a strip of five and the times of the chosen day in a grid. |
| `copenhagen` | A wide card in three parts: what is being booked and the steps in a rail, the month as a calendar where the days with free times can be chosen, and the times of the chosen day beside it. The form and the confirmation are as wide, with what is booked where the times were. Narrow, the parts are under each other. |
| `tokyo` | The next free time, with its day, in a band at the top, and a button that chooses it among the days and times under it. The steps stay on the page: one that is done is a line saying what was chosen. |
| `berlin` | A poster: black, the chosen day as a headline in heavy capitals and the times as large numerals. |

```html
<makeplans-booking account="youraccount" service-id="15" theme="tokyo"></makeplans-booking>
```

A theme decides the layout and a colour scheme the colours: any scheme goes
with any theme, and so does everything else here. The exception is
`berlin`, which has its own colours whatever the `scheme`; `accent` and
the variables still change them. Its letters are Archivo, a font that comes
with the widget as files beside the script (`makeplans-berlin-*.woff2`). They
are fetched from where the script is, only on a page that shows `berlin`;
nothing is loaded from anyone else.

**Pick a colour scheme.** `light` (default), `dark`, `auto` (dark or light after the
visitor's device), `warm` or `mono`:

```html
<makeplans-booking account="youraccount" service-id="15" scheme="dark"></makeplans-booking>
```

**Set your colour.** On any scheme. The text on it turns dark or light by
itself:

```html
<makeplans-booking account="youraccount" service-id="15" accent="#0a7d5a"></makeplans-booking>
```

**Adjust a scheme.** A scheme is a set of variables that your stylesheet can
set. The full list is at the top of `src/schemes.css`:

```css
makeplans-booking { --mb-radius: 4px; --mb-action: #ffd24a; --mb-on-action: #222; }
```

**The schemes on a page of your own.** A project that installs the package
can load `src/schemes.css` in its own stylesheet, for a page that is to look
like the widget without being it. The variables are then on the page's root
element. The page has the light scheme, or the one `<html>` names:

```html
<html data-mb-scheme="dark">
```

The values are `dark`, `auto`, `warm` and `mono`. A colour of your own is
set on the same element (`:root { --mb-accent: #0a7d5a; }`), so that the
button that moves a booking on follows it. The widget on such a page is as
before: it sets every variable itself.

**Restyle single pieces.** Your page's CSS does not reach inside the widget,
except for the pieces it names:

```css
makeplans-booking::part(slot) { border-radius: 999px; }
makeplans-booking::part(slot selected) { background: #222; }
makeplans-booking::part(button) { text-transform: uppercase; }
```

The pieces are `card`, `steps`, `heading`, `category`, `service`, `provider`
(one row of the provider step) and `providers` (the rows together), `day`,
`slot`, `button` (the main action), `field` (the inputs), `status` (errors),
`resource` and `logo`. The chosen day, time and provider are also `selected`. On `<makeplans-slots>` they are
`slot` and `more`.

`theme`, `scheme` and `accent` work the same on `<makeplans-slots>`.

## Several resources or services

A service in Makeplans can have several resources: rooms, saunas, members of
staff. Without a `resource-id` the customer gets any free one. With it, the
widget shows and books only that one, and says its name:

```html
<makeplans-booking account="youraccount" service-id="15" resource-id="3"></makeplans-booking>
```

A common page shows each resource with its own free times and takes the
booking in one shared popup. Demo: `demo/resources.html` (three saunas).

```html
<!-- under each photo -->
<makeplans-slots account="youraccount" service-id="15" resource-id="3"></makeplans-slots>

<!-- once on the page -->
<makeplans-booking mode="popup" account="youraccount" service-id="15"></makeplans-booking>
```

Your own links can say what they are for in the same way:

```html
<a href="…" data-booking-open data-booking-service-id="15" data-booking-resource-id="3">Book the smoke sauna</a>
```

Widgets for different services can sit on the same page; each keeps its own
times.

### Letting the visitor choose the provider

A widget without a `resource-id` does what the service is set to do on your
Makeplans booking site: the three boxes under "Settings for the booking
site" on the service. Nothing is added to the tag.

| On the service in Makeplans | In the widget |
|---|---|
| None of the three | A list on the time step: "Any available" first and chosen, then each provider. |
| Must select specific resource | The same list without "Any available". The first provider is shown to begin with. |
| Extra step for selecting resource | A step before the times that lists the providers, with "Any available" first. |
| Both of those | That step without "Any available". |
| Hide button for selecting resource, or a service with one provider | No choice. Makeplans picks a free provider. |

The provider chosen is named with the time, on the form and on the
confirmation, and is who gets the booking. With "Any available" Makeplans
picks one, by the service's own order of priority, and the confirmation
names who it was. Where the account has its own word for a resource
("Hairdresser", "Room"), the step is called that.

The visitor is not asked where the page has already said: with
`resource-id`, in a popup opened by a link with `data-booking-resource-id`,
or with `provider="none"`, for a page that shows each provider itself.
Demos: `demo/resources.html` and `demo/cases.html`.

This needs the service's settings from the Makeplans API. Until the API
gives them, the widget is as before: any free provider, or the one
`resource-id` names.

**Let the visitor choose the service.** Leave out `service-id` and the form
starts with a list of your services; choosing one shows its times. Demo:
`demo/services.html`.

```html
<makeplans-booking account="youraccount"></makeplans-booking>
```

The list has the services that are booked as appointments, in the order you
have given them in Makeplans, each with its length and, if it has one, its
price in your account's currency. A service with a description gets a "More
information" line under it that opens the description, however long, with
its headings, lists, links and pictures (scripts, styles and the like are
left out). If there is only one
service, the form goes straight to its times. A link with
`data-booking-service-id` opens such a form at that service.

If you have two or more categories in Makeplans, the form starts with those,
and choosing one lists its services. A service that is in no category is then
not offered. To change that:

- `categories="false"` skips the categories: every service in one list.
- `descriptions="false"` leaves out the descriptions.
- `category-id="7"` lists only the services of that category.

Categories inside categories are followed down to the one with the services.

## Classes, courses and other events

A service that has events in Makeplans (a class, a course, a guided tour)
needs nothing else on the page. The tag is the same, and the form lists the
service's events where another service has its times:

```html
<makeplans-booking account="youraccount" service-id="22"></makeplans-booking>
```

Each event shows when it is, its name if it has its own, where it is, what it
costs, and how many places are left when five or fewer are. One that is full
or closed for sign-up says so and can't be chosen. The visitor chooses an
event, says how many (if it takes more than one per sign-up), and signs up as
for any booking: the same form, terms, code, payment and approval.

An event that lasts whole days (from midnight to midnight in your account's
time zone) is written by its day, or by its first and last day when it lasts
several, without times. Those days are yours: they stay the same when the
visitor is in, or chooses, another time zone.

Without `service-id` such services are in the list with your other services.

**A calendar of events.** A service whose events are shown as a week
calendar on your booking site (its template in Makeplans) is shown as one in
the widget: the seven days of the week beside each other, each with its
events, and buttons for the weeks before and after. The visitor chooses an
event to read about it under the week, and signs up from there. Nothing is
set on the page.

A month calendar is for a service with a few events a month: the weeks of the
month under each other, each day with its events, and buttons for the months
before and after. The days of the months before and after that fill its first
and last week are dimmed. Makeplans has no such template to set on a service
yet, so the page asks for it: `event-template="month_calendar"`.

`event-template` is for when you want the events otherwise than your booking
site has them: `"week_calendar"`, `"month_calendar"` or `"list"`, whatever the
service is set to.

```html
<makeplans-booking account="youraccount" service-id="10"
                   event-template="month_calendar"></makeplans-booking>
```

Give the widget the width: it takes up to 1100px for a calendar, and is its
usual size for the form. It follows the room it has, not the screen. With
less than 640px the days of a week are under each other, and a day with
nothing is left out; a month keeps its shape, with a dot on each day that has
events, and a day is pressed to list its events under the month.

**One event.** For a page about a single event, name it. The form then starts
on the visitor's details:

```html
<makeplans-booking account="youraccount" event-id="481"></makeplans-booking>
```

**The next events as links.** `<makeplans-slots>` with such a service shows
the next events that can be signed up for. To link to an event yourself:

```html
<a href="…" data-booking-open data-booking-service-id="22" data-booking-event-id="481">Sign up for 14 March</a>
```

There is no waitlist in the widget: a full event can't be chosen.

## All attributes

| Attribute | |
|---|---|
| `account` | Your account's name: `youraccount` for youraccount.makeplans.com. A full address also works (`https://booking.example.com`). |
| `service-id` | The id of the service to book. Without it the visitor chooses among your services first. |
| `event-id` | The id of one event to sign up for. Needs no `service-id`. |
| `category-id` | Without `service-id`: only the services of this category. |
| `categories` | Without `service-id`: `false` lists every service at once, also for an account with categories. |
| `event-template` | For a service with events: `week_calendar` shows them as a week calendar, `month_calendar` as a month calendar, `list` as a list. Without it the service's own setting decides. |
| `descriptions` | Without `service-id`: `false` lists the services without their descriptions. |
| `resource-id` | Only this resource of the service. Without it, any free resource, or the one the visitor chooses where the service lets them. |
| `provider` | `none`: the visitor is not asked to choose a provider, whatever the service is set to. |
| `mode` | `inline` (default) sits in the page. `popup` is a dialog, opened by anything with `data-booking-open`. |
| `theme` | The whole look: markup and layout. `san-francisco` (default), `copenhagen`, `tokyo` or `berlin`. A name there is no theme of shows the default. |
| `scheme` | The colours of the theme: `light` (default), `dark`, `auto`, `warm` or `mono`. |
| `accent` | Your main colour, as `#rrggbb`. |
| `logo` | The Makeplans logo at the foot of the card, linked to makeplans.com. `color` (default) has the red icon, `mono` is in one colour (the default with `scheme="mono"`), `false` leaves it out. The logo is a file beside the script; where it can't be loaded (or with a bundler), the name is written as text. |
| `fields` | Which fields to ask for; `*` makes one required. Without it the form asks for what your booking form in Makeplans asks for (name, email, phone and message if your account doesn't say). |
| `days-ahead` | How many days ahead to offer times: today and this many days after it, as the days are in the time zone shown. Default 14. |
| `hours` | Only offer times within these hours of the day, such as `7-21`, in the time zone shown. Useful when visitors are in other time zones. |
| `timezone` | The time zone the page starts in, such as `Europe/Oslo`. Default: the visitor's own. See below. |
| `locale` | The customer's language for emails from Makeplans. Default: the widget's language, which is your page's. See [Languages](#languages-and-accessibility). |
| `verification` | Only for accounts set to confirm bookings with a link in an email: `link`. See below. |
| `count` | On `<makeplans-slots>`: how many times to show. Default 3. |

`account`, `service-id`, `event-id`, `category-id`, `categories`, `resource-id`, `provider`, `events` and `timezone` on
`<makeplans-booking>`
can be changed while the page is open: the widget then shows the times of what
they name. The other attributes are read once, when the widget starts.

## Time zones

Times are shown in the visitor's own time zone, named under the heading. The
name is also a list: the visitor can choose another zone, and the days and
times change to it. A time already chosen stays chosen. Every widget on the
page shows the same zone, and the choice lasts until the page is loaded again.

For a service people come to you for, `timezone="Europe/Oslo"` starts the page
in your zone instead; the visitor can still change it. The first element on
the page that names a zone decides.

Whatever zone is shown, the booking is for the same moment. The emails and the
calendar file come from Makeplans and are not changed by the zone chosen here.

## How a booking is confirmed

After the form, Makeplans sends the customer a code by email or SMS, and the
widget asks for it. That is what an account does unless set up otherwise, and
it needs no attribute.

If your account is set to send a link by email instead, add
`verification="link"`. The widget then tells the customer to click the link,
and shows the booking as confirmed once they have.

Once a booking is made, "Change or cancel" opens the booking's page on your
booking site, where the customer can do what your account allows.

If your account confirms bookings with BankID or Vipps, the customer chooses
the time in the widget and finishes the booking on your booking site, which
opens in a new tab.

If the service needs payment, the widget links on to Makeplans' payment page.
If bookings need your approval, it tells the customer the request is sent.

If a service takes more than one person at a time (its capacity in Makeplans),
the form asks how many, from the fewest the service allows, and shows the
times with room for that many.

If nothing is free in the days offered, the form says when the next free
time is (up to 90 days on) and can show the times from that day.

The price of the time chosen is shown before the customer books, for as many
as it is for. If a service's price changes through the day or week (price
rules in Makeplans), each time shows its own price on the days where they
differ.

If your account requires customers to accept your terms (a setting in
Makeplans), the form gets a box to tick above the Book button, with a link to
the terms on your booking site. There is nothing to set up on the page.

## Languages and accessibility

The widget speaks the language of the page it is on, with nothing to set up:
its internationalisation (i18n) is built in.
Its texts come in ar, cs, da, de, en, es, fr, he, it, lt, lv, ms, nb, nl, pl,
pt, ru, sl, sq and sv ([see them](https://widget.makeplans.com/demo/languages.html)).

Which language it is in, the first of these that is there:

1. The nearest `lang` above the widget, which for most pages is
   `<html lang="…">`. A `lang` on a section of the page, or on the widget's
   own tag, counts before the page's, so one page can have widgets in several
   languages.
2. The language of the visitor's browser, on a page that names none.

In a language the widget has no texts for, the texts are in English.

- **Dates, times, prices and numbers** are written the way the language
  writes them, by the visitor's browser, also in a language the widget has no
  texts for. `en` is American English, with times as 2:30 PM; `es` is Spanish,
  and writes 14:30. The whole of `lang` counts, so `en-GB` writes 14:30 too.
- **Right to left:** in Arabic and Hebrew the widget reads from right to left,
  also on a page that reads the other way.
- **Screen readers** are told which language the widget's texts are in.
- **What your account wrote** is shown as you wrote it: the names and
  descriptions of services, your own form fields and your terms.
- **Emails from Makeplans** to the customer are in the widget's language
  where Makeplans has it (not Arabic), or in the one `locale` names.
- The names in the list of time zones are not translated (`Europe/Oslo`).

The language is read once, when the widget is put in the page. A page that
changes language without loading again puts in a new tag.

The widget can be used with the keyboard alone, and is built for screen
readers: days and times are radio groups moved through with the arrow keys,
errors are tied to the field they belong to, and the popup returns the cursor
to where it was opened from. The schemes meet the WCAG AA contrast levels; if
you set your own colours, check theirs.

## Your own markup (for developers)

Put the three steps inside the element and load `makeplans-widget.core.js`,
which has no themes. With a bundler that is `import '@makeplans/widget/core'`
(and `import '@makeplans/widget'` for the whole widget); both only work in a
browser. The widget shows the right step, fills in days and times
by cloning your `<template data-part>` elements, and reads its texts from your
`data-` attributes. Nothing is styled for you.

`demo/custom.html` has three examples: the default layout with a slot of its
own, a different layout, and a complete, small one to copy from. The parts:

| In the markup | |
|---|---|
| `data-step="time"`, `"details"` (the `<form>`), `"done"` | The three steps. Required. |
| `template[data-part="day"]`, `"group"`, `"slot"` | What a day, a part of the day and a time are made from. Required. |
| `data-days`, `data-slots` | Where days and times go. `data-slots` carries `data-morning` and `data-afternoon`. |
| `data-loading`, `data-picker`, `data-empty`, `data-empty-text`, `data-retry` | Shown while loading, when there are times, and when there are none or they can't be fetched. While times are fetched again (for another number of people, say), the ones there stay: `data-picker` gets `data-stale` and can't be used until the new ones have come, so dim it if you like. |
| `data-page="-1"`, `data-page="1"`, `data-month` | Earlier and later days, and the month shown. |
| `data-span="month"` on `data-days`, `data-weekdays` | Optional: the days as a month and not five at a time. `data-days` then gets every day of the month of the chosen day, in whole weeks; a day without free times is `disabled`, one of the month before or after has `data-outside`, and today has `data-today`. `data-page` goes to the month before or after with free times, `data-month` names the month and its year, and `data-weekdays` is filled with the seven weekdays' names. |
| `data-day-title` | Optional: filled with the chosen day by name, or with `data-day-title="short"` its short form. |
| `data-next-up` | Optional: an element that offers the next free time, shown whenever `data-picker` is. In it `data-next-time`, `data-next-day` and `data-next-price` are filled in, and a button marked `data-next-slot` chooses that time as a press on it among the times does; it has `aria-pressed` when that is the time chosen. |
| `data-flow="page"` on any element, `data-state` | Optional: with it the steps of the booking all stay on the page until it is made, not one at a time. Every step says where it is with `data-state`: `done`, `current` or `todo` (also without `data-flow`), and the styles decide what a done one and a coming one show. |
| `data-continue`, `data-back`, `data-submit`, `data-close`, `data-again` | Buttons. `data-again` starts a new booking after one is through. |
| `data-when`, `data-zone`, `data-duration`, `data-email`, `data-resource` | Filled with the chosen time, the name of the time zone shown, the length of a time, the email typed and the name of the resource (with `resource-id`, or the provider the visitor chose; one inside `data-step="time"` is left empty when the visitor chooses there). |
| `data-step="provider"`, `data-providers`, `template[data-part="provider"]` | Optional, for a service whose provider is chosen in a step of its own: the step (before `data-step="time"`), where the providers go, and what each is made from: a button marked `data-choose-provider`, or an element with it inside, with `data-title` for the name. `data-any` on `data-providers` holds the text for "any available". In the step, all optional: `data-providers-loading`, and `data-providers-empty` with a button marked `data-providers-retry`, shown when the providers can't be fetched. Once one is chosen, an element marked `data-provider-chosen` is shown, where `data-provider-title` is filled with the name (it holds the text for any in `data-any`) and a button marked `data-change-provider` goes back to the step. |
| `data-provider`, `<select data-provider-select>`, `data-provider-label` | Optional, for a service whose provider is chosen on the time step: an element shown then, the select the visitor chooses in (with `data-any` holding the text for "any available"), and an element that names the one chosen. |
| `data-provider-name` | Optional: an element whose text is replaced by the account's own word for a provider, where it has one. On a `select` it is the `aria-label`. |
| `<select data-zone-select>` | Filled with the time zones to choose from. Optional: without it the times stay in the visitor's zone, or the one `timezone` names. |
| `data-count`, `<select data-count-select>`, `data-count-label`, `data-count-text` | Optional, for a service that takes several: an element shown then, the select the visitor chooses how many in, and elements that say the number (the latter with the words in `data-label`). |
| `data-total`, `data-slot-price` | Optional: what the time chosen costs, and (inside the `slot` template, with the time in `data-time`) what a time costs on a day where the times differ in price. |
| `data-next` | Optional: a button shown when nothing is free in the days offered but a later day has free times; it shows them. The sentence naming the day is `data-text-next` on `data-empty-text`, with `{date}` where the day goes. |
| `data-status` | Errors, with the texts in `data-taken` and `data-failed`. |
| Form fields | Each in a `<label>` with a `<small data-error>`. `name`, `email` and `phonenumber` are the customer, `notes` goes on the booking, any other name is sent in `custom_data`. A checkbox named `terms_accepted` is for an account that requires its terms accepted: it is shown and required only then, with `data-terms` on the element to hide and `data-terms-link` on a link to the terms. Any kind of field works (hidden, select, radio buttons, checkboxes), and a value or choice in your markup is where it starts. |
| `data-pending`, `data-payment`, `data-approval`, `data-confirmed`, `data-lapsed` | Shown while the booking awaits the customer's confirmation, payment, the account's approval, once it is confirmed, and when it was not confirmed in time or was declined or cancelled. An element can carry several. |
| `data-pay` | A link that becomes Makeplans' payment page for the booking. |
| `data-by="link"`, `data-by="code"` | Shown for that way of confirming. |
| `data-via="email"`, `data-via="sms"` | Shown when Makeplans sent the code that way. `data-email` then holds the phone number for SMS. |
| `data-code`, `data-verify`, `data-code-error` | The code field, its button and its error. |
| `data-calendar` | A link that becomes the booking as a calendar file. |
| `data-manage` | Optional: a link that becomes the booking's page on your booking site, where the customer can change or cancel it. Mark it `data-confirmed data-approval` to show it only then. |
| `data-steps` | An `<ol>` whose items get `is-done` and `is-current`. Three items are the time, details and done steps; with a service or category step, mark each item `data-for="category"`, `"service"`, `"time"`, `"details"` or `"done"`, and a `<b>` in it gets its number. |
| `data-step="service"`, `data-services`, `template[data-part="service"]` | Only without `service-id`: the step where the visitor chooses a service, where the list goes, and the button (`data-service`) each service is made from, with `data-title`, `data-length` and `data-price`. The template can also be an element with that button inside it and, beside it, `data-description` for the service's description, in a `<details data-about>` or any element marked `data-about`, which is hidden for a service without one. A button marked `data-choose` in there chooses the service too. |
| `data-events`, `template[data-part="event"]` | Only for a service with events: in the time step, where the list goes, and what each event is made from: a button marked `data-event`, or an element with it inside. In it, all optional: `data-event-when`, `data-event-title`, `data-event-resource`, `data-event-price`, `data-event-month` (a heading, shown on the first event of each month), `data-event-places` (with `data-left="{count} left"`, `data-full` and `data-closed` holding the texts), and `data-event-description` in an element marked `data-event-about`, where a button marked `data-choose-event` chooses the event too. `data-days` and `data-slots` are then hidden; put them in an element marked `data-picker`. |
| `data-event-calendar`, `template[data-part="calendar-day"]`, `template[data-part="calendar-event"]` | Optional, for a service that shows its events as a calendar, of a week or a month; without `data-event-calendar` they are listed. It gets `data-span="week"` or `"month"`. In it: `data-calendar-days` (where the days go: seven, or the whole weeks of a month, so seven columns that wrap are both; `data-all-day` on it holds the text for an event of whole days), `data-calendar-title`, buttons marked `data-calendar-turn="-1"`, `data-calendar-turn="1"` and `data-calendar-now`, `data-calendar-none` (shown in a week or month with nothing), and `data-chosen` for the event chosen, with `data-chosen-title`, `data-chosen-when`, `data-chosen-resource`, `data-chosen-places` (with `data-left`), `data-chosen-price`, `data-chosen-description` and a button marked `data-sign-up`. A text that is one thing for a week and another for a month is held in `data-text-week` and `data-text-month`, on any element in the calendar (on a `data-calendar-turn` button it becomes the `aria-label`). A day is made from the `calendar-day` part (`data-day-weekday`, `data-day-date`, `data-day-name` for an element to be named by the whole date, and `data-day-events` where its events go; it gets `data-today`, `data-none`, and in a month `data-outside` for a day of another month), an event from the `calendar-event` part: a button marked `data-calendar-event`, with `data-event-time`, `data-event-title` and `data-event-places` (with `data-left`, `data-full`, `data-closed`). For a month where there is no room for every day's events, a button marked `data-calendar-pick` in the day part picks that day: the day picked gets `data-picked` (the first with events to begin with), to show only its events; the button gets `aria-pressed`, and is disabled on a day with nothing. The themed widget marks its card `data-wide` while the calendar shows. |
| `data-more-events`, `data-seats`, `data-seats-select` | Optional: a button that lists twenty more events, and in the details step a `<select>` (and an element around it, shown with it) for how many the sign-up is for. |
| `data-text-time`, `data-text-event` | Optional, on a heading or a step's name: its text for a service with times, and for one with events. |
| `data-services-loading`, `data-services-empty`, `data-services-empty-text`, `data-services-retry` | Shown while the services load, and when there are none (`data-text-none`) or they can't be fetched (`data-text-error`). |
| `data-service-title`, `data-service-chosen`, `data-change-service` | The name of the chosen service, an element shown once one is chosen, and a button back to the list. |
| `data-step="category"`, `data-categories`, `template[data-part="category"]` | Optional, for accounts with categories: the step where the visitor chooses one, where the list goes, and the button (`data-category`) each is made from, with `data-title`. Without the step the services are one list. |
| `data-categories-loading`, `data-categories-heading` | Shown while the categories load, and once there are some to choose from. |
| `data-category-title`, `data-category-chosen`, `data-change-category` | In the service step: the name of the chosen category, an element shown with it, and a button back to the categories. |
| `data-category-parent`, `data-category-parent-title`, `data-category-up` | In the category step, inside a category: an element shown then, the name of that category, and a button one level up. |

Anything but the required parts can be left out. With `mode="popup"` wrap the
steps in `<dialog class="mb-host">`.

`<makeplans-slots>` with your own markup takes a `<template>` holding the link
each time is made from.

### Events

On the element, bubbling: `makeplans-booking:open`, `:category`, `:service`
and `:provider` (the visitor chose one, with `event.detail.categoryId`,
`serviceId` and `resourceId`, which is `null` for any), `:slot` (a time was chosen), `:event` (an event was chosen, with `event.detail.eventId`) and `:booked` (the booking was made, not yet confirmed). On
`document`: `makeplans-booking:confirmed`, once the booking is confirmed (not
while it awaits payment or approval), with `event.detail.serviceId`,
`resourceId` and, for an event, `eventId`. Use them for analytics. Also on `document`:
`makeplans-booking:zone` when the time zone shown changes, with
`event.detail.timeZone`.

`makeplans-booking:client` fires on `document` before the first request. A
listener can set `event.detail.client` to its own `Makeplans` client, for a
proxy or test data (`demo/dummy.js` does).

### The client

The script also gives the page `Makeplans`, the client the widget uses, for
your own requests to the public API:

```js
var mp = new Makeplans('youraccount');
mp.slots(15, {from: new Date(), to: '2026-12-31'}).then(function(slots) { … });
```

It is its own package, `@makeplans/client`, whose README documents it with
examples.

## Development

```
npm run build   # dist/ from src/
npm test        # builds, then tests the i18n, the themes and the built file
```

No dependencies but the client. The elements are tested in a browser: open
`test/widget.html` after a build and read the list.

The site is built with [Jekyll](https://jekyllrb.com) (`bundle exec jekyll
serve`, after a build of the widget). `index.html` and the pages in `demo/`
hold only what is their own: a title and a description in their front
matter, with their styles, and their content. The layouts in `_layouts/`
give them the head, the link preview tags and the top bar. The documentation
page is this README in a layout of its own.

- The client for the public API is the package `@makeplans/client`. The build
  takes it from `node_modules/` (or from its repository in the folder beside
  this one, `../makeplans-js`) and puts it in the widget's file.
- `src/makeplans-booking.js`, `src/makeplans-slots.js`: the elements.
- `src/schemes.css`: the colour schemes, as variables only.
- `src/base.css`: the styles every theme gets, before its own.
- `src/themes/<name>/`: a theme, one folder for each. See below.
- `src/i18n/<language>.json`: the i18n, one file for each language, with
  the same keys in all of them. `{key}` in a theme is an i18n key. A new key
  goes into every file in the same change (`en.json` first: the tests then
  name the languages that lack it), and a new file is a new language.
- `demo/`: one page per use case, on dummy data (`demo/dummy.js` lists the
  cases it can show). `demo/cases.html` shows the cases side by side: an
  account with its own booking form, terms to accept, a service for several
  with prices by the time, the choice of provider, full days, and refused
  and lapsed bookings.
  `demo/events.html` has the services with events, `demo/calendar.html` a
  week and a month of them.

The files in `src/` share one scope and name each other's functions directly;
the build wraps them together.

A change that a page with the widget can notice goes into `CHANGELOG.md`, in
the same change, under the version it will be released in. A changed name
also goes into a "Moving from" section below.

### A new theme

A theme is a folder in `src/themes/`. The folder's name is the theme's name,
the city it was designed in, in small letters with hyphens. Nothing is
configured anywhere: the build takes every folder there, and
`theme="<name>"` then shows it.

Every theme has the same three files, with these names. The build stops if
one is missing.

```
src/themes/tokyo/
  booking.html   the markup of <makeplans-booking>
  booking.css    its styles
  slots.css      the styles of <makeplans-slots>
```

To make one, copy the folder of the theme nearest to what you want under the
new name and change the three files. A theme has no code of its own.

`booking.html` has every step (`category`, `service`, `provider`, `time`,
`details`, `done`) and a template for each part the widget fills in, the
`provider` part among them: `npm test` names what a theme lacks.

A theme with letters of its own has two things more, as `berlin` does: the
font files in `fonts/`, with the licence they come under, and
`fonts.json`, which lists each with the `family` the styles name it by, its
`file`, and its `weight`, `stretch` and `unicodeRange` where it has
them. The build puts the files in `dist/` as
`makeplans-<theme>-<file>`, and the widget tells the page of them the first
time the theme is shown, so the browser fetches one only when there is text
for it. Fonts are never loaded from a third party.

**What a theme's styles are made of.** Three layers, in this order:

| | | |
|---|---|---|
| `src/schemes.css` | The colours, corners, shadow and heading font, as variables. | Always there. |
| `src/base.css` | What the code counts on, not a matter of looks: `[hidden]`, `.mb-sr` (for screen readers only), the dialog of the popup without its width, the popup as a sheet on a phone, the dimming of times that are fetched again. | Always there. A theme can change any of it in its own rules. |
| `src/components/` | The standard components: a ready-made look for each part of the widget, written with the variables only. | Only what the theme imports. |
| the theme's `booking.css` | What makes it this theme. | |

**The standard components.** A new theme does not have to draw every view.
One line at the top of its `booking.css` gives it a whole widget, every
view styled, and the rules after that line change what the theme wants
different:

```css
@import "../../components/standard.css";
```

`berlin`, `tokyo` and `copenhagen` are written so, and
`san-francisco` is the standard set as it is. A theme that draws a part
itself leaves the set and imports the components it still wants one by one:

| Component | |
|---|---|
| `card.css` | The card, its headings, links and icons. |
| `summary.css` | The line that says what is chosen, with the way to change it. |
| `steps.css` | The steps on a line. |
| `meta.css` | The length of a time, and the time zone and how many as lists to choose from. |
| `states.css` | The error message, the blocks shown while loading, and nothing to show. |
| `services.css` | The categories and the services, one to a row. |
| `description.css` | A description as written in Makeplans, and the line that opens it. |
| `events.css` | A service's events as a list. |
| `calendar.css` | A service's events as a calendar of a week or a month. |
| `days.css` | The days as a strip of five. |
| `slots-grid.css` | The times of a day in a grid, morning and afternoon. |
| `buttons.css` | The button that moves the booking on, and the smaller ones. |
| `form.css` | The fields of the form. |
| `done.css` | The confirmation, in every state a booking can be in. |
| `logo.css` | The Makeplans logo as the card's last line. |
| `popup.css` | The popup's width and its close button. |
| `focus.css` | The outline of what has the keyboard focus, forced colours, reduced motion. |
| `slots-row.css` | For `slots.css`: the row of `<makeplans-slots>`. |

A component styles the class names the themes' markup uses (`bk-…`,
`mb-…`), so a theme that imports one keeps those names in its
`booking.html`. A chosen day or slot is styled as a radio button
(`aria-checked="true"`), which it is in the widget, and as a toggle button
(`aria-pressed="true"`), for markup where several can be chosen.

Another project can load `src/schemes.css` and the files in
`src/components/` from the package, as the Makeplans booking site does:
they are named in `exports` in `package.json`. A file that gets a new name
is listed under "Changed names" in `CHANGELOG.md`, and
`test/styles.test.js` fails until its list has the name. `@import` names a file beside the one that has the line;
the build writes it in, and a file many themes import is in the built script
once.

**`booking.html`** is all the widget shows, in one element:

- The outermost element has the class `mb-card`, whatever it looks like. The
  code reads the language and the background from it, moves it into the
  popup, and marks it `data-wide` while a calendar of events shows.
- In it are the five steps, each an element marked `data-step`: `category`,
  `service`, `time`, `details` and `done`. The code shows one at a time, in
  that order. A theme whose card says `data-flow="page"` keeps them all on
  the page, and styles each by its `data-state`, as `tokyo` does.
- How the days are drawn is the theme's choice among what the code can do:
  five at a time or a month (`data-span="month"` on `data-days`, as
  `copenhagen`), with the next free time over them or not (`data-next-up`,
  as `tokyo`).
- What the code fills in is marked with the `data-` attributes and
  `<template data-part>` elements listed under
  [Your own markup](#your-own-markup-for-developers). They are the same for a
  theme as for a page's own markup.
- `{key}` is an i18n key from `src/i18n/`, shown in the language of the page.
- The pieces carry the `part` names listed under
  [Make it yours](#make-it-yours), so that a page can restyle them.

**`booking.css`** styles that markup. Two things in it are not in
`booking.html`, because the code writes them:

- the popup: `dialog.mb-host` around the card, which needs a width, and its
  close button `.mb-close`. On a screen up to 520px wide `src/base.css`
  makes the popup a sheet at the bottom, as wide as the screen, whatever the
  theme's width.
- the fields of an account's own booking form: `.bk-field`, and `.bk-check`
  for a checkbox

**`slots.css`** styles the row of `<makeplans-slots>`, whose markup the code
writes: `.mb-slots` around a `button` for each time, the last of them
`.mb-slots-more`,
and an `i` for each time while they load.

In both stylesheets the colours, corners, shadow and heading font are the
variables in `src/schemes.css`, so that every scheme and `accent` work with
the theme. A theme with colours of its own sets those variables for
`:host, :host([scheme])` in both files, as `berlin` does.

Then:

1. `npm test` builds the widget and checks that the theme has its three
   files, its steps and its parts, and that every i18n key it names exists.
   The build stops at an `@import` of a file there is none of.
2. Add it to `demo/themes.html` and to the list of themes under
   [Make it yours](#make-it-yours).

The theme shown without a `theme` attribute is named in
`bookingDefaultTheme`, in `src/makeplans-booking.js`.

## Moving from 0.5

What changed in each version is in the
[changelog](CHANGELOG.md). This section and
the next have the names to change.

0.6 has the names Makeplans has. A theme is a whole look, markup and
layout, and has the name of a city; what 0.5 called a theme, a set of
colours, is a scheme. A free time is a slot in the names a page writes, as
in the API, and still a time in what the visitor reads. The old names are
not read.

| 0.5 | 0.6 |
| --- | --- |
| `theme="dark"` (and `light`, `auto`, `warm`, `mono`) | `scheme="dark"` |
| `template="steps"` | `theme="san-francisco"` |
| `<makeplans-times>` | `<makeplans-slots>` |
| `::part(time)` and `::part(times)` on it | `::part(slot)` and `::part(slots)` |
| `data-booking-time` | `data-booking-slot` |
| The event `makeplans-booking:time` | `makeplans-booking:slot` (from 0.6.1) |
| `data-times`, in `template[data-part="group"]` | `data-group-slots` |

Until `theme="dark"` is changed, the widget is shown in the light scheme,
with a warning in the console. A `<makeplans-times>` that is not changed
shows nothing.

## Moving from 0.4

0.5 has one calendar of events, of a week or of a month, where 0.4 had a
week. Its names changed with it, and the old ones are not read: until they
are changed, the events are listed.

- The attribute `events="week"` is `event-template="week_calendar"`, and
  `events="list"` is `event-template="list"`.
- Only for a page with its own markup for the week:

| 0.4 | 0.5 |
| --- | --- |
| `data-week` | `data-event-calendar` |
| `data-week-title`, `data-week-turn`, `data-week-now`, `data-week-days`, `data-week-none` | `data-calendar-title`, `data-calendar-turn`, `data-calendar-now`, `data-calendar-days`, `data-calendar-none` |
| `data-week-chosen` | `data-chosen` |
| `template[data-part="weekday"]` | `template[data-part="calendar-day"]` |
| `data-col-name`, `data-col-weekday`, `data-col-date` | `data-day-name`, `data-day-weekday`, `data-day-date` |
| `data-cells` | `data-day-events` |
| `template[data-part="cell"]` | `template[data-part="calendar-event"]` |
| `data-cell` | `data-calendar-event` |
| `data-cell-time`, `data-cell-title`, `data-cell-places` | `data-event-time`, `data-event-title`, `data-event-places` |

## Limits

- The visitor chooses the provider only when the API gives the service's
  settings (`settings` on a service), which it does not do yet. A page's own
  markup needs the step or the list for it: with only one of them, that one
  is used for either setting, and with neither Makeplans picks the provider.
- A provider is a name: the API has no picture or description of one. How
  many ("Extra step for selecting count") is a list on the time step, not a
  step of its own.
- An account that confirms with a link has to say so (`verification="link"`);
  the API does not tell a link from a code.
- The list of services shows the service's standard price. A price that
  varies with the time (price rules) is shown on the times and once a time is
  chosen.
- Services booked by the time of day and services with events can be chosen,
  not gift cards or passes, nor services booked by the day.
- Events are a list, soonest first, a week calendar for a service set to
  show them so, or a month calendar where the page asks for it. There is no
  calendar of all an account's events together,
  and no waitlist. A course over several occasions is listed as the API gives it:
  one event for each occasion.
- From your booking form, a hidden field is left out, and so is a field
  inside an `{% if %}` in the form.
- An account that confirms bookings with BankID or Vipps has the booking
  finished on its booking site, not in the widget.
- A booking is changed or cancelled on its page on your booking site; the
  widget links to it.
- The ready-made widget has no panel mode (a form that unfolds in place).
- A theme is markup and layout. The days are five at a time or a month, with
  or without the next free time over them; one that picks a time in yet another way (hours on an
  axis, say) also needs code for it.
- `theme` is read when the widget starts: changing it afterwards does
  nothing.

## Licence

MIT. Copyright MakePlans AS.
