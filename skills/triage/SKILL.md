---
name: triage
type: workflow
execution: stateless
description: >
  Registered at .claude/commands/triage.md — that is the authoritative copy.
  This file is kept for discoverability only.
---

Authoritative skill location: `.claude/commands/triage.md`

Use `/triage` from the mc_hub repository root. Read `.claude/commands/triage.md` before acting. If that file or its CLI is unavailable, report the blocker and return a draft classification. After an authorized write, confirm the ticket ID in the CLI output and match its status against `feedback/feedback.jsonl` before reporting success.
