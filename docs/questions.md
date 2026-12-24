# Questions

Generated from `src/questions/index.ts`; a test keeps them equal.

## Management

- `management-1` How much annual recurring revenue do we have? Needs: mrr (closing). Compare: previous-month.
- `management-2` How fast is recurring revenue growing? Needs: mrr (opening, closing). Compare: financial-years.
- `management-3` Are we getting closer to break-even? Needs: mrr (closing, services); costs (hosting, support, sales, marketing, research, administration). Compare: last-12-months.
- `management-4` Do we keep the revenue of existing customers? Needs: mrr (opening, expansion, contraction, churned). Compare: year-on-year.
- `management-5` How many customers do we have? Needs: customerCounts (closing). Compare: same-month-last-year.
- `management-6` How long will the cash last? Needs: cash (closing, moneyIn, moneyOut). Compare: previous-month.
- `management-7` Which regions drive growth? Needs: mrr (region, added, expansion, closing). Compare: year-on-year.
- `management-8` Which large customers need attention now? Needs: customers (name, mrr, renewalDate, health). Compare: latest-month.

## Finance

- `finance-1` What was revenue, split into subscriptions and services? Needs: mrr (closing, services). Compare: same-month-last-year.
- `finance-2` What is the gross margin? Needs: mrr (closing, services); costs (hosting, support). Compare: financial-years.
- `finance-3` Where does the money go? Needs: costs (hosting, support, sales, marketing, research, administration). Compare: year-on-year.
- `finance-4` How does payroll develop by department? Needs: headcount (department, headcount, costPerHead). Compare: last-12-months.
- `finance-5` How much cash came in and went out? Needs: cash (moneyIn, moneyOut). Compare: previous-month.
- `finance-6` How much are customers still to pay us? Needs: cash (receivablesClosing). Compare: same-month-last-year.
- `finance-7` Do we collect what we bill? Needs: cash (billed, collected). Compare: last-12-months.
- `finance-8` What does it cost to win a customer? Needs: costs (sales, marketing); customerCounts (added). Compare: financial-years.

## Sales

- `sales-1` How much new recurring revenue did we win? Needs: mrr (added). Compare: previous-month.
- `sales-2` What is in the pipeline, by stage? Needs: deals (stage, mrr). Compare: latest-month.
- `sales-3` What is our win rate? Needs: deals (stage, closed). Compare: financial-years.
- `sales-4` How long does a sale take on each plan? Needs: deals (plan, created, closed). Compare: year-on-year.
- `sales-5` Who is closing the most? Needs: deals (owner, stage, mrr, closed). Compare: last-12-months.
- `sales-6` Which sources bring won deals? Needs: deals (source, stage, mrr, closed). Compare: year-on-year.
- `sales-7` How large is a typical new deal? Needs: deals (plan, mrr, stage, closed). Compare: same-month-last-year.
- `sales-8` How much do existing customers expand or shrink? Needs: mrr (plan, expansion, contraction). Compare: last-12-months.

## Support

- `support-1` How many tickets were opened and resolved? Needs: support (opened, resolved). Compare: previous-month.
- `support-2` Is the backlog growing? Needs: support (backlog). Compare: last-12-months.
- `support-3` How quickly do we first reply, by priority? Needs: support (priority, firstReplyHours). Compare: same-month-last-year.
- `support-4` How long does it take to resolve a ticket? Needs: support (priority, resolutionHours). Compare: year-on-year.
- `support-5` How satisfied are customers? Needs: support (satisfaction). Compare: financial-years.
- `support-6` Which topics cause the most tickets? Needs: support (topic, opened). Compare: last-12-months.
- `support-7` Was the service up? Needs: product (uptime, incidents). Compare: financial-years.
- `support-8` Which customers are at risk? Needs: customers (name, health). Compare: latest-month.
- `support-9` Why did more customers leave in spring 2025? Needs: customerCounts (opening, lost); lostCustomers (name, mrr); product (uptime, incidents); support (opened, satisfaction). Compare: financial-years.

## Marketing

- `marketing-1` How much did we spend on campaigns? Needs: campaigns (spend). Compare: previous-month.
- `marketing-2` How many leads did we get? Needs: campaigns (leads). Compare: same-month-last-year.
- `marketing-3` How many leads qualify? Needs: campaigns (leads, qualifiedLeads). Compare: last-12-months.
- `marketing-4` Which channels win customers? Needs: campaigns (channel, wonCustomers). Compare: year-on-year.
- `marketing-5` What does a qualified lead cost by channel? Needs: campaigns (channel, spend, qualifiedLeads). Compare: last-12-months.
- `marketing-6` Which campaigns performed best? Needs: campaigns (campaign, wonCustomers). Compare: latest-month.
- `marketing-7` What share of new customers comes from campaigns? Needs: campaigns (wonCustomers); customerCounts (added). Compare: financial-years.
- `marketing-8` How is marketing cost split between campaigns and people? Needs: campaigns (spend); costs (marketing); headcount (department, headcount, costPerHead). Compare: year-on-year.
