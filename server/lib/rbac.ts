import { sql } from 'drizzle-orm';
import { auditLogs, rolePermissions, roles } from '../db/schema.js';
import type { AppDatabase } from '../db/index.js';

export const STAFF_ROLES = ['super_admin', 'blog_manager', 'project_manager'] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];

export const PERMISSIONS = [
  'overview:read',
  'posts:read',
  'posts:write',
  'posts:publish',
  'posts:delete',
  'categories:manage',
  'projects:read',
  'projects:write',
  'projects:publish',
  'projects:delete',
  'media:read',
  'media:upload',
  'media:delete',
  'news:read',
  'news:review',
  'news:manage',
  'inquiries:read',
  'inquiries:manage',
  'users:manage',
  'audit:read',
  'settings:manage',
] as const;

export type Permission = (typeof PERMISSIONS)[number];

export const ROLE_DEFINITIONS: Array<{ id: StaffRole; name: string; description: string }> = [
  {
    id: 'super_admin',
    name: 'Super Admin',
    description:
      'Full management access across staff accounts, role assignment, CMS content, projects, media, news sources, inquiries, audit logs, and site settings.',
  },
  {
    id: 'blog_manager',
    name: 'Blog Manager',
    description:
      'Create, edit, publish, schedule, and unpublish blog posts; manage categories and tags; upload media; and review imported tech news.',
  },
  {
    id: 'project_manager',
    name: 'Project Manager',
    description:
      'Create, edit, publish, reorder, and unpublish projects; manage project galleries and related media.',
  },
];

export const ROLE_PERMISSION_MAP: Record<StaffRole, Permission[]> = {
  super_admin: [...PERMISSIONS],
  blog_manager: [
    'overview:read',
    'posts:read',
    'posts:write',
    'posts:publish',
    'posts:delete',
    'categories:manage',
    'media:read',
    'media:upload',
    'news:read',
    'news:review',
  ],
  project_manager: [
    'overview:read',
    'projects:read',
    'projects:write',
    'projects:publish',
    'projects:delete',
    'media:read',
    'media:upload',
  ],
};

export function isStaffRole(value: unknown): value is StaffRole {
  return typeof value === 'string' && (STAFF_ROLES as readonly string[]).includes(value);
}

export function getPermissionsForRole(role: string): Permission[] {
  if (isStaffRole(role)) {
    return ROLE_PERMISSION_MAP[role];
  }
  return [];
}

export function hasPermission(role: string, permission: Permission): boolean {
  return getPermissionsForRole(role).includes(permission);
}

export async function seedRolesAndPermissions(db: AppDatabase): Promise<void> {
  for (const def of ROLE_DEFINITIONS) {
    await db
      .insert(roles)
      .values(def)
      .onConflictDoUpdate({
        target: roles.id,
        set: { name: sql`excluded.name`, description: sql`excluded.description` },
      });
  }

  const allRolePermissions = ROLE_DEFINITIONS.flatMap((def) =>
    ROLE_PERMISSION_MAP[def.id].map((permission) => ({
      roleId: def.id,
      permission,
    }))
  );

  if (allRolePermissions.length > 0) {
    await db.insert(rolePermissions).values(allRolePermissions).onConflictDoNothing();
  }
}

export interface AuditLogInput {
  db: AppDatabase;
  actorId: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string;
}

export async function writeAuditLog(input: AuditLogInput): Promise<void> {
  await input.db.insert(auditLogs).values({
    actorId: input.actorId,
    actorEmail: input.actorEmail,
    actorRole: input.actorRole,
    action: input.action,
    resourceType: input.resourceType,
    resourceId: input.resourceId ?? null,
    metadata: input.metadata ?? null,
    ipAddress: input.ipAddress ?? null,
  });
}
