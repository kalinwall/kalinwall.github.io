---
title: "Google Cloud desktop-client integration"
order: 4
summary: "My own Google Cloud project and OAuth desktop clients connect Ads, Gmail, Calendar, Docs, Sheets and Analytics with least-privilege credential lanes."
proves: ["OAuth and identity", "Google Cloud", "Least-privilege design"]
metric: "Per-person credentials, signed in on each person's own machine"
flow: ["Google Cloud project", "Desktop OAuth clients", "Credential lanes by job", "Per-person sign-in", "Guarded refresh"]
---

## Problem

Google's own connectors are convenient but broad. They don't separate who can write from who can read, they attribute every change to whoever set them up, and a single bad re-authorization can quietly break every tool that depends on it.

## How it's built

- **My own Google Cloud project** with desktop OAuth clients and Google Ads API developer access, including planning the move to a higher access tier.
- **Credential lanes split by job.** One lane covers email, documents, spreadsheets, drive, slides and Google Ads. A separate analytics lane covers Analytics, Search Console, Tag Manager and Merchant Center, and it can never write to Ads. Each lane has a fixed set of permissions.
- **Per-person credentials for the team.** Each strategist gets their own desktop client and signs in on their own machine. Their token never leaves it, and every change and email is attributed to the person who made it. Guard tests cover the bundle they receive.

## Safeguards

These come from real failures:

- A hook stops Claude from starting a browser re-authorization. Only a person can do that.
- A token error stops the task instead of retrying.
- Tag Manager edits stop at an unpublished change, so the site owner publishes.
- Google's 2026 change requiring a passkey for new Ads tokens is already handled.

## Results

Google access works the same way every day, for every person, with the smallest permissions each job needs. When something does break, the failure is loud and the fix takes minutes.
