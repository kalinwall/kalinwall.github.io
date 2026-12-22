---
title: "Agents"
order: 6
summary: "Specialist agents pull paid media, analytics and commerce data in parallel, monitor tracking and implement tag changes, each with narrow tools."
proves: ["Multi-agent design", "Parallel data pulls", "Scoped permissions"]
metric: "4 specialist agents · 3 tracking agents"
flow: ["Main session", "Paid media agent", "Analytics agent", "Commerce data agent", "Merged, checked answer"]
---

## Problem

A real account question touches several systems at once: ad platforms, analytics, the store and the brand's own rules. Pulling them one after another is slow, and it fills the main conversation with raw data that crowds out the thinking.

## How it's built

- **Data agents** for paid media, analytics and commerce data run in parallel. Each one knows its own platform's traps and returns a short, checked summary instead of a data dump.
- **A brand reviewer** checks drafts against the brand's rules before a person sees them.
- **Tracking agents** find gaps between what a site sends to analytics and what it should send, monitor tracking health, and prepare tag-manager changes.

Each agent gets only the tools its job needs. The main session stays focused on the decision.

## Safeguards

Agents report; they don't act. Tag changes stop at an unpublished draft for the site owner to publish. Each agent's instructions say which number to trust when two sources disagree.

## Results

Cross-platform questions that took a morning of tab-switching come back as one answer, with the source of each number named. New agents are added as a team's data sources grow.
