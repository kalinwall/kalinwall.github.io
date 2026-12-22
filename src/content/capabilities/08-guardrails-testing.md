---
title: "Guardrails & testing"
order: 8
summary: "Approval gates, read-back, enforcement hooks, secret scanning and automated tests keep an AI system safe to run on live client accounts."
proves: ["Safety engineering", "Automated testing", "Operational reliability"]
metric: "747 test files"
flow: ["Proposed action", "Hook check", "Human approval", "Action", "Read back + log"]
---

## Problem

An AI system with write access to ad accounts and client inboxes is only useful if people trust it. One wrong budget or one email sent too early costs more than all the time it saves.

## How it's built

- **Approval gates:** platform changes and client email need an explicit yes, every time.
- **Read-back:** after every write, the system reads the result from the source to confirm it.
- **Backups before replace:** a draft is saved before it's edited, so a bad edit can be undone.
- **Enforcement hooks** run before a tool call and block known-bad actions, such as starting a credential re-authorization or querying ad data by the wrong date field.
- **Secret scanning** runs on every release.
- **Automated tests** cover the shared libraries, tools and release checks: 747 test files in the team build.

## Safeguards

This card is the safeguards. The point is that they're enforced in code, not left to instructions a model might skip.

## Results

The team runs the system on live client accounts every day. Failures are caught by a check instead of a client. Each one becomes a dated changelog entry and a rule, so it doesn't happen twice. Try the meeting recap demo to see an approval gate in action.
