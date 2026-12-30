---
title: Phase banner
description: Use the phase banner component to show users your service is still being worked on
section: Components
aliases: alpha banner, beta banner, prototype banner, status banner, feedback banner
discussionId: 4973
layout: layout-pane.njk
---

{% from "_example.njk" import example %}

Use the phase banner component to show users your service is still being worked on.

{{ example({ group: "components", item: "phase-banner", example: "default", html: true, nunjucks: true, open: false, loading: "eager" }) }}

## When to use this component

Services hosted on a service.gov.uk domain must use the phase banner until they pass a live assessment.

Use an alpha banner on prototypes. Once people use your service to do real tasks, such as applying for something, it’s in private or public beta, so use a beta banner.

Find out [how the alpha phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-alpha-phase-works) and [how the beta phase works](https://www.gov.uk/service-manual/agile-delivery/how-the-beta-phase-works) in the GOV.UK Service Manual.

## How it works

There are 2 ways to use the phase banner component. You can use HTML or, if you are using [Nunjucks](https://mozilla.github.io/nunjucks/) or the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk), you can use the Nunjucks macro.

Show the Phase banner inside the `<header>` element, directly after either:

- the [Service navigation component](/components/service-navigation/)
- the [GOV.UK header component](/components/header/) (if your service does not use the Service navigation component)

If you use Nunjucks, use the `headerEnd` block to place the Phase banner on your page.

See ['Add extra content at the start or end of the `<header>` element' in 'Page template: Blocks and options'](/styles/page-template/#add-extra-content-at-the-start-or-end-of-the-header-element).

Phase banners are shown across all pages of a service, so users should understand it as a service-level message.

You can choose to place the Phase banner in a more appropriate place for your service, however you’ll need to customise the component and provide your own CSS code to make it show correctly.

### Collect feedback from users

Use the [Feedback component](/components/feedback/) to ask users to give feedback about your service and provide them with a link to a feedback page.

[Find out what feedback you need to collect at each phase](https://www.gov.uk/service-manual/measuring-success/measuring-user-satisfaction#measure-user-satisfaction-through-each-service-phase) in the GOV.UK Service Manual.
