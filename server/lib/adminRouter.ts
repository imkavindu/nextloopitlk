import crypto from 'node:crypto';
import type { IncomingHttpHeaders } from 'node:http';
import { hashPassword, verifyPassword } from 'better-auth/crypto';
import { and, count, desc, eq, ilike, ne, or } from 'drizzle-orm';
import { z } from 'zod';
import { DatabaseUnavailableError, getDb } from '../db/index.js';
import {
  accounts,
  auditLogs,
  blogPosts,
  contactInquiries,
  mediaAssets,
  newsImports,
  projects,
  sessions,
  users,
} from '../db/schema.js';
import { getAuthenticatedStaff, verifyTrustedOrigin } from './auth.js';
import type { HandlerResponse } from './contactHandler.js';
import {
  hasPermission,
  isStaffRole,
  STAFF_ROLES,
  writeAuditLog,
  type Permission,
} from './rbac.js';
import { handlePostsRoutes } from './admin/postsHandler.js';
import { handleProjectsRoutes } from './admin/projectsHandler.js';
import { handleInquiriesAndSettingsRoutes } from './admin/inquiriesSettingsHandler.js';
import { handleMediaRoutes } from './admin/mediaHandler.js';
import { handleNewsRoutes } from './admin/newsHandler.js';
import { publishDueScheduledPosts } from './scheduler.js';

export interface AdminRequestInput {
  method: string;
  /** Path relative to /api/admin, e.g. '/me' or '/users/123' */
  subPath: string;
  query?: Record<string, string | string[] | undefined>;
  headers: IncomingHttpHeaders;
  body?: unknown;
  clientIp: string;
}

const createUserSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(254),
  role: z.enum(STAFF_ROLES),
  password: z.string().min(10).max(128),
  mustChangePassword: z.boolean().optional(),
});

const updateUserSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(STAFF_ROLES).optional(),
  isActive: z.boolean().optional(),
  newPassword: z.string().min(10).max(128).optional(),
  mustChangePassword: z.boolean().optional(),
});

const changePasswordSchema = z.object({
  currentPassword: z.string().min(1).max(128),
  newPassword: z.string().min(10).max(128),
});

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function forbidden(permission: Permission): HandlerResponse {
  return {
    status: 403,
    body: { error: `Forbidden: missing required permission (${permission}).` },
  };
}

