# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: businesses already on Makeplans (salons, clinics, saunas, courts, studios) who want booking on their own website instead of sending customers to their Makeplans booking site. They need to see that it is easy to add and that it will look like their site, not like Makeplans.

Secondary: the developer or web agency who puts it on the site, and prospects without a Makeplans account who find the widget first.

## Product Purpose

`@makeplans/widget` lets visitors book a time on a business's own website: they pick a time, fill in their details and confirm without leaving the page. It is a web component that talks to the Makeplans public API from the browser, with no API key and no server.

The landing page and demos (widget.makeplans.com) exist to make a business owner believe the widget can take on their brand, by letting them change its look themselves, and to lead prospects to a Makeplans trial.

Success: the visitor has played with the widget's look (colour scheme, colour, font, layout) and left believing it can match their site; prospects start a Makeplans trial.

## Positioning

"Your brand, not ours": the widget takes the page's font, any colour, five ready-made colour schemes, variable-level adjustments, restyling of single parts, or fully custom markup. Makeplans steps back; the business's customers book with the business.

It is the same booking engine as the Makeplans booking site: the account's own form, terms, prices, verification and events, with nothing to set up on the page.

## Operating Context

- Embedded with two lines (a script and a `<makeplans-booking>` tag) after the business registers its site address in Makeplans under Setup → Developer → Embed.
- Modes: inline form, popup from any `data-booking-open` link, and `<makeplans-slots>` for the next free times.
- The demos run on made-up data (`demo/dummy.js`) and send nothing; the confirmation code is 123456.
- Published on npm and unpkg; the landing page and demos deploy to GitHub Pages on every push to `master`.

## Capabilities and Constraints

- Colour schemes (`scheme`): `light` (default), `dark`, `auto`, `warm`, `mono`; `accent` sets any colour; scheme variables (`--mb-*`) and `::part()` restyle; `theme` is the markup and layout (`san-francisco`, `copenhagen`, `tokyo`, `berlin`), and the core build allows fully custom markup.
- 20 languages from the page's `lang`, right-to-left included; any time zone.
- Keyboard and screen reader accessible; the colour schemes meet WCAG AA contrast.
- The repository is public (MIT). Makeplans' design system (makeplans/design) is private, so pages here use a copied, marked subset of its tokens and fonts.
- Limits are listed in the README (no gift cards or passes, no day bookings, no month of days to pick a time from).

## Brand Commitments

- The widget's default colour schemes stay neutral so they suit any customer's site; Makeplans branding is limited to the small "Powered by Makeplans" mark.
- The landing page and demo frames are Makeplans' own pages and follow the Makeplans design system (makeplans/design, "The Oslo Workshop").

## Evidence on Hand

- Working demos on dummy data for every case in `demo/`.
- Real facts from the README: 20 languages, five colour schemes, WCAG AA schemes, MIT licence, one script file.
- No customer testimonials or install counts are in the repo; never invent them.

## Product Principles

1. Show, don't claim: the visitor changes the widget's look themselves.
2. The customer's brand leads; Makeplans frames.
3. Two lines to start, with depth available when needed.
4. Every language and every visitor, including keyboard and screen reader users.

## Accessibility & Inclusion

WCAG 2.2 AA for the pages and the widget, in all languages and both text directions.
