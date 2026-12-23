---
title: "Let the visitor choose the provider"
type: feat
status: draft
date: 2026-12-23
---

# Let the visitor choose the provider

## Goal

A service in Makeplans can say that the visitor must choose a provider
before the times, or may choose between a specific provider and any. The
widget follows that setting, in every theme, with nothing added to the page.

## Context

Today the provider is decided by the page, not the visitor:
`resource-id` locks a widget to one provider, a page can show one
`<makeplans-slots>` per provider, and without either Makeplans assigns a
free one. The widget fetches the service but does not read how its provider
is chosen, and no theme has a place to choose one.

What is already there to build on:

- `@makeplans/client` has `providers(serviceId)`: the resources that
  offer a service, with their names.
- Every slot lists the free providers in `available_resources`, and
  `slots()` takes `selected_resources`.
- `use(resource)` in `src/makeplans-booking.js` moves a widget to one
  provider's times (its own store per provider), and a booking is sent with
  `resource_id` when the widget has one.
- The step flow takes optional steps already (`category`, `service`), and
  a theme can keep the steps on the page (`data-flow="page"`, as
  `tokyo`).

Left for the version after 0.6.

## Tasks

### Explore first

- [ ] Find what the public API says about the setting: the field on
      `GET /services/:id` (and in the list of services), its values, and
      whether it tells "must choose first" from "may choose, or any". If the
      public API does not expose it, that is a change to ask for in the API
      before anything here.
- [ ] Read how the Makeplans booking site behaves for each value, as the
      thing to match: where the choice is, whether "any" is offered when a
      choice is required, what is shown for a service with one provider.
- [ ] Check what `providers(serviceId)` returns beyond id and title
      (picture, description, order), and whether it lists providers that
      cannot be booked online.
- [ ] Decide how the setting meets what the page says: `resource-id` on the
      tag (expected: the page wins and nothing is asked), a
      `<makeplans-slots>` or link that opens the popup for one provider,
      and services with events (expected: no provider choice).
- [ ] Decide what "any" shows: the times of all providers together, as
      today, and whether the provider Makeplans assigns is named on the
      confirmation.

### Build

- [ ] Read the setting when the service is fetched, and keep it with the
      service's other rules.
- [ ] Must choose first: a `provider` step between `service` and
      `time`, listed from `providers()`, with its own loading, empty and
      error states. Times are fetched only once one is chosen.
- [ ] May choose: a selector on the time step with "any" first and chosen,
      which fetches the times again for the provider picked (the times on
      screen stay, dimmed, as for another number of people).
- [ ] The provider chosen is named with the time, on the form and on the
      confirmation, with a way to change it.
- [ ] Markup hooks for a page's own markup, all optional: the step, the
      list and its template part, the selector, the name.
- [ ] The step and the selector in each theme: `san-francisco`,
      `copenhagen` (rail and month), `tokyo` (a line among the steps on
      the page), `berlin`.
- [ ] i18n keys in all 20 languages: the step's name, its heading, "any".
- [ ] The demo's stand-in API (`demo/dummy.js`) and the tests' answer both
      cases; a demo page, or a part of `demo/resources.html`.
- [ ] Browser tests: each setting, a service with one provider, a provider
      with no free times, `resource-id` beside the setting, the popup
      opened for a provider.
- [ ] README (attributes, own markup, limits) and CHANGELOG.

## Notes

- Open: the name of the field in the public API. Not looked up yet.
- Open: is "any" offered when the service requires a choice?
- Open: a page attribute to override the service's setting (ask where the
  service does not, or never ask). Not needed for following the setting;
  leave out unless someone asks.
- The provider step is one more optional step, so the step line of
  `san-francisco` can reach five steps (category, service, provider, time,
  details) before "done": check it still fits by name on a narrow card.
- Each provider has its own store of times, so going back and choosing
  another fetches again; a provider seen before is shown from what is held.
