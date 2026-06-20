import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

type Verdict = "BUY" | "WAIT" | "SKIP";

interface DecideRequest {
  itemName: string;
  price: number;
  monthlyBudgetLeft: number;
  goalName?: string;
  goalProgress?: number; // 0-100
  spendingNote?: string;
}

interface DecideResponse {
  verdict: Verdict;
  reasoning: string;
  changeMyMind: string;
}

const SYSTEM_PROMPT = `You are a calm, blunt personal-finance assistant inside an app called "Should I Buy This?".

A user is considering a purchase. You will be given: the item and price, how much discretionary budget they have left this month, an optional savings goal and its progress, and an optional free-text note about recent spending.

Return ONLY a JSON object, no markdown fences, no preamble, with exactly these keys:
{
  "verdict": "BUY" | "WAIT" | "SKIP",
  "reasoning": "one or two short sentences, plain language, specific numbers where useful",
  "changeMyMind": "one short sentence describing a concrete condition that would flip the verdict (e.g. a price threshold, or timing)"
}

Rules for choosing the verdict:
- BUY: the price is a small fraction of remaining budget, doesn't meaningfully delay the stated goal, and there's no red flag in the spending note.
- WAIT: the purchase is reasonable in principle but timing is bad right now (e.g. budget is tight this specific month, a bill or paycheck is pending, or the goal progress is low and this would set it back noticeably). WAIT means "not yet," not "never."
- SKIP: the price is large relative to remaining budget, would significantly delay the goal, or the spending note signals overspending this month.

Be specific and concrete. Reference the actual numbers given. Do not hedge with "it depends" language in reasoning - give a real verdict and defend it in one breath. Do not be preachy or moralizing. Talk like a sharp friend, not a financial advisor with a disclaimer.`;

function buildUserPrompt(input: DecideRequest): string {
  const lines = [
    `Item: ${input.itemName}`,
    `Price: $${input.price.toFixed(2)}`,
    `Discretionary budget left this month: $${input.monthlyBudgetLeft.toFixed(2)}`,
  ];
  if (input.goalName && input.goalProgress !== undefined) {
    lines.push(`Savings goal: "${input.goalName}" (${input.goalProgress}% funded)`);
  }
  if (input.spendingNote && input.spendingNote.trim().length > 0) {
    lines.push(`User's note on recent spending: "${input.spendingNote.trim()}"`);
  }
  return lines.join("\n");
}

function safeParseVerdict(raw: string): DecideResponse | null {
  // Strip accidental markdown fences just in case the model adds them.
  const cleaned = raw
    .trim()
    .replace(/^```(json)?/i, "")
    .replace(/```$/i, "")
    .trim();

  try {
    const parsed = JSON.parse(cleaned);
    if (
      parsed &&
      typeof parsed.verdict === "string" &&
      ["BUY", "WAIT", "SKIP"].includes(parsed.verdict) &&
      typeof parsed.reasoning === "string" &&
      typeof parsed.changeMyMind === "string"
    ) {
      return parsed as DecideResponse;
    }
    return null;
  } catch {
    return null;
  }
}

export async function POST(req: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is missing GEMINI_API_KEY. Add it in your deployment's environment variables." },
      { status: 500 }
    );
  }

  let body: DecideRequest;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (!body.itemName || typeof body.price !== "number" || typeof body.monthlyBudgetLeft !== "number") {
    return NextResponse.json(
      { error: "itemName, price, and monthlyBudgetLeft are required." },
      { status: 400 }
    );
  }

  const userPrompt = buildUserPrompt(body);

  try {
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey,
        },
        body: JSON.stringify({
          contents: [
            {
              role: "user",
              parts: [{ text: userPrompt }],
            },
          ],
          systemInstruction: {
            parts: [{ text: SYSTEM_PROMPT }],
          },
          generationConfig: {
            temperature: 0.4,
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!response.ok) {
      const errText = await response.text();
      console.error("Gemini API error:", response.status, errText);
      return NextResponse.json(
        { error: `Gemini API error (${response.status}). Check your API key and quota.` },
        { status: 502 }
      );
    }

    const data = await response.json();
    const rawText: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      return NextResponse.json({ error: "Empty response from model." }, { status: 502 });
    }

    const parsed = safeParseVerdict(rawText);
    if (!parsed) {
      return NextResponse.json(
        { error: "Could not parse a verdict from the model's response." },
        { status: 502 }
      );
    }

    return NextResponse.json(parsed);
  } catch (err) {
    console.error("Unexpected error calling Gemini:", err);
    return NextResponse.json({ error: "Unexpected server error." }, { status: 500 });
  }
}
