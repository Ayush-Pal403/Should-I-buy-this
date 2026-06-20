# PRD: Should I Buy This?

**One-line summary:** A pre-purchase decision check that tells you Buy, Wait, or Skip — with a reason and the specific thing that would change the answer.

## Problem

People don't usually overspend through one catastrophic purchase. They overspend through a string of individually-reasonable-feeling $30–150 decisions made in the moment, with no visibility into how each one stacks against the rest of the month. Budgeting apps show you the damage *after* the fact. Almost nothing intervenes *at the moment of the decision*, when it's actually useful.

## Target user

Someone in their 20s, income variable or modest, who already has a vague budget or savings goal in their head but doesn't track every transaction in an app. They don't want a finance app — they want a fast gut-check before they tap "buy."

## Why this, not a fuller budgeting feature

I considered building bank-account integration (real-time balance via Plaid) for v1. I cut it for three reasons:
1. **Speed to a complete, testable artifact** — a manual-input flow ships as a finished, demoable thing in the project timeline I had; a Plaid integration would have left me with a half-built multi-screen app instead.
2. **The interesting product problem isn't data plumbing, it's the decision logic** — what should the verdict actually weigh, and how do you state it so it's useful instead of vague. Manual input lets a user test that core loop immediately.
3. **Trust** — asking a first-time user to link a bank account before they've seen any value from the product is a real adoption barrier. A no-signup, no-linking v1 lets someone try the actual idea in under 30 seconds.

This is a deliberate v1/v2 split, not a missing feature.

## The one real product decision: three states, not two

A binary Buy/Don't-buy forces the same answer onto two different problems:
- "This purchase is a bad idea regardless of timing" → **Skip**
- "This purchase is fine, just not this specific week" → **Wait**

Collapsing those into one "no" either nags people out of purchases they should eventually make, or gives a false green light during a temporarily tight month. Splitting them is what makes the verdict feel earned rather than generic — and it's the detail I'd point to first if asked "what's the one decision you made here."

## Inputs (v1)

- Item + price
- Discretionary budget remaining this month
- Optional: a named savings goal + % funded
- Optional: free-text note on recent spending ("already overspent eating out")

## Output

- Verdict: Buy / Wait / Skip
- One-line reasoning, referencing the actual numbers given
- "What would change this" — a concrete condition (price threshold, timing), not a vague hedge

## Success metric (how I'd evaluate this if it had real usage)

**Primary:** % of sessions where the user's own follow-up comment ("yeah that's right" type feedback in a usability round) agreed with the verdict — i.e., does the reasoning feel correct, not just plausible.

**Secondary, if this had a v2 with accounts:** repeat usage rate — do people come back before a purchase a second time, which would indicate the tool earned a place in their actual decision habit rather than being a novelty.

I did **not** pick "number of verdicts generated" as the success metric — that measures usage, not whether the tool is actually good at its one job.

## v1 scope cuts, summarized

| Cut | Reason |
|---|---|
| No bank linking | Manual input ships faster, builds trust before asking for sensitive access |
| No accounts / persistence | Keeps v1 to one complete flow instead of a half-built app |
| One currency | No learning value added for this stage |

## What I'd build next (v2)

1. A lightweight history (last 5 decisions, session-only, no account) — lets a user see their own pattern, which is more behavior-changing than any single verdict.
2. Plaid integration for real budget numbers instead of manual entry, once the core decision logic is validated.
3. A "you said Wait — remind me in 3 days" follow-up, to close the loop on whether Wait verdicts actually get revisited.
