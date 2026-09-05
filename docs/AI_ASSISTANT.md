# AI Assistant Integration

The AI Assistant (`/app/ai-assistant`) is powered by `backend/src/services/aiService.ts`, a modular service with two modes:

## Demo mode (default — no API key required)

Without `AI_API_KEY` set, the assistant uses a rule-based pattern-matching engine (`fallbackReply()` in `aiService.ts`) that gives genuinely useful, specific answers to common QR questions (type selection, readability troubleshooting, CTA suggestions, campaign strategy, branding). The UI shows a **"Demo Mode"** badge so this is never presented as a live AI connection.

## Live mode

Set `AI_API_KEY` (and optionally `AI_MODEL`, default `claude-sonnet-4-6`) in `backend/.env`. The service will call the Anthropic Messages API server-side — **the key never reaches the browser**. If the live call fails for any reason (network, rate limit, invalid key), the service automatically falls back to the demo-mode engine rather than crashing, and logs the error server-side.

## Swapping providers

To use a different provider (OpenAI, etc.), only `callAnthropic()` in `aiService.ts` needs to change — the rest of the app (routes, frontend chat UI) is provider-agnostic and just consumes `{ reply, live }`.
