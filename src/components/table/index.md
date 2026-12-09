---
title: Table
description: Use the table component to make information easier to compare and scan for users
section: Components
aliases:
discussionId: 6059
layout: layout-pane.njk
---

{% from "_example.njk" import example %}

{% from "govuk/components/inset-text/macro.njk" import govukInsetText %}

Use the table component to make information easier to compare and scan for users.

{{ example({ group: "components", item: "table", example: "default", html: true, nunjucks: true, open: false, size: "m", loading: "eager" }) }}

## When to use this component

Use the table component to let users compare information in rows and columns.

## When not to use this component

Never use the table component to layout content on a page. Instead, use the [grid system](/styles/layout/#using-the-grid-system).

## How it works

### Table captions

Use the `<caption>` element to describe a table in the same way you would use a heading. A caption helps users find, navigate and understand tables.

There are other styling options for table captions. You can use `govuk-table__caption--s`, `govuk-table__caption--m`, `govuk-table__caption--l` and `govuk-table__caption--xl` classes to make them larger or smaller from the default.

{{ example({ group: "components", item: "table", example: "caption-l", html: true, nunjucks: true, open: false, size: "m" }) }}

### Table headers

Use table headers to tell users what the rows and columns represent. Use the `scope` attribute to help users of assistive technology distinguish between row and column headers.

There are 2 ways to use the table component. You can use HTML or, if you are using [Nunjucks](https://mozilla.github.io/nunjucks/) or the [GOV.UK Prototype Kit](https://prototype-kit.service.gov.uk), you can use the Nunjucks macro.

{{ example({ group: "components", item: "table", example: "default", html: true, nunjucks: true, open: false, size: "m", titleSuffix: "second" }) }}

## Numbers in a table

When comparing columns of numbers, align the numbers to the right in table cells.

{{ example({ group: "components", item: "table", example: "numbers", html: true, nunjucks: true, open: false, size: "m" }) }}

## Custom column widths

You can use the [width override classes](/styles/layout/#width-override-classes) to set the width of table columns.

{{ example({ group: "components", item: "table", example: "column-widths", html: true, nunjucks: true, open: false, size: "m" }) }}

If the [width override classes](/styles/layout/#width-override-classes) do not meet your needs you can create your own width classes and apply them to the cells in the table head. These can be added using the `classes` option in the Nunjucks macro or adding the class directly to the individual cells within `govuk-table__head` as below.

To learn more about this, read guidance on [extending and modifying components in production](/get-started/extending-and-modifying-components/).

{{ example({ group: "components", item: "table", example: "column-widths-custom-classes", html: true, nunjucks: true, open: false, size: "m" }) }}

## Tables with lots of data

Work to limit how much data you show in a table. If you need to show lots of data, consider splitting it across multiple tables or pages.

Tables with lots of data can be difficult for users who:

- magnify their screen
- use devices with smaller screens
- want to print a copy of the table

If you cannot split your data, there are other ways to make large tables easier to use.

### Allow text to wrap more often

You can adjust line breaks to allow text wrapping more often to stop columns getting too wide.

To break up long words, use the `govuk-!-text-break-word` font override class along with the `<wbr>` HTML element.

Also consider using CSS properties such as [`overflow-wrap`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/overflow-wrap) or [`word-break`](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/word-break).

### Show smaller text on smaller screens

You can use the CSS class `govuk-table--small-text-until-tablet`. This class reduces the size of the text on small screens so large amounts of data has more empty space around it. This makes it easier to visually differentiate between each piece of data when read on small screens.

You should not use this class on tables unless your table has a lot of data, because a smaller amount of data is easier to read if the text is larger.

{{ example({ group: "components", item: "table", example: "lots-of-data", html: true, nunjucks: true, open: false, size: "m" }) }}

### Make wide tables scrollable

Sometimes, you might need to show data that makes a table too wide to fit on one screen.

You can place a wide table in a scrollable pane, allowing users to scroll horizontally to see more content.

Shadows appear at the edges of the table to show when there's more content to see.
