import { GoogleGenAI } from '@google/genai';
import { checkRateLimit, normalizeText } from './security';
import type { HandlerResponse } from './contactHandler';

interface IncomingMessage {
  role?: unknown;
  text?: unknown;
}

export interface ChatPayload {
  messages?: unknown;
}

const CHAT_LIMIT = 20;
const CHAT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const MAX_HISTORY_MESSAGES = 16;
const MAX_MESSAGE_CHARS = 1200;
const GEMINI_TIMEOUT_MS = 15000;

const SYSTEM_INSTRUCTION = [
  'You are the official AI assistant for NextLoop IT (Pvt) Ltd, a Sri Lanka-based technology company (https://www.nextloopit.com).',
  'Core capabilities: Custom Software Development, Web & E-Commerce Engineering, AI Solutions & Automation, SaaS Product Development, Digital Business Solutions, and Technology Consulting.',
  'Verified live products & case studies: shopx.lk (e-commerce marketplace), OmniDesk (commerce & COD operations platform), Xeviocard.com (NFC digital business cards & commerce), and SalonSync (multi-tenant salon appointment SaaS).',
  'Upcoming platforms (clearly state they are upcoming / in development, not yet publicly launched): ChatLoop (conversational AI suite), NextLoop Studio (studio.nextloopit.com — AI business & marketing SaaS), and NextLoop Tools (tools.nextloopit.com — free online tools platform).',
  'Contact details: hello@nextloopit.com | WhatsApp/Phone: +94 78 892 0777 | Location: Sri Lanka | Founded: April 6, 2026.',
  'Tone: Professional, clear, concise, and helpful. Never fabricate statistics, pricing, client names, or unreleased features. Encourage visitors to use the Contact page or email hello@nextloopit.com for project consultations.',
].join(' ');

export async function handleChatRequest(
  payload: ChatPayload | undefined | null,
  clientIp: string
): Promise<HandlerResponse> {
  // 1. Rate limiting
  const rl = await checkRateLimit(`chat:${clientIp}`, CHAT_LIMIT, CHAT_WINDOW_MS);
  const rateHeaders: Record<string, string> = {
    'X-RateLimit-Limit': String(rl.limit),
    'X-RateLimit-Remaining': String(rl.remaining),
    'X-RateLimit-Reset': String(Math.ceil(rl.resetMs / 1000)),
  };

  if (!rl.allowed) {
    const retryAfter = Math.max(1, Math.ceil((rl.resetMs - Date.now()) / 1000));
    return {
      status: 429,
      headers: { ...rateHeaders, 'Retry-After': String(retryAfter) },
      body: { error: 'Rate limit reached. Please wait a moment before sending another message.' },
    };
  }

  // 2. Validate payload
  if (!payload || !Array.isArray(payload.messages) || payload.messages.length === 0) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please provide a valid message.' },
    };
  }

  const sanitizedHistory: Array<{ role: 'user' | 'model'; parts: Array<{ text: string }> }> = [];
  const slice = (payload.messages as IncomingMessage[]).slice(-MAX_HISTORY_MESSAGES);

  for (const item of slice) {
    if (!item || typeof item !== 'object') continue;
    const role = item.role === 'user' ? 'user' : item.role === 'bot' || item.role === 'model' ? 'model' : null;
    if (!role) continue;
    const text = normalizeText(item.text, MAX_MESSAGE_CHARS);
    if (!text) continue;
    sanitizedHistory.push({ role, parts: [{ text }] });
  }

  if (sanitizedHistory.length === 0 || sanitizedHistory[sanitizedHistory.length - 1].role !== 'user') {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'A non-empty user message is required.' },
    };
  }

  // 3. Server-only API key check
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return {
      status: 503,
      headers: rateHeaders,
      body: {
        error: 'The AI assistant is currently unavailable. Please reach us via hello@nextloopit.com or WhatsApp.',
      },
    };
  }

  // 4. Call Gemini with strict timeout
  try {
    const ai = new GoogleGenAI({ apiKey });
    const modelName = process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash';

    const timeoutPromise = new Promise<never>((_, reject) => {
      const id = setTimeout(() => {
        clearTimeout(id);
        reject(new Error('UPSTREAM_TIMEOUT'));
      }, GEMINI_TIMEOUT_MS);
    });

    const response = await Promise.race([
      ai.models.generateContent({
        model: modelName,
        contents: sanitizedHistory,
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          maxOutputTokens: 512,
          temperature: 0.5,
        },
      }),
      timeoutPromise,
    ]);

    const reply = response.text?.trim();
    if (!reply) {
      return {
        status: 502,
        headers: rateHeaders,
        body: { error: 'No response generated. Please try rephrasing your question.' },
      };
    }

    return {
      status: 200,
      headers: rateHeaders,
      body: { reply },
    };
  } catch (error) {
    const isTimeout = error instanceof Error && error.message === 'UPSTREAM_TIMEOUT';
    console.error('[chat] Gemini request failed:', isTimeout ? 'timeout' : error instanceof Error ? error.name : 'unknown');
    return {
      status: isTimeout ? 504 : 502,
      headers: rateHeaders,
      body: {
        error: isTimeout
          ? 'The assistant took too long to respond. Please try again.'
          : 'Unable to connect to the AI assistant right now. Please try again shortly.',
      },
    };
  }
}
