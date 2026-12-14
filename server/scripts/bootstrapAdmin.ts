import 'dotenv/config';
import crypto from 'node:crypto';
import { hashPassword } from 'better-auth/crypto';
import { eq } from 'drizzle-orm';
import { closeDb, getDb } from '../db';
import { accounts, projects, users, websiteSettings } from '../db/schema';
import { seedRolesAndPermissions, writeAuditLog } from '../lib/rbac';
import { PROJECT_REGISTRY } from '../../src/data/projects';

async function bootstrap() {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD ?? '';
  const name = process.env.BOOTSTRAP_ADMIN_NAME?.trim() || 'NextLoop Super Admin';

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
    console.error('Error: Valid BOOTSTRAP_ADMIN_EMAIL environment variable is required.');
    process.exitCode = 1;
    return;
  }

  if (password.length < 12) {
    console.error('Error: BOOTSTRAP_ADMIN_PASSWORD must be at least 12 characters long.');
    process.exitCode = 1;
    return;
  }

  const db = getDb();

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

  // 4. Create one-time Super Admin if none exists yet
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
    console.error('Bootstrap failed:', err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDb();
  });
