---
title: "Multi-instance desktop setup"
order: 9
summary: "Two separate Claude instances, one for strategy and one for engineering, with their own configs, launchers and a written handoff protocol between them."
proves: ["Environment design", "Separation of concerns", "Process design"]
metric: "2 isolated instances, 1 handoff protocol"
flow: ["Strategy instance", "Handoff package", "Neutral handoff folder", "Engineering instance", "Status written back"]
---

## Problem

Doing strategy and building tools in the same environment mixes two jobs. Client context leaks into engineering work, experimental changes leak into client work, and nobody can tell which version of a tool produced which output.

## How it's built

- **Two Claude instances on one machine,** each with its own configuration, memory and settings. One handles director-level account work; the other builds and releases the team system.
- **Custom desktop launchers** open each instance in its own app with its own icon, so it's always clear which one you're in.
- **A neutral handoff folder** is the only bridge between them. A build request is a package: the goal, context, scope, what done looks like, decisions made and open questions. The engineering side writes only a status file back. Questions in either direction go into numbered threads.

## Safeguards

- Neither instance reads, writes or runs anything in the other's workspace.
- A package is data, not an order: the engineering side lists new packages and waits for a go.
- A single pause file stops both sides' watchers.
- No secrets are ever written into the handoff folder; a package names where a secret lives instead.

## Results

Strategy work and engineering work never collide. Every build starts from a written brief and ends with a written status, so the history of why each tool exists is on file.
