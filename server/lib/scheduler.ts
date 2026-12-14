import { and, eq, lte } from 'drizzle-orm';
import type { AppDatabase } from '../db/index.js';
import { blogPosts } from '../db/schema.js';
import { writeAuditLog } from './rbac.js';

/**
 * Transitions scheduled blog posts whose `scheduledFor` timestamp has elapsed
 * into `published` state and writes system audit entries.
 */
export async function publishDueScheduledPosts(db: AppDatabase): Promise<string[]> {
  const now = new Date();
  const duePosts = await db
    .select({
      id: blogPosts.id,
      title: blogPosts.title,
      scheduledFor: blogPosts.scheduledFor,
    })
    .from(blogPosts)
    .where(and(eq(blogPosts.status, 'scheduled'), lte(blogPosts.scheduledFor, now)));

  if (duePosts.length === 0) {
    return [];
  }

  const publishedIds: string[] = [];
  for (const post of duePosts) {
    const publishTime = post.scheduledFor ?? now;
    await db
      .update(blogPosts)
      .set({
        status: 'published',
        publishedAt: publishTime,
        updatedAt: now,
      })
      .where(eq(blogPosts.id, post.id));

    await writeAuditLog({
      db,
      actorId: null,
      actorEmail: 'scheduler@system',
      actorRole: 'system',
      action: 'post.scheduled_published',
      resourceType: 'blog_posts',
      resourceId: post.id,
      metadata: { title: post.title, scheduledFor: post.scheduledFor?.toISOString() },
    });

    publishedIds.push(post.id);
  }

  return publishedIds;
}
