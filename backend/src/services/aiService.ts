import { env } from "../config/env";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

/**
 * Modular AI service. If AI_API_KEY is configured, requests are proxied to
 * the Anthropic Messages API server-side (the key never reaches the
 * client). If it is not configured, a rule-based fallback engine answers
 * common QR/design questions so the AI Assistant page remains fully
 * demonstrable without any external dependency, and never pretends to be
 * connected when it isn't.
 */
export const aiService = {
  isLive() {
    return Boolean(env.AI_API_KEY);
  },

  async chat(messages: ChatMessage[]): Promise<{ reply: string; live: boolean }> {
    if (env.AI_API_KEY) {
      try {
        const reply = await callAnthropic(messages);
        return { reply, live: true };
      } catch (err) {
        // Never crash the app because the external AI call failed — fall
        // back to the rule-based engine and surface a clean message.
        // eslint-disable-next-line no-console
        console.error("AI service call failed, falling back:", err);
        return { reply: fallbackReply(messages), live: false };
      }
    }
    return { reply: fallbackReply(messages), live: false };
  },
};

async function callAnthropic(messages: ChatMessage[]): Promise<string> {
  const systemPrompt =
    "You are the QRForge AI Assistant, an expert on QR code strategy, design, and best practices for businesses, restaurants, events, and marketing campaigns. Give concise, practical, specific advice. Never recommend a QR design that would compromise scannability (e.g. low contrast, oversized logos without high error correction).";

  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": env.AI_API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: env.AI_MODEL,
      max_tokens: 800,
      system: systemPrompt,
      messages: messages.map((m) => ({ role: m.role, content: m.content })),
    }),
  });

  if (!response.ok) {
    throw new Error(`Anthropic API returned ${response.status}`);
  }

  const data = (await response.json()) as { content?: Array<{ type?: string; text?: string }> };
  const textBlock = (data.content || []).find((b: any) => b.type === "text");
  return textBlock?.text || "I couldn't generate a response just now — please try again.";
}

/**
 * Rule-based fallback: pattern-matches common QR questions so the assistant
 * remains genuinely useful (not a canned "AI unavailable" message) when no
 * external API key is configured.
 */
function fallbackReply(messages: ChatMessage[]): string {
  const last = messages[messages.length - 1]?.content?.toLowerCase() || "";

  const rules: [RegExp, string][] = [
    [
      /restaurant|menu|table/,
      "For restaurants, a **Menu QR** (Dynamic) works best — print it once per table and update the destination anytime your menu changes. Use error correction level **M or Q**, a high-contrast color scheme, and add your logo with error correction **H** if the logo covers more than ~15% of the code. A short CTA like \"Scan for Menu\" under the code improves scan rates significantly.",
    ],
    [
      /which (qr )?type|what type|should i use/,
      "It depends on your goal:\n• **URL** — general websites, portfolios, social profiles\n• **Dynamic URL** — anything you'll need to update later (menus, campaigns, event pages)\n• **vCard** — sharing contact details at networking events\n• **WiFi** — guest network access\n• **Event** — adds directly to the scanner's calendar\n\nIf you're not sure you'll need to change the destination later, start with Dynamic — you can always treat it like Static and never touch it again.",
    ],
    [
      /not scanning|won'?t scan|can'?t scan|readability|scan issue/,
      "Common causes of scan failures:\n1. **Low contrast** between foreground/background colors\n2. **Quiet zone too small** — keep at least a 4-module white margin around the code\n3. **Logo too large** — keep it under ~20% of the QR area, and use error correction H\n4. **Over-styled dot/eye shapes** on a low error-correction level\n\nRun the Readability Check on the Create QR page before downloading — it flags exactly which of these apply to your current design.",
    ],
    [
      /cta|call to action|caption/,
      "Strong CTAs are short, action-oriented, and tell the scanner exactly what they'll get: \"Scan to View Menu\", \"Scan for 10% Off\", \"Scan to RSVP\", \"Scan to Connect\". Keep it under 5-6 words so it stays legible in the frame label.",
    ],
    [
      /campaign|strategy|marketing/,
      "A simple QR campaign structure that works well:\n1. Create one **Campaign** to group related codes\n2. Use **Dynamic QR** codes so you can adjust destinations without reprinting\n3. Track scans daily for the first 2 weeks to catch placement issues early\n4. A/B test two designs (different CTA or placement) using two QR codes pointing to the same destination\n5. Review the Analytics dashboard weekly for device/location trends to guide where you invest in more print placements.",
    ],
    [
      /brand|professional|corporate|minimal/,
      "For a professional/corporate look: use your brand's primary color as the foreground (checked for contrast ≥ 4.5:1 against the background), square or rounded-square dot style, square or rounded eyes (avoid circles for corporate contexts), a subtle logo at ~15%, and error correction Q or H. Save these as a **Brand Kit** so every new QR code inherits them automatically.",
    ],
  ];

  for (const [pattern, reply] of rules) {
    if (pattern.test(last)) return reply;
  }

  return "I can help with QR type selection, design recommendations, readability troubleshooting, campaign strategy, and branding. Could you tell me a bit more about what you're trying to accomplish? (Note: this is running in demo mode without a live AI connection — configure AI_API_KEY in the backend .env for full conversational AI.)";
}
