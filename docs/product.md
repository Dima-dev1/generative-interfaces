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

## Next task

The Management dashboard. Not built yet.

- App shell and department switcher. The other four departments show "Coming soon" and are not
  clickable.
- A not-found page.
- Drawn through the renderer: ARR, revenue, net revenue retention, operating result, cash and
  runway, customers, each against last month and the same month last year.
- A 48-month chart with the events marked; year against year; revenue by plan and region; a "needs
  attention" list derived from the data.
- Charts are drawn with our own SVG, without a chart library.
- Desktop from 1280 to 1920 px (check 1280, 1440 and 1920, light and dark); a tidy message below
  1024 px.
- One accent colour, calm design, keyboard focus, contrast, reduced motion; the theme follows the
  device.
