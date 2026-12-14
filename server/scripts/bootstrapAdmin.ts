import crypto from 'node:crypto';
import path from 'node:path';
import readline from 'node:readline/promises';
import dotenv from 'dotenv';
import { hashPassword } from 'better-auth/crypto';
import { eq, sql } from 'drizzle-orm';
import { closeDb, getDb } from '../db/index.js';
import { accounts, projects, users, websiteSettings } from '../db/schema.js';
import { seedRolesAndPermissions, writeAuditLog } from '../lib/rbac.js';
import { PROJECT_REGISTRY } from '../../src/data/projects.js';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

function redactConnectionStrings(text: string): string {
  return text.replace(/postgres(?:ql)?:\/\/[^\s'"]+/gi, 'postgresql://[REDACTED]');
}

function formatBootstrapError(err: unknown): string {
  if (!err || typeof err !== 'object') return redactConnectionStrings(String(err));
  const e = err as Record<string, unknown> & { cause?: Record<string, unknown> };
  const parts: string[] = [];

  if (typeof e.message === 'string' && e.message) {
    parts.push(redactConnectionStrings(e.message));
  }
  if (typeof e.code === 'string' && e.code) {
    parts.push(`code=${e.code}`);
  }

  const cause = e.cause;
  if (cause && typeof cause === 'object') {
    const cDetails: string[] = [];
    if (typeof cause.code === 'string' && cause.code) cDetails.push(`sqlstate/code=${cause.code}`);
    if (typeof cause.errno === 'number' || typeof cause.errno === 'string') {
      cDetails.push(`errno=${cause.errno}`);
    }
    if (typeof cause.syscall === 'string' && cause.syscall) cDetails.push(`syscall=${cause.syscall}`);
    if (typeof cause.message === 'string' && cause.message) {
      cDetails.push(`cause=${redactConnectionStrings(cause.message)}`);
    }
    if (typeof cause.detail === 'string' && cause.detail) {
      cDetails.push(`detail=${redactConnectionStrings(cause.detail)}`);
    }
    if (typeof cause.hint === 'string' && cause.hint) {
      cDetails.push(`hint=${redactConnectionStrings(cause.hint)}`);
    }
    if (cDetails.length > 0) parts.push(`(${cDetails.join(', ')})`);

    if (cause.code === '42P01') {
      parts.push('Hint: Required tables are missing — run "npm run db:migrate" first.');
    }
  }

  return parts.join(' ') || 'Unknown database error.';
}

function logSafeDatabaseTarget() {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) {
    throw new Error('DATABASE_URL is not configured in .env or environment.');
  }
  const parsed = new URL(raw);
  const sslmode = parsed.searchParams.get('sslmode') || 'default';
  console.log(`[bootstrap] Target DB: ${parsed.hostname}${parsed.pathname} (sslmode=${sslmode})`);
}

function promptMaskedPassword(label: string): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!process.stdin.isTTY) {
      reject(new Error('Interactive password prompt requires a TTY terminal.'));
      return;
    }

    process.stdout.write(label);
    const stdin = process.stdin;
    const prevRaw = Boolean(stdin.isRaw);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');

    let value = '';
    const cleanup = () => {
      try {
        stdin.setRawMode(prevRaw);
      } catch {}
      stdin.pause();
      stdin.removeListener('data', onData);
    };

    const onData = (ch: string) => {
      for (const char of ch) {
        if (char === '\r' || char === '\n') {
          cleanup();
          process.stdout.write('\n');
          resolve(value);
          return;
        }
        if (char === '\u0003') {
          cleanup();
          process.stdout.write('\n');
          reject(new Error('Cancelled by user.'));
          return;
        }
        if (char === '\u007f' || char === '\b') {
          if (value.length > 0) {
            value = value.slice(0, -1);
            process.stdout.write('\b \b');
          }
          continue;
        }
        if (char >= ' ') {
          value += char;
          process.stdout.write('*');
        }
      }
    };

    stdin.on('data', onData);
  });
}

