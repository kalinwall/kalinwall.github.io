---
title: "Custom integrations"
order: 3
summary: "Where the stock connector falls short, I build my own client and the control layer around it."
proves: ["API integration", "Connector design", "Data routing"]
metric: "15+ tools wired"
flow: ["Stock connector", "Gap found", "Own API client", "Control layer", "Same rules everywhere"]
---

## Problem

Off-the-shelf connectors are built for the average user. A team running many client accounts hits their limits fast: drafts that lose formatting, tools that pick the wrong account, queries that waste calls and return the wrong number.

## How it's built

I work in three layers.

- **My own API clients where the stock connector fell short.** Task management runs on my own REST client instead of the built-in connector. Email runs through my own module, which pulls the live signature, blocks malformed message bodies, replies to the right message in a thread, and reads back every draft. Ad-platform writes go through my own tool on a dedicated system account.
- **Control layers on the connectors I kept.** Per-client routing rules decide which account and which route every action takes for email marketing, SMS and ad platforms. An analytics query planner gets the most data out of each call and decides which of the returned numbers to trust.
- **Connectors built from scratch** where nothing existed (see Custom MCP servers).

For one agency ecom team today, more than fifteen tools are wired in: project management, chat, email, calendar, analytics, tag management, ad platforms, ecommerce, email marketing, design and call recordings. Any tool with an API can join the same way, so the list follows each team's stack.

## Safeguards

Each integration has one module that owns its rules, so a fix lands once. Sending email or posting to a client requires an explicit confirmation. Each module keeps a dated changelog of what broke and the rule that now prevents it.

## Results

Tools behave the same way for every account and every person. Mistakes found once, like a reply threaded under the wrong message, get fixed in the module and stay fixed.
