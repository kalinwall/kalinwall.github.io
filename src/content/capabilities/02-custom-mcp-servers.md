---
title: "Custom MCP servers"
order: 2
summary: "Google Ads, Meta and Shopify servers written from scratch, so Claude reads live platform data and makes changes only through a plan-then-apply step."
proves: ["MCP server development", "Platform APIs", "Safe write design"]
metric: "3 servers built from scratch"
flow: ["Question in plain English", "MCP server", "Live platform API", "Plan (preview)", "Human approval", "Apply + read back"]
---

## Problem

The stock connectors covered the basics, but not the questions an account team asks every day. They couldn't run custom queries, couldn't make safe changes, and couldn't be set up per client without someone pasting credentials around.

## How it's built

I wrote three MCP servers that give Claude direct, structured access to the platforms that own the numbers.

- **Google Ads:** custom reporting queries, keywords and negatives, budgets, bid targets, listing groups, seasonality adjustments, sitelinks and campaign assets.
- **Meta:** the gaps the official tools leave, such as custom conversions.
- **Shopify:** sales, product economics, customer cohorts, returns, inventory, discounts and custom store reports, with a script that onboards a new store from a single config file.

Every change goes through two steps. The **plan** step returns exactly what would change. The **apply** step runs only after a person approves that plan.

## Safeguards

- Writes are never one step. Nothing changes on a platform without a reviewed plan.
- Credentials are scoped to the role, and read-only wherever reading is enough.
- Every write is read back from the platform to confirm it landed as planned.

## Results

The team asks questions in plain English and gets live numbers from the source, including late conversions the platform restates after the fact. There's no warehouse to keep in sync. Routine changes that took several screens in a platform UI now take one reviewed plan.

Three platforms are covered today because that's what one team needed. Any platform with an API can get its own server the same way.
