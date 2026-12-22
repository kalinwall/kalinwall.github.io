---
title: "Claude org setup & governance"
order: 1
summary: "An org-level Claude build for an agency team: managed settings, a private plugin directory and a release pipeline with canary machines."
proves: ["Org administration", "Release engineering", "Change management"]
metric: "7 role plugins · 1,420 commits since Aug 2026"
flow: ["Change on main", "Automated checks", "Canary machines", "Release PR", "Stable plugins reach the whole team"]
---

## Problem

Everyone on the team was using Claude their own way. Each person had different instructions, different tools and different results, and nobody could tell which setup produced the good work. When someone found a better way to do something, it stayed on their laptop.

## How it's built

I set the team up as an organization, not a group of individuals.

- **Seven role plugins** (account management, paid social, PPC, email, creative strategy, sales and marketing, plus a global core) bundle the workflows, rules and agents each role needs.
- **A private plugin directory** delivers released plugins to every member. Nobody installs anything by hand.
- **Managed settings** set the same baseline for everyone: permissions, defaults and the guardrails that can't be switched off.
- **A release pipeline** moves every change from main to staging to stable through a release pull request. A build step composes each plugin from shared rules, agents and libraries, so a fix to a shared piece reaches every plugin that uses it.
- **Canary machines** run a release before the team does.

## Safeguards

Every release runs checks for generated files, the plugin catalog, the org settings and leaked secrets. A change that fails any of them doesn't ship. Lessons from things that broke are written down as rules for every later change.

## Results

The team works inside one shared system. An improvement merges once and reaches everyone the same day, with no setup on their side. The build has 1,420 commits since August 2026, and releases ship the day they merge.
