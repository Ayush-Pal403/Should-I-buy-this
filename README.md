# Should I Buy This?

A quick, honest pre-purchase check. You enter what you're buying, the price, your remaining budget for the month, and (optionally) a savings goal and a note about recent spending. An AI model (Gemini 2.5 Flash) returns a verdict — **Buy**, **Wait**, or **Skip** — with one-line reasoning and the specific condition that would flip the answer.

Built as a focused product case study: a single sharp feature with real scope cuts (see below), not a full app.

## Live demo
https://should-i-buy-this-one.vercel.app/

## Why "Wait" and not just Buy/Skip
A binary yes/no collapses two very different situations: "this is a bad idea" vs. "this is fine, just not this week." Splitting those out is the one real product decision in this project — see PRD section below.

## Stack
- Next.js 15 (App Router) + TypeScript
- Tailwind CSS
- Gemini 2.5 Flash (`gemini-2.5-flash`) via the Generative Language API, called server-side from a Next.js API route
- Deployed on Vercel

## Running locally

```bash
npm install
cp .env.local.example .env.local
# paste your Gemini API key into .env.local
npm run dev
```

Get a free Gemini API key at https://aistudio.google.com (no credit card required, 1,500 requests/day free tier).

## Scope (v1)

**In scope:**
- Single-session decision check, no accounts, nothing persisted
- One currency, manual budget entry (no bank linking)
- Three-state verdict (Buy / Wait / Skip) with reasoning and a "what would change this" condition

**Explicitly out of scope, and why:**
- No Plaid/bank account linking — real-time balance data would make the verdict more accurate, but integrating a financial data provider is a different project scope and timeline than a v1 feature demo
- No persistent history — kept the surface area small to ship a complete, polished single flow rather than a half-built multi-feature app
- No multi-currency — would add input complexity with no learning value for this case study

## Product write-up
See `PRD.md` for the one-page problem statement, target user, success metric, and the scope cuts above explained in more detail.
