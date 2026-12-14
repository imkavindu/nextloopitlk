export type StaffRole = 'super_admin' | 'blog_manager' | 'project_manager';

export interface StaffUser {
  id: string;
  name: string;
  email: string;
  role: StaffRole | string;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt?: string | null;
  createdAt?: string;
}

export interface AdminOverviewMetrics {
  postsTotal: number;
  postsPublished: number;
  projectsTotal: number;
  projectsPublished: number;
  mediaTotal: number;
  inquiriesNew: number;
  inquiriesTotal: number;
  newsPending: number;
  staffTotal: number;
}

export interface AuditLogEntry {
  id: string;
  actorId: string | null;
  actorEmail: string;
  actorRole: string;
  action: string;
  resourceType: string;
  resourceId: string | null;
  metadata: Record<string, unknown> | null;
  ipAddress: string | null;
  createdAt: string;
}

export class ApiError extends Error {
  readonly status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function apiJson<T>(url: string, init: RequestInit = {}): Promise<T> {
  const res = await fetch(url, {
    credentials: 'include',
    ...init,
    headers: {
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });

  const data = (await res.json().catch(() => ({}))) as { error?: string; message?: string };
  if (!res.ok) {
    throw new ApiError(res.status, data.error || data.message || `Request failed (${res.status})`);
  }
  return data as T;
}

export async function signInStaff(email: string, password: string): Promise<void> {
  await apiJson('/api/auth/sign-in/email', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function signOutStaff(): Promise<void> {
  await apiJson('/api/auth/sign-out', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

export async function fetchAdminMe(): Promise<{ user: StaffUser; permissions: string[] }> {
  return apiJson('/api/admin/me');
}

export async function changeOwnPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean }> {
  return apiJson('/api/admin/me/password', {
    method: 'POST',
    body: JSON.stringify({ currentPassword, newPassword }),
  });
}

export async function fetchAdminOverview(): Promise<{
  metrics: AdminOverviewMetrics;
  recentLogs: AuditLogEntry[];
}> {
  return apiJson('/api/admin/overview');
}

export async function fetchStaffUsers(params?: {
  search?: string;
  role?: string;
}): Promise<{ users: StaffUser[] }> {
  const qs = new URLSearchParams();
  if (params?.search) qs.set('search', params.search);
  if (params?.role) qs.set('role', params.role);
  const query = qs.toString();
  return apiJson(`/api/admin/users${query ? `?${query}` : ''}`);
}

export async function createStaffUser(payload: {
  name: string;
  email: string;
  role: StaffRole;
  password: string;
  mustChangePassword?: boolean;
}): Promise<{ user: StaffUser }> {
  return apiJson('/api/admin/users', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function updateStaffUser(
  id: string,
  payload: {
    name?: string;
    role?: StaffRole;
    isActive?: boolean;
    newPassword?: string;
    mustChangePassword?: boolean;
  }
): Promise<{ user: StaffUser }> {
  return apiJson(`/api/admin/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export async function fetchAuditLogs(page = 1, limit = 25): Promise<{
  logs: AuditLogEntry[];
  page: number;
  limit: number;
  total: number;
}> {
  return apiJson(`/api/admin/audit-logs?page=${page}&limit=${limit}`);
}
