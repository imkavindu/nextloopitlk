import { and, eq } from 'drizzle-orm';
import type { AppDatabase } from '../db/index.js';
import { blogPosts, projects, slugRedirects } from '../db/schema.js';

export type RedirectEntityType = 'post' | 'project';

/**
 * Ensures any stale redirect pointing from `activeSlug` is removed so an active
 * entity URL never triggers a self/loop redirect.
 */
export async function clearSlugRedirect(
  db: AppDatabase,
  entityType: RedirectEntityType,
  activeSlug: string
): Promise<void> {
  await db
    .delete(slugRedirects)
    .where(and(eq(slugRedirects.entityType, entityType), eq(slugRedirects.oldSlug, activeSlug)));
}

/**
 * Removes all redirect records associated with a deleted entity so dangling
 * redirects do not linger.
 */
export async function deleteRedirectsForEntity(
  db: AppDatabase,
  entityType: RedirectEntityType,
  entityId: string
): Promise<void> {
  await db
    .delete(slugRedirects)
    .where(and(eq(slugRedirects.entityType, entityType), eq(slugRedirects.entityId, entityId)));
}

/**
 * Records a persistent 301 redirect from `oldSlug` -> `newSlug` when a published
 * entity changes slug, flattening existing chains (`A -> oldSlug` becomes `A -> newSlug`)
 * and eliminating loops (`newSlug -> *`).
 */
export async function recordSlugRedirect(
  db: AppDatabase,
  entityType: RedirectEntityType,
  entityId: string,
  oldSlug: string,
  newSlug: string
): Promise<void> {
  if (!oldSlug || !newSlug || oldSlug === newSlug) return;

  // Prevent redirect loops: newSlug must never redirect elsewhere
  await clearSlugRedirect(db, entityType, newSlug);

  // Collapse chains (anything that previously pointed to oldSlug now points straight to newSlug)
  await db
    .update(slugRedirects)
    .set({ newSlug, entityId })
    .where(and(eq(slugRedirects.entityType, entityType), eq(slugRedirects.newSlug, oldSlug)));

  // Insert or update oldSlug -> newSlug
  await db
    .insert(slugRedirects)
    .values({ entityType, oldSlug, newSlug, entityId })
    .onConflictDoUpdate({
      target: [slugRedirects.entityType, slugRedirects.oldSlug],
      set: { newSlug, entityId },
    });
}

/**
 * Resolves a permanent redirect target ONLY if the target entity still exists
 * and is currently published, preventing redirect chains or draft exposure.
 */
export async function resolvePublishedRedirectTarget(
  db: AppDatabase,
  entityType: RedirectEntityType,
  oldSlug: string
): Promise<string | null> {
  const [redir] = await db
    .select({ newSlug: slugRedirects.newSlug })
    .from(slugRedirects)
    .where(and(eq(slugRedirects.entityType, entityType), eq(slugRedirects.oldSlug, oldSlug)))
    .limit(1);

  if (!redir || redir.newSlug === oldSlug) return null;

  if (entityType === 'post') {
    const [post] = await db
      .select({ slug: blogPosts.slug, status: blogPosts.status })
      .from(blogPosts)
      .where(eq(blogPosts.slug, redir.newSlug))
      .limit(1);
    return post && post.status === 'published' ? post.slug : null;
  }

  const [prj] = await db
    .select({ slug: projects.slug, publicationStatus: projects.publicationStatus })
    .from(projects)
    .where(eq(projects.slug, redir.newSlug))
    .limit(1);
  return prj && prj.publicationStatus === 'published' ? prj.slug : null;
}
