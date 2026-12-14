import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { getDb, isDatabaseConfigured } from '../db/index.js';
import { contactInquiries } from '../db/schema.js';
import {
  checkRateLimit,
  escapeHtml,
  isValidEmail,
  normalizeText,
  sanitizeHeader,
} from './security.js';

export interface ContactPayload {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  service?: unknown;
  message?: unknown;
  /** Honeypot field — legitimate users never fill this. */
  website?: unknown;
  /** Client render timestamp (ms) for basic bot-speed filtering. */
  formStartedAt?: unknown;
}

export interface HandlerResponse {
  status: number;
  headers?: Record<string, string>;
  body: Record<string, unknown>;
}

const CONTACT_LIMIT = 5;
const CONTACT_WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const MIN_HUMAN_SUBMIT_MS = 1200;

export async function handleContactSubmission(
  payload: ContactPayload | undefined | null,
  clientIp: string
): Promise<HandlerResponse> {
  // 1. Rate limiting
  const rl = await checkRateLimit(`contact:${clientIp}`, CONTACT_LIMIT, CONTACT_WINDOW_MS);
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
      body: { error: 'Too many inquiries submitted. Please wait a few minutes before trying again.' },
    };
  }

  if (!payload || typeof payload !== 'object') {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Invalid request body.' },
    };
  }

  // 2. Honeypot & instant-bot check (silent success to avoid tipping off bots)
  const honeypot = normalizeText(payload.website, 200);
  if (honeypot.length > 0) {
    return {
      status: 200,
      headers: rateHeaders,
      body: { success: 'Thank you. Your inquiry has been received.' },
    };
  }

  if (typeof payload.formStartedAt === 'number' && Number.isFinite(payload.formStartedAt)) {
    const elapsed = Date.now() - payload.formStartedAt;
    if (elapsed >= 0 && elapsed < MIN_HUMAN_SUBMIT_MS) {
      return {
        status: 200,
        headers: rateHeaders,
        body: { success: 'Thank you. Your inquiry has been received.' },
      };
    }
  }

  // 3. Validate & normalize fields
  const name = sanitizeHeader(normalizeText(payload.name, 100));
  const email = sanitizeHeader(normalizeText(payload.email, 254)).toLowerCase();
  const company = sanitizeHeader(normalizeText(payload.company, 120));
  const service = sanitizeHeader(normalizeText(payload.service, 100)) || 'General Consultation';
  const message = normalizeText(payload.message, 3000);

  if (name.length < 2) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please enter your full name (at least 2 characters).' },
    };
  }

  if (!isValidEmail(email)) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please provide a valid email address.' },
    };
  }

  if (message.length < 10) {
    return {
      status: 400,
      headers: rateHeaders,
      body: { error: 'Please include a brief description of your inquiry (at least 10 characters).' },
    };
  }

  // 4. Persist validated inquiry to database when configured
  let savedToDb = false;
  if (isDatabaseConfigured()) {
    try {
      const db = getDb();
      const ipHash = crypto.createHash('sha256').update(clientIp).digest('hex').slice(0, 16);
      await db.insert(contactInquiries).values({
        name,
        email,
        company: company || null,
        service,
        message,
        status: 'new',
        ipHash,
      });
      savedToDb = true;
    } catch (dbErr) {
      console.error(
        '[contact] Failed to store inquiry in database:',
        dbErr instanceof Error ? dbErr.name : 'UnknownError'
      );
    }
  }

  // 5. Verify server email credentials
  const user = process.env.EMAIL_USER?.trim();
  const pass = process.env.EMAIL_PASS?.replace(/\s+/g, '');
  const recipient = process.env.CONTACT_RECIPIENT_EMAIL?.trim() || 'nextloopit@gmail.com';

  if (!user || !pass) {
    if (savedToDb) {
      return {
        status: 200,
        headers: rateHeaders,
        body: { success: 'Your inquiry has been received and logged for our team.' },
      };
    }
    console.error('[contact] Missing EMAIL_USER or EMAIL_PASS environment variables.');
    return {
      status: 503,
      headers: rateHeaders,
      body: {
        error: 'Our contact service is temporarily unavailable. Please email hello@nextloopit.com directly.',
      },
    };
  }

  // 5. Escape HTML and send email safely
  const safeName = escapeHtml(name);
  const safeEmail = escapeHtml(email);
  const safeCompany = escapeHtml(company || 'Not specified');
  const safeService = escapeHtml(service);
  const safeMessageHtml = escapeHtml(message).replace(/\n/g, '<br />');

  try {
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: { user, pass },
      connectionTimeout: 5000,
      greetingTimeout: 5000,
      socketTimeout: 8000,
    });

    await transporter.sendMail({
      from: user,
      to: recipient,
      replyTo: email,
      subject: sanitizeHeader(`[NextLoop IT Inquiry] ${service} — ${name}`),
      text: [
        'New Corporate Inquiry — NextLoop IT (Pvt) Ltd',
        `Name: ${name}`,
        `Email: ${email}`,
        `Company: ${company || 'Not specified'}`,
        `Service: ${service}`,
        '',
        'Message:',
        message,
      ].join('\n'),
      html: `
        <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a; line-height: 1.6;">
          <h2 style="margin: 0 0 16px; color: #1e3a8a;">New Corporate Inquiry — NextLoop IT</h2>
          <table style="border-collapse: collapse; width: 100%; max-width: 600px;">
            <tr><td style="padding: 6px 12px 6px 0; font-weight: 600;">Name:</td><td style="padding: 6px 0;">${safeName}</td></tr>
            <tr><td style="padding: 6px 12px 6px 0; font-weight: 600;">Email:</td><td style="padding: 6px 0;">${safeEmail}</td></tr>
            <tr><td style="padding: 6px 12px 6px 0; font-weight: 600;">Company:</td><td style="padding: 6px 0;">${safeCompany}</td></tr>
            <tr><td style="padding: 6px 12px 6px 0; font-weight: 600;">Service:</td><td style="padding: 6px 0;">${safeService}</td></tr>
          </table>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 16px 0;" />
          <p style="font-weight: 600; margin: 0 0 8px;">Message:</p>
          <p style="margin: 0; white-space: pre-wrap;">${safeMessageHtml}</p>
        </div>
      `,
    });

    return {
      status: 200,
      headers: rateHeaders,
      body: { success: 'Your inquiry has been received. Our team will respond within 1 business day.' },
    };
  } catch (error) {
    console.error('[contact] Email delivery failed:', error instanceof Error ? error.name : 'UnknownError');
    return {
      status: 500,
      headers: rateHeaders,
      body: {
        error: 'We could not process your request right now. Please try again or email hello@nextloopit.com.',
      },
    };
  }
}
