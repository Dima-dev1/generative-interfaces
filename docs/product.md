# Norvane

## Company

Infrastructure monitoring sold by subscription.

- Plans: Team, Business, Enterprise.
- Regions: UK & Ireland, DACH, Nordics, North America.
- Headcount: about 150 to 340.
- Reporting currency: GBP.
- All customer, person and campaign names are invented.

The data covers December 2022 to November 2026. Financial years run December to November, so it
holds four full years, FY2023 to FY2026.

## Story

Growth slows as the company grows, and losses shrink towards break-even. Quarter ends are strong;
August and December are quiet.

## Events

| Event               | When           | Visible as                                                                             |
| ------------------- | -------------- | -------------------------------------------------------------------------------------- |
| Nordics opens       | April 2024     | No Nordics revenue, customers or deals before; growth after                            |
| Price change        | September 2024 | Higher value of new deals; more Team downgrades and lost customers for three months    |
| Serious outage      | March 2025     | Uptime below 99.6%, more tickets, lower satisfaction; more customers lost April - June |
| Hiring slowdown     | From July 2025 | Monthly net hires less than half of the twelve months before                           |
| Large customer lost | February 2026  | One Enterprise DACH customer; a jump in revenue lost and a dip in retention            |

## Management dashboard

The home page, drawn through the renderer: the headline figures, ARR over 48 months with the events
marked, revenue year against year and by plan and region, and what needs attention. The other four
departments show "Coming soon" and are not clickable.

## Asking a question

A question box is at the top of the dashboard and of every answer. Ten questions are prepared, each
with its own screen of 3 to 5 blocks, one sentence computed from the data and follow-up questions.

- Typed text is matched in the browser. A poor match, an unprepared question, or a period, region or
  plan the answer does not cover gets "I can't answer that yet" with the nearest questions.
- Each answer, and each narrowed view of it, has its own address.
- Blocks that stay on the next screen travel to their new place (View Transitions); with reduced
  motion, or without browser support, the screen changes at once.
- Chart values show on hover and keyboard focus. Where a chart can be picked, one click narrows the
  other blocks.
- The layouts are written by hand. The page says so: choosing them with AI comes next.

## Design rules

- Charts are drawn with our own SVG and CSS, without a chart library.
- Desktop from 1280 to 1920 px, light and dark; a tidy message below 1024 px.
- One accent colour, calm design, keyboard focus, contrast, reduced motion; the theme follows the
  device.

## Next task

Choosing the layout with AI. Not built yet.