export async function handleAdminRequest(req: AdminRequestInput): Promise<HandlerResponse> {
  const method = req.method.toUpperCase();
  const cleanPath = ('/' + req.subPath.replace(/^\/+/, '').replace(/\/+$/, '')) || '/';

  // 0. Allow authenticated CRON_SECRET bearer trigger on /api/admin/cron/publish-scheduled
  if (cleanPath === '/cron/publish-scheduled' && (method === 'POST' || method === 'GET')) {
    const cronSecret = process.env.CRON_SECRET?.trim();
    const authHeader = typeof req.headers.authorization === 'string' ? req.headers.authorization : '';
    if (cronSecret && authHeader === `Bearer ${cronSecret}`) {
      try {
        const db = getDb();
        const publishedIds = await publishDueScheduledPosts(db);
        return { status: 200, body: { publishedCount: publishedIds.length, publishedIds } };
      } catch (err) {
        if (err instanceof DatabaseUnavailableError) {
          return { status: 503, body: { error: err.message } };
        }
        return { status: 500, body: { error: 'Scheduled publishing failed.' } };
      }
    }
  }

  // 1. CSRF check for state-changing admin routes
  if (method !== 'GET' && method !== 'HEAD' && method !== 'OPTIONS') {
    if (!verifyTrustedOrigin(req.headers)) {
      return { status: 403, body: { error: 'Untrusted request origin.' } };
    }
  }

  // 2. Server-side authentication & active staff check
  const authResult = await getAuthenticatedStaff(req.headers);
  if ('error' in authResult) {
    return { status: authResult.status, body: { error: authResult.error } };
  }

  const staff = authResult;
  const requirePerm = (perm: Permission): HandlerResponse | null => {
    if (!hasPermission(staff.user.role, perm)) {
      return forbidden(perm);
    }
    return null;
  };

  try {
    const db = getDb();

    // GET /api/admin/me
    if (cleanPath === '/me' && method === 'GET') {
      return {
        status: 200,
        body: {
          user: {
            id: staff.user.id,
            name: staff.user.name,
            email: staff.user.email,
            role: staff.user.role,
            isActive: staff.user.isActive,
            mustChangePassword: staff.user.mustChangePassword,
          },
          permissions: staff.permissions,
        },
      };
    }

    // POST /api/admin/me/password
    if (cleanPath === '/me/password' && method === 'POST') {
      const parsed = changePasswordSchema.safeParse(req.body);
      if (!parsed.success) {
        return {
          status: 400,
          body: { error: 'New password must be at least 10 characters long.' },
        };
      }
      if (parsed.data.currentPassword === parsed.data.newPassword) {
        return {
          status: 400,
          body: { error: 'New password must differ from your current password.' },
        };
      }

      const [credAccount] = await db
        .select({ id: accounts.id, password: accounts.password })
        .from(accounts)
        .where(and(eq(accounts.userId, staff.user.id), eq(accounts.providerId, 'credential')))
        .limit(1);

      if (!credAccount?.password) {
        return { status: 400, body: { error: 'Password authentication account not found.' } };
      }

      const validCurrent = await verifyPassword({
        hash: credAccount.password,
        password: parsed.data.currentPassword,
      });

      if (!validCurrent) {
        return { status: 401, body: { error: 'Current password is incorrect.' } };
      }

      const nextHash = await hashPassword(parsed.data.newPassword);
      await db
        .update(accounts)
        .set({ password: nextHash, updatedAt: new Date() })
        .where(eq(accounts.id, credAccount.id));

      await db
        .update(users)
        .set({ mustChangePassword: false, updatedAt: new Date() })
        .where(eq(users.id, staff.user.id));

      await writeAuditLog({
        db,
        actorId: staff.user.id,
        actorEmail: staff.user.email,
        actorRole: staff.user.role,
        action: 'auth.password_changed',
        resourceType: 'users',
        resourceId: staff.user.id,
        ipAddress: req.clientIp,
      });

      return { status: 200, body: { success: true } };
    }

    // GET /api/admin/overview
    if (cleanPath === '/overview' && method === 'GET') {
      const denied = requirePerm('overview:read');
      if (denied) return denied;

      const [
        [postsTotal],
        [postsPublished],
        [projectsTotal],
        [projectsPublished],
        [mediaTotal],
        [inquiriesNew],
        [inquiriesTotal],
        [newsPending],
        [staffTotal],
        recentLogs,
      ] = await Promise.all([
        db.select({ value: count() }).from(blogPosts),
        db.select({ value: count() }).from(blogPosts).where(eq(blogPosts.status, 'published')),
        db.select({ value: count() }).from(projects),
        db
          .select({ value: count() })
          .from(projects)
          .where(eq(projects.publicationStatus, 'published')),
        db.select({ value: count() }).from(mediaAssets),
        db
          .select({ value: count() })
          .from(contactInquiries)
          .where(eq(contactInquiries.status, 'new')),
        db.select({ value: count() }).from(contactInquiries),
        db
          .select({ value: count() })
          .from(newsImports)
          .where(eq(newsImports.reviewStatus, 'pending')),
        db.select({ value: count() }).from(users),
        hasPermission(staff.user.role, 'audit:read')
          ? db.select().from(auditLogs).orderBy(desc(auditLogs.createdAt)).limit(8)
          : Promise.resolve([]),
      ]);

      return {
        status: 200,
        body: {
          metrics: {
            postsTotal: Number(postsTotal?.value ?? 0),
            postsPublished: Number(postsPublished?.value ?? 0),
            projectsTotal: Number(projectsTotal?.value ?? 0),
            projectsPublished: Number(projectsPublished?.value ?? 0),
            mediaTotal: Number(mediaTotal?.value ?? 0),
            inquiriesNew: Number(inquiriesNew?.value ?? 0),
            inquiriesTotal: Number(inquiriesTotal?.value ?? 0),
            newsPending: Number(newsPending?.value ?? 0),
            staffTotal: Number(staffTotal?.value ?? 0),
          },
          recentLogs,
        },
      };
    }

    // GET /api/admin/users
    if (cleanPath === '/users' && method === 'GET') {
      const denied = requirePerm('users:manage');
      if (denied) return denied;

      const search = firstQuery(req.query?.search).trim();
      const roleFilter = firstQuery(req.query?.role).trim();

      const conditions = [];
      if (search) {
        conditions.push(or(ilike(users.name, `%${search}%`), ilike(users.email, `%${search}%`)));
      }
      if (isStaffRole(roleFilter)) {
        conditions.push(eq(users.role, roleFilter));
      }

      const rows = await db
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
        .where(conditions.length ? and(...conditions) : undefined)
        .orderBy(desc(users.createdAt));

      return { status: 200, body: { users: rows } };
    }

    // POST /api/admin/users
    if (cleanPath === '/users' && method === 'POST') {
      const denied = requirePerm('users:manage');
      if (denied) return denied;

      const parsed = createUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return {
          status: 400,
          body: { error: parsed.error.issues[0]?.message || 'Invalid staff account payload.' },
        };
      }

      const normalizedEmail = parsed.data.email.toLowerCase();
      const [existing] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, normalizedEmail))
        .limit(1);

      if (existing) {
        return { status: 409, body: { error: 'A staff account with this email already exists.' } };
      }

      const userId = crypto.randomUUID();
      const accountId = crypto.randomUUID();
      const passwordHash = await hashPassword(parsed.data.password);

      await db.insert(users).values({
        id: userId,
        name: parsed.data.name,
        email: normalizedEmail,
        emailVerified: true,
        role: parsed.data.role,
        isActive: true,
        mustChangePassword: parsed.data.mustChangePassword ?? false,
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
        actorId: staff.user.id,
        actorEmail: staff.user.email,
        actorRole: staff.user.role,
        action: 'staff.created',
        resourceType: 'users',
        resourceId: userId,
        metadata: { email: normalizedEmail, role: parsed.data.role },
        ipAddress: req.clientIp,
      });

      return {
        status: 201,
        body: {
          user: {
            id: userId,
            name: parsed.data.name,
            email: normalizedEmail,
            role: parsed.data.role,
            isActive: true,
            mustChangePassword: parsed.data.mustChangePassword ?? false,
            lastLoginAt: null,
            createdAt: new Date().toISOString(),
          },
        },
      };
    }

    // PATCH /api/admin/users/:id
    if (cleanPath.startsWith('/users/') && method === 'PATCH') {
      const denied = requirePerm('users:manage');
      if (denied) return denied;

      const targetId = cleanPath.slice('/users/'.length).trim();
      if (!targetId) {
        return { status: 400, body: { error: 'User ID is required.' } };
      }

      const parsed = updateUserSchema.safeParse(req.body);
      if (!parsed.success) {
        return {
          status: 400,
          body: { error: parsed.error.issues[0]?.message || 'Invalid update payload.' },
        };
      }

      const [targetUser] = await db
        .select()
        .from(users)
        .where(eq(users.id, targetId))
        .limit(1);

      if (!targetUser) {
        return { status: 404, body: { error: 'Staff account not found.' } };
      }

      // Guard against self-lockout / self-demotion
      if (targetUser.id === staff.user.id) {
        if (parsed.data.role && parsed.data.role !== staff.user.role) {
          return { status: 400, body: { error: 'You cannot change your own role.' } };
        }
        if (parsed.data.isActive === false) {
          return { status: 400, body: { error: 'You cannot disable your own active account.' } };
        }
      }

      // Prevent leaving zero active super admins
      const removingSuperAdminPrivilege =
        targetUser.role === 'super_admin' &&
        ((parsed.data.role && parsed.data.role !== 'super_admin') || parsed.data.isActive === false);

      if (removingSuperAdminPrivilege) {
        const [otherSuper] = await db
          .select({ value: count() })
          .from(users)
          .where(
            and(
              eq(users.role, 'super_admin'),
              eq(users.isActive, true),
              ne(users.id, targetUser.id)
            )
          );
        if (Number(otherSuper?.value ?? 0) === 0) {
          return {
            status: 400,
            body: { error: 'At least one active Super Admin account must remain.' },
          };
        }
      }

      const updates: Partial<typeof users.$inferInsert> = { updatedAt: new Date() };
      if (parsed.data.name !== undefined) updates.name = parsed.data.name;
      if (parsed.data.role !== undefined) updates.role = parsed.data.role;
      if (parsed.data.isActive !== undefined) updates.isActive = parsed.data.isActive;
      if (parsed.data.mustChangePassword !== undefined) {
        updates.mustChangePassword = parsed.data.mustChangePassword;
      }

      await db.update(users).set(updates).where(eq(users.id, targetUser.id));

      if (parsed.data.newPassword) {
        const nextHash = await hashPassword(parsed.data.newPassword);
        await db
          .update(accounts)
          .set({ password: nextHash, updatedAt: new Date() })
          .where(and(eq(accounts.userId, targetUser.id), eq(accounts.providerId, 'credential')));
      }

      // Revoke sessions if disabled, role changed, or password reset
      if (
        parsed.data.isActive === false ||
        parsed.data.role !== undefined ||
        parsed.data.newPassword !== undefined
      ) {
        await db.delete(sessions).where(eq(sessions.userId, targetUser.id));
      }

      await writeAuditLog({
        db,
        actorId: staff.user.id,
        actorEmail: staff.user.email,
        actorRole: staff.user.role,
        action: 'staff.updated',
        resourceType: 'users',
        resourceId: targetUser.id,
        metadata: {
          updatedFields: Object.keys(parsed.data),
          role: parsed.data.role ?? targetUser.role,
          isActive: parsed.data.isActive ?? targetUser.isActive,
        },
        ipAddress: req.clientIp,
      });

      const [updated] = await db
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
        .where(eq(users.id, targetUser.id))
        .limit(1);

      return { status: 200, body: { user: updated } };
    }

    // GET /api/admin/audit-logs
    if (cleanPath === '/audit-logs' && method === 'GET') {
      const denied = requirePerm('audit:read');
      if (denied) return denied;

      const page = Math.max(1, Number(firstQuery(req.query?.page)) || 1);
      const limit = Math.min(50, Math.max(1, Number(firstQuery(req.query?.limit)) || 20));
      const offset = (page - 1) * limit;

      const [logs, [totalRow]] = await Promise.all([
        db
          .select()
          .from(auditLogs)
          .orderBy(desc(auditLogs.createdAt))
          .limit(limit)
          .offset(offset),
        db.select({ value: count() }).from(auditLogs),
      ]);

      return {
        status: 200,
        body: {
          logs,
          page,
          limit,
          total: Number(totalRow?.value ?? 0),
        },
      };
    }

    // Authenticated manual scheduled-publish trigger
    if (cleanPath === '/cron/publish-scheduled' && (method === 'POST' || method === 'GET')) {
      const denied = requirePerm('posts:publish');
      if (denied) return denied;
      const publishedIds = await publishDueScheduledPosts(db);
      return { status: 200, body: { publishedCount: publishedIds.length, publishedIds } };
    }

    // Blog posts, categories & tags CRUD
    const postsRes = await handlePostsRoutes({
      db,
      staff: staff.user,
      method,
      cleanPath,
      query: req.query,
      body: req.body,
      clientIp: req.clientIp,
    });
    if (postsRes) return postsRes;

    // Projects CRUD & reorder
    const projectsRes = await handleProjectsRoutes({
      db,
      staff: staff.user,
      method,
      cleanPath,
      query: req.query,
      body: req.body,
      clientIp: req.clientIp,
    });
    if (projectsRes) return projectsRes;

    // Contact inquiries & website settings
    const inqSetRes = await handleInquiriesAndSettingsRoutes({
      db,
      staff: staff.user,
      method,
      cleanPath,
      query: req.query,
      body: req.body,
      clientIp: req.clientIp,
    });
    if (inqSetRes) return inqSetRes;

    // Media Library (upload, inspect, edit alt-text, reference-checked delete)
    const mediaRes = await handleMediaRoutes({
      db,
      staff: staff.user,
      method,
      cleanPath,
      query: req.query,
      headers: req.headers,
      body: req.body,
      clientIp: req.clientIp,
    });
    if (mediaRes) return mediaRes;

    // Tech News Management Foundation (SSRF-safe RSS ingestion, dedup, human review queue)
    const newsRes = await handleNewsRoutes({
      db,
      staff: staff.user,
      method,
      cleanPath,
      query: req.query,
      body: req.body,
      clientIp: req.clientIp,
    });
    if (newsRes) return newsRes;

    return { status: 404, body: { error: 'Admin endpoint not found.' } };
  } catch (err) {
    if (err instanceof DatabaseUnavailableError) {
      return { status: 503, body: { error: err.message } };
    }
    console.error('[admin] Error:', err instanceof Error ? err.message : 'UnknownError');
    return { status: 500, body: { error: 'Internal server error.' } };
  }
}