async function resolveBootstrapInputs(): Promise<{
  name: string;
  email: string;
  password: string;
} | null> {
  let email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase() || '';
  let password = process.env.BOOTSTRAP_ADMIN_PASSWORD ?? '';
  let name = process.env.BOOTSTRAP_ADMIN_NAME?.trim() || '';

  if ((!email || !password) && process.stdin.isTTY) {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    try {
      if (!name) {
        const enteredName = (
          await rl.question('Super Admin full name [NextLoop Super Admin]: ')
        ).trim();
        name = enteredName || 'NextLoop Super Admin';
      }
      if (!email) {
        email = (await rl.question('Super Admin email address: ')).trim().toLowerCase();
      }
    } finally {
      rl.close();
    }

    if (!password) {
      password = await promptMaskedPassword('Super Admin password (min 12 chars): ');
      const confirm = await promptMaskedPassword('Confirm Super Admin password: ');
      if (password !== confirm) {
        console.error('Error: Passwords do not match.');
        process.exitCode = 1;
        return null;
      }
    }
  }

  if (!name) name = 'NextLoop Super Admin';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.error('Error: Valid Super Admin email address is required.');
    process.exitCode = 1;
    return null;
  }

  if (password.length < 12) {
    console.error('Error: Super Admin password must be at least 12 characters long.');
    process.exitCode = 1;
    return null;
  }

  return { name, email, password };
}

async function bootstrap() {
  logSafeDatabaseTarget();
  const db = getDb();

  // Warm up connection & verify target schema connectivity first
  await db.execute(sql`SELECT 1`);

  // 1. Idempotently seed RBAC roles & permissions
  await seedRolesAndPermissions(db);

  // 2. Seed baseline website settings (if absent)
  await db
    .insert(websiteSettings)
    .values({
      key: 'site_profile',
      value: {
        legalName: 'NextLoop IT (Pvt) Ltd',
        domain: 'https://www.nextloopit.com',
        contactEmail: 'hello@nextloopit.com',
        phoneDisplay: '+94 78 892 0777',
      },
      description: 'Core corporate identity and contact configuration.',
    })
    .onConflictDoNothing();

  // 3. Migrate legacy registry entries into projects table as unpublished drafts
  //    (Never auto-publish unapproved portfolio entries!)
  for (const item of PROJECT_REGISTRY) {
    if (item.slug === 'nextloop-studio' || item.slug === 'nextloop-tools') continue;
    await db
      .insert(projects)
      .values({
        name: item.name,
        slug: item.slug,
        category: item.category,
        shortDescription: item.description,
        fullDescription: item.overview || item.description,
        technologies: [],
        coverImageUrl: item.image ?? null,
        websiteUrl: item.websiteUrl ?? null,
        developmentStatus: item.status === 'archived' ? 'live' : item.status,
        publicationStatus: 'draft',
        featured: false,
        displayOrder: item.displayOrder,
      })
      .onConflictDoNothing({ target: projects.slug });
  }

  // 4. Check existing Super Admin before prompting or creating
  const existingAdmins = await db
    .select({ id: users.id, email: users.email })
    .from(users)
    .where(eq(users.role, 'super_admin'))
    .limit(1);

  if (existingAdmins.length > 0) {
    console.log(
      `Super Admin already exists (${existingAdmins[0].email}). Roles and draft registry migration verified; no admin overwritten.`
    );
    return;
  }

  const inputs = await resolveBootstrapInputs();
  if (!inputs) return;

  const { name, email, password } = inputs;

  const existingByEmail = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existingByEmail.length > 0) {
    console.error(`Error: A user with email ${email} already exists with a non-super_admin role.`);
    process.exitCode = 1;
    return;
  }

  const userId = crypto.randomUUID();
  const accountId = crypto.randomUUID();
  const passwordHash = await hashPassword(password);

  await db.insert(users).values({
    id: userId,
    name,
    email,
    emailVerified: true,
    role: 'super_admin',
    isActive: true,
    mustChangePassword: false,
  });

  await db.insert(accounts).values({
    id: accountId,
    accountId: userId,
    providerId: 'credential',
    userId,
    password: passwordHash,
  });

  await writeAuditLog({
    db,
    actorId: userId,
    actorEmail: email,
    actorRole: 'super_admin',
    action: 'admin.bootstrap',
    resourceType: 'users',
    resourceId: userId,
    metadata: { role: 'super_admin' },
  });

  console.log(`Super Admin account bootstrapped successfully for ${email}.`);
}

bootstrap()
  .catch((err) => {
    console.error('Bootstrap failed:', formatBootstrapError(err));
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
