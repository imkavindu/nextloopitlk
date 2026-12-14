import { and, count, desc, eq, ilike, or, asc } from 'drizzle-orm';
import { z } from 'zod';
import type { AppDatabase } from '../../db/index.js';
import { contactInquiries, websiteSettings } from '../../db/schema.js';
import type { StaffUser } from '../auth.js';
import type { HandlerResponse } from '../contactHandler.js';
import { hasPermission, writeAuditLog, type Permission } from '../rbac.js';

const INQUIRY_STATUSES = ['new', 'reviewed', 'replied', 'archived'] as const;

const inquiryPatchSchema = z.object({
  status: z.enum(INQUIRY_STATUSES).optional(),
  notes: z.string().trim().max(2000).optional().nullable(),
});

const settingPutSchema = z.object({
  key: z.string().trim().min(2).max(80).regex(/^[a-z0-9_]+$/),
  value: z.record(z.string(), z.unknown()),
  description: z.string().trim().max(300).optional(),
});

function firstQuery(val: string | string[] | undefined): string {
  if (Array.isArray(val)) return val[0] ?? '';
  return val ?? '';
}

function deny(perm: Permission): HandlerResponse {
  return { status: 403, body: { error: `Forbidden: missing permission (${perm}).` } };
}

export async function handleInquiriesAndSettingsRoutes(params: {
  db: AppDatabase;
  staff: StaffUser;
  method: string;
  cleanPath: string;
  query?: Record<string, string | string[] | undefined>;
  body: unknown;
  clientIp: string;
}): Promise<HandlerResponse | null> {
  const { db, staff, method, cleanPath, query, body, clientIp } = params;

  // ---------------------------------------------------------------------------
  // Contact Inquiries
  // ---------------------------------------------------------------------------
  if (cleanPath === '/inquiries' && method === 'GET') {
    if (!hasPermission(staff.role, 'inquiries:read')) return deny('inquiries:read');

    const q = firstQuery(query?.q).trim();
    const statusFilter = firstQuery(query?.status).trim();
    const page = Math.max(1, Number(firstQuery(query?.page)) || 1);
    const limit = Math.min(50, Math.max(1, Number(firstQuery(query?.limit)) || 20));
    const offset = (page - 1) * limit;

    const conditions = [];
    if (q) {
      conditions.push(
        or(
          ilike(contactInquiries.name, `%${q}%`),
          ilike(contactInquiries.email, `%${q}%`),
          ilike(contactInquiries.company, `%${q}%`),
          ilike(contactInquiries.message, `%${q}%`)
        )
      );
    }
    if ((INQUIRY_STATUSES as readonly string[]).includes(statusFilter)) {
      conditions.push(eq(contactInquiries.status, statusFilter));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const [inquiries, [totalRow]] = await Promise.all([
      db
        .select()
        .from(contactInquiries)
        .where(whereClause)
        .orderBy(desc(contactInquiries.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ value: count() }).from(contactInquiries).where(whereClause),
    ]);

    return {
      status: 200,
      body: { inquiries, page, limit, total: Number(totalRow?.value ?? 0) },
    };
  }

  if (cleanPath.startsWith('/inquiries/')) {
    const id = cleanPath.slice('/inquiries/'.length).trim();

    if (method === 'PATCH') {
      if (!hasPermission(staff.role, 'inquiries:manage')) return deny('inquiries:manage');
      const parsed = inquiryPatchSchema.safeParse(body);
      if (!parsed.success) {
        return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid update.' } };
      }

      const [existing] = await db
        .select()
        .from(contactInquiries)
        .where(eq(contactInquiries.id, id))
        .limit(1);
      if (!existing) return { status: 404, body: { error: 'Inquiry not found.' } };

      const [updated] = await db
        .update(contactInquiries)
        .set({
          status: parsed.data.status ?? existing.status,
          notes: parsed.data.notes !== undefined ? parsed.data.notes : existing.notes,
          updatedAt: new Date(),
        })
        .where(eq(contactInquiries.id, id))
        .returning();

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'inquiry.updated',
        resourceType: 'contact_inquiries',
        resourceId: id,
        metadata: { status: updated.status },
        ipAddress: clientIp,
      });

      return { status: 200, body: { inquiry: updated } };
    }

    if (method === 'DELETE') {
      if (!hasPermission(staff.role, 'inquiries:manage')) return deny('inquiries:manage');
      const [deleted] = await db
        .delete(contactInquiries)
        .where(eq(contactInquiries.id, id))
        .returning({ id: contactInquiries.id });
      if (!deleted) return { status: 404, body: { error: 'Inquiry not found.' } };

      await writeAuditLog({
        db,
        actorId: staff.id,
        actorEmail: staff.email,
        actorRole: staff.role,
        action: 'inquiry.deleted',
        resourceType: 'contact_inquiries',
        resourceId: id,
        ipAddress: clientIp,
      });

      return { status: 200, body: { deleted: true } };
    }
  }

  // ---------------------------------------------------------------------------
  // Website Settings
  // ---------------------------------------------------------------------------
  if (cleanPath === '/settings' && method === 'GET') {
    if (!hasPermission(staff.role, 'settings:manage')) return deny('settings:manage');
    const settings = await db.select().from(websiteSettings).orderBy(asc(websiteSettings.key));
    return { status: 200, body: { settings } };
  }

  if (cleanPath === '/settings' && method === 'PUT') {
    if (!hasPermission(staff.role, 'settings:manage')) return deny('settings:manage');
    const parsed = settingPutSchema.safeParse(body);
    if (!parsed.success) {
      return { status: 400, body: { error: parsed.error.issues[0]?.message || 'Invalid setting payload.' } };
    }

    const now = new Date();
    const [upserted] = await db
      .insert(websiteSettings)
      .values({
        key: parsed.data.key,
        value: parsed.data.value,
        description: parsed.data.description ?? null,
        updatedById: staff.id,
        updatedAt: now,
      })
      .onConflictDoUpdate({
        target: websiteSettings.key,
        set: {
          value: parsed.data.value,
          description: parsed.data.description ?? undefined,
          updatedById: staff.id,
          updatedAt: now,
        },
      })
      .returning();

    await writeAuditLog({
      db,
      actorId: staff.id,
      actorEmail: staff.email,
      actorRole: staff.role,
      action: 'settings.updated',
      resourceType: 'website_settings',
      resourceId: parsed.data.key,
      ipAddress: clientIp,
    });

    return { status: 200, body: { setting: upserted } };
  }

  return null;
}
