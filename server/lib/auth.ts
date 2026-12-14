import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { fromNodeHeaders } from 'better-auth/node';
import { eq } from 'drizzle-orm';
import type { IncomingHttpHeaders } from 'node:http';
import { DatabaseUnavailableError, getDb, isDatabaseConfigured } from '../db/index.js';
import { accounts, sessions, users, verifications } from '../db/schema.js';
import { getPermissionsForRole, type Permission } from './rbac.js';

function resolveBaseUrl(): string {
  if (process.env.BETTER_AUTH_URL?.trim()) {
    return process.env.BETTER_AUTH_URL.trim().replace(/\/+$/, '');
  }
  if (process.env.VERCEL_URL?.trim()) {
    return `https://${process.env.VERCEL_URL.trim()}`;
  }
  const port = Number(process.env.PORT) || 3000;
  return `http://localhost:${port}`;
}

function resolveTrustedOrigins(): string[] {
  const origins = new Set<string>([resolveBaseUrl()]);
  if (process.env.APP_ORIGIN?.trim()) {
    origins.add(process.env.APP_ORIGIN.trim().replace(/\/+$/, ''));
  }
  if (process.env.VERCEL_URL?.trim()) {
    origins.add(`https://${process.env.VERCEL_URL.trim()}`);
  }
  if (process.env.NODE_ENV !== 'production' || !process.env.VERCEL) {
    const port = Number(process.env.PORT) || 3000;
    origins.add(`http://localhost:${port}`);
    origins.add(`http://127.0.0.1:${port}`);
    origins.add('http://localhost:3000');
    origins.add('http://127.0.0.1:3000');
  }
  return Array.from(origins);
}

function createAuthInstance() {
  const db = getDb();
  const secret = process.env.BETTER_AUTH_SECRET?.trim() || '';
  const isHttps =
    resolveBaseUrl().startsWith('https://') ||
    Boolean(process.env.VERCEL) ||
    (process.env.NODE_ENV === 'production' && !resolveBaseUrl().startsWith('http://'));

  return betterAuth({
    appName: 'NextLoop IT Admin',
    baseURL: resolveBaseUrl(),
    basePath: '/api/auth',
    secret,
    database: drizzleAdapter(db, {
      provider: 'pg',
      schema: {
        user: users,
        session: sessions,
        account: accounts,
        verification: verifications,
      },
    }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 10,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 12, // 12 hours
      updateAge: 60 * 30, // refresh every 30 min
    },
    user: {
      additionalFields: {
        role: {
          type: 'string',
          required: true,
          defaultValue: 'blog_manager',
          input: false,
        },
        isActive: {
          type: 'boolean',
          required: true,
          defaultValue: true,
          input: false,
        },
        mustChangePassword: {
          type: 'boolean',
          required: true,
          defaultValue: false,
          input: false,
        },
      },
    },
    advanced: {
      useSecureCookies: isHttps,
      defaultCookieAttributes: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
      },
    },
    trustedOrigins: resolveTrustedOrigins(),
  });
}

let authInstance: ReturnType<typeof createAuthInstance> | null = null;

export function getAuth() {
  if (!isDatabaseConfigured()) {
    throw new DatabaseUnavailableError('DATABASE_URL is required for staff authentication.');
  }
  const secret = process.env.BETTER_AUTH_SECRET?.trim();
  if (!secret || secret.length < 32) {
    throw new DatabaseUnavailableError(
      'BETTER_AUTH_SECRET (at least 32 characters) must be configured.'
    );
  }

  if (!authInstance) {
    authInstance = createAuthInstance();
  }

  return authInstance;
}

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
}

export type StaffAuthResult =
  | {
      ok: true;
      user: StaffUser;
      sessionId: string;
      permissions: Permission[];
    }
  | {
      ok: false;
      status: 401 | 403 | 503;
      error: string;
    };

export async function getAuthenticatedStaff(headers: IncomingHttpHeaders): Promise<StaffAuthResult> {
  try {
    const auth = getAuth();
    const sessionData = await auth.api.getSession({
      headers: fromNodeHeaders(headers),
    });

    if (!sessionData?.user || !sessionData?.session) {
      return { ok: false, status: 401, error: 'Authentication required.' };
    }

    const db = getDb();
    const [dbUser] = await db
      .select({
        id: users.id,
        name: users.name,
        email: users.email,
        role: users.role,
        isActive: users.isActive,
        mustChangePassword: users.mustChangePassword,
        lastLoginAt: users.lastLoginAt,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, sessionData.user.id))
      .limit(1);

    if (!dbUser) {
      return { ok: false, status: 401, error: 'Invalid session.' };
    }

    if (!dbUser.isActive) {
      // Immediately revoke sessions for disabled accounts.
      await db.delete(sessions).where(eq(sessions.userId, dbUser.id));
      return { ok: false, status: 403, error: 'This staff account has been disabled.' };
    }

    return {
      ok: true,
      user: dbUser,
      sessionId: sessionData.session.id,
      permissions: getPermissionsForRole(dbUser.role),
    };
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      return { ok: false, status: 503, error: err.message };
    }
    return { ok: false, status: 401, error: 'Authentication verification failed.' };
  }
}

export function verifyTrustedOrigin(headers: IncomingHttpHeaders): boolean {
  const originHeader = headers.origin;
  const refererHeader = headers.referer;
  const rawOrigin = typeof originHeader === 'string' && originHeader ? originHeader : null;

  let candidateOrigin = rawOrigin;
  if (!candidateOrigin && typeof refererHeader === 'string' && refererHeader) {
    try {
      candidateOrigin = new URL(refererHeader).origin;
    } catch {
      return false;
    }
  }

  // Same-origin non-CORS browser/server calls may omit Origin; if present, verify against allowlist.
  if (!candidateOrigin) {
    const host = typeof headers.host === 'string' ? headers.host : '';
    return Boolean(host);
  }

  const allowed = resolveTrustedOrigins();
  if (allowed.includes(candidateOrigin)) {
    return true;
  }

  // Allow exact Host header match on dynamic preview/local ports.
  const host = typeof headers.host === 'string' ? headers.host : '';
  if (host) {
    try {
      const parsed = new URL(candidateOrigin);
      if (parsed.host === host) return true;
    } catch {
      return false;
    }
  }

  return false;
}
