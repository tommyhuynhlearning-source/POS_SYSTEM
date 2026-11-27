---
name: pos-agile
description: >-
  Lightweight Agile workflow for delivering and improving this restaurant POS,
  dashboard, APIs, and reservation app. Use for feature requests, bug fixes,
  technical changes, and backlog refinement in this repository.
---

# Agile delivery for Counterpoint POS

Use Agile as an empirical way to deliver customer value in small increments, inspect the result, and adapt from feedback. Agile is not synonymous with Scrum: do not impose roles, sprint lengths, meetings, estimates, boards, or issue creation unless the user asks for them. Default to a lightweight continuous flow suitable for this repository.

## Working loop

1. **Understand the outcome.** Read `.github/copilot-instructions.md` and the relevant project docs and code. State the user or business outcome in plain terms. Identify observable acceptance conditions and the smallest valuable end-to-end slice.
2. **Refine only as needed.** Check dependencies, data effects, service ownership, failure cases, and how the change will be verified. Ask before deciding an unresolved product rule that materially affects money, payments, reservations, access control, data retention, or deployment. Otherwise make a reversible assumption and state it.
3. **Deliver a small increment.** Implement the narrowest complete change that meets the acceptance conditions. Keep UI, API, and persistence changes consistent across their boundaries; do not add speculative framework, infrastructure, or process work.
4. **Inspect the increment.** Run the focused test(s) and build relevant to the change. For UI work, check the actual affected workflow at desktop, tablet, and phone widths when browser tools are available. Confirm that totals, state transitions, permissions, and empty/error states remain honest where relevant.
5. **Adapt and communicate.** Summarize what changed, the checks and workflows actually exercised, any assumptions or remaining risk, and the next decision only if one is needed. Use feedback to adjust the next increment; do not describe unimplemented work as complete.

## Ready and done

A request is ready when its intended outcome is clear enough to change safely. Keep acceptance conditions short and testable; do not require a formal user story or backlog ticket for a straightforward request.

An increment is done when:

- it meets the agreed outcome without widening scope;
- relevant checks pass, or any unavailable/failed check is reported plainly;
- tenant isolation, payment/reservation correctness, data safety, accessibility, and responsive behavior are preserved where applicable;
- directly affected documentation is updated.

When a decision is blocked by missing product input, finish independent work where possible and clearly identify the blocked part rather than guessing.

## Project-specific constraints

- Treat the current on-prem Docker Compose delivery model as the active target; cloud migration is future work unless explicitly requested.
- Keep Catalog and Orders data ownership separate and use their existing REST boundary.
- Never infer reservation authorization from a slug, mark a cash order paid before confirmation, or treat a payment redirect as settlement.
- Keep product facts and sample data truthful. Do not assume offline operation, ingredient inventory, draft persistence, card/Gift payment, or unconfirmed accounting rules.

## Research basis

- [Manifesto for Agile Software Development](https://agilemanifesto.org/) and its [principles](https://agilemanifesto.org/principles.html): emphasize collaboration, working increments, adapting to change, frequent delivery, and reflection.
- [The Scrum Guide (2020)](https://scrumguides.org/scrum-guide.html): Scrum is one defined framework, not a requirement for every Agile team. Use its distinction to avoid presenting Scrum ceremonies as mandatory Agile practice.
