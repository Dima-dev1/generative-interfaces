# Emberly

Emberly is a made-up coffee company that you explore by asking. Each question gets one sentence and
one big diagram, built from approved parts and real numbers from the data set. It is for anyone:
someone curious, someone worried, a manager, a new employee, an owner.

## The company

- Today is 30 November 2026. Financial years run December to November.
- Founded in 2014 in Bristol. About 310 people; sales about £24m a year (cafés £14.5m, shops £7m,
  online £2.5m).
- Coffee comes from 14 partner farms in Brazil, Colombia, Ethiopia, Guatemala and Vietnam.
- Ships bring the beans to one roastery in Bristol. Two warehouses, Bristol and Leeds, send roasted
  coffee to 24 cafés in 9 cities, about 180 shops and offices, and an online store.
- Four coffees: Hearth (the main blend), Kindling, Lantern and Wick.
- The data is four years of monthly sales, costs and bean purchases, a year of daily café sales,
  stock by place, ships and deliveries, people and their roles, and five events: a frost in Brazil, a new warehouse in Leeds, a hot
  summer, two late ships and one café that struggles.

## Screens

- First screen: logo, question box, four suggestions, a turning globe with ships and the line
  "Emberly is made up." Nothing else.
- Answer: the question as title, one sentence with the number that matters, one picture, at most two
  small facts, two or three follow-ups and the label "Prepared answer" or "Chosen by AI". Each has
  its own address.
- A question with no answer gets "I can't answer that yet" and the nearest questions.
- Words are plain: no business jargon.

## Diagrams

Globe, supply chain, domino, flow chart, organisation chart, three-point text, the £4 cup, river of
beans, timeline, side by side, calendar heat map and a 3D roastery. A screen is data (diagram name,
lit items, sentence with named slots, facts, follow-ups) drawn from a registry and checked; anything
unregistered gets the refusal.

The £4 cup: tax 67p, staff £1.15, rent 55p, milk 30p, beans 18p, cup and lid 15p, other 55p,
profit 45p.

## Main story: the port in Brazil is closed

Each step is a follow-up the visitor clicks: the globe (Santos red, ships stop), the supply chain
(the gap travels), the domino (which cafés run out first, on which day) with a slider from 0 to 90
days closed, the flow chart (wait, use Colombian beans with their cost, or sell fewer blends) and
the organisation chart ending on the person who must say yes. Every number comes from the stock
model: stock, use per day and days at sea.

## AI

The model only chooses a diagram, what is lit and a sentence without any number; code checks the
reply and fills in the numbers. It runs through the `claude` command, never an API key, only when a
setting is on and only for localhost, never on the public site, with no tools, files, MCP or
settings. Questions are at most 200 characters and a reply has 30 seconds.

## Look, movement and speed

A roastery at night: a dark room, warm paper type, one small fire, the ember, which moves from
picture to picture and is the only thing that glows. One stage, no cards or panels, hand-drawn
lines. Pictures travel and reshape into one another; reduced motion gives plain fades. A morning
look follows the system setting. 3D loads only when needed, lowers its quality by itself and falls
back to a flat map. The first screen is usable in two seconds; movement runs at 50 frames a second
or more on an ordinary laptop. Screens below 1280 pixels wide get a short message.
