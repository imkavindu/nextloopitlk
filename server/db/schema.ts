import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

// =============================================================================
// 1. Authentication & Staff Identity (Better Auth Compatible)
// =============================================================================

export const users = pgTable(
  'users',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    role: text('role').notNull().default('blog_manager'),
    isActive: boolean('is_active').notNull().default(true),
    mustChangePassword: boolean('must_change_password').notNull().default(false),
    lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_users_role_active').on(table.role, table.isActive)]
);

export const sessions = pgTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
  },
  (table) => [index('idx_sessions_user_id').on(table.userId)]
);

export const accounts = pgTable(
  'accounts',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_accounts_user_id').on(table.userId)]
);

export const verifications = pgTable(
  'verifications',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_verifications_identifier').on(table.identifier)]
);

// =============================================================================
// 2. Role-Based Access Control
// =============================================================================

export const roles = pgTable('roles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const rolePermissions = pgTable(
  'role_permissions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    roleId: text('role_id')
      .notNull()
      .references(() => roles.id, { onDelete: 'cascade' }),
    permission: text('permission').notNull(),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [uniqueIndex('uq_role_permission').on(table.roleId, table.permission)]
);

// =============================================================================
// 3. Media Library Assets
// =============================================================================

export const mediaAssets = pgTable(
  'media_assets',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    provider: text('provider').notNull().default('cloudinary'),
    cloudinaryAssetId: text('cloudinary_asset_id'),
    filename: text('filename').notNull(),
    originalName: text('original_name').notNull(),
    storageKey: text('storage_key').notNull().unique(),
    url: text('url').notNull(),
    mimeType: text('mime_type').notNull(),
    format: text('format'),
    folder: text('folder').notNull().default('general'),
    sizeBytes: integer('size_bytes').notNull(),
    width: integer('width'),
    height: integer('height'),
    altText: text('alt_text').notNull().default(''),
    uploadedById: text('uploaded_by_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_media_created_at').on(table.createdAt),
    index('idx_media_folder').on(table.folder, table.createdAt),
  ]
);

// =============================================================================
// 4. Blog CMS (Categories, Tags, Posts, Revisions)
// =============================================================================

export const blogCategories = pgTable('blog_categories', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  description: text('description').notNull().default(''),
  displayOrder: integer('display_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const blogTags = pgTable('blog_tags', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  slug: text('slug').notNull().unique(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const blogPosts = pgTable(
  'blog_posts',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    title: text('title').notNull(),
    slug: text('slug').notNull().unique(),
    excerpt: text('excerpt').notNull().default(''),
    contentHtml: text('content_html').notNull().default(''),
    contentJson: jsonb('content_json'),
    featuredImageId: uuid('featured_image_id').references(() => mediaAssets.id, {
      onDelete: 'set null',
    }),
    featuredImageUrl: text('featured_image_url'),
    authorId: text('author_id').references(() => users.id, { onDelete: 'set null' }),
    categoryId: uuid('category_id').references(() => blogCategories.id, { onDelete: 'set null' }),
    status: text('status').notNull().default('draft'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    scheduledFor: timestamp('scheduled_for', { withTimezone: true }),
    seoTitle: text('seo_title'),
    metaDescription: text('meta_description'),
    canonicalUrl: text('canonical_url'),
    focusKeyword: text('focus_keyword'),
    featuredImageAlt: text('featured_image_alt'),
    ogTitle: text('og_title'),
    ogDescription: text('og_description'),
    ogImageUrl: text('og_image_url'),
    noIndex: boolean('no_index').notNull().default(false),
    sourceUrl: text('source_url'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_blog_posts_status_pub').on(table.status, table.publishedAt),
    index('idx_blog_posts_scheduled').on(table.status, table.scheduledFor),
    index('idx_blog_posts_category').on(table.categoryId),
  ]
);

export const slugRedirects = pgTable(
  'slug_redirects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    entityType: text('entity_type').notNull().default('post'),
    oldSlug: text('old_slug').notNull(),
    newSlug: text('new_slug').notNull(),
    entityId: uuid('entity_id'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('uq_slug_redirects_type_old').on(table.entityType, table.oldSlug),
    index('idx_slug_redirects_entity').on(table.entityType, table.entityId),
  ]
);

export const blogPostTags = pgTable(
  'blog_post_tags',
  {
    postId: uuid('post_id')
      .notNull()
      .references(() => blogPosts.id, { onDelete: 'cascade' }),
    tagId: uuid('tag_id')
      .notNull()
      .references(() => blogTags.id, { onDelete: 'cascade' }),
  },
  (table) => [primaryKey({ columns: [table.postId, table.tagId] })]
);

export const postRevisions = pgTable(
  'post_revisions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    postId: uuid('post_id')
      .notNull()
      .references(() => blogPosts.id, { onDelete: 'cascade' }),
    editorId: text('editor_id').references(() => users.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    excerpt: text('excerpt').notNull().default(''),
    contentHtml: text('content_html').notNull().default(''),
    contentJson: jsonb('content_json'),
    status: text('status').notNull(),
    changeNote: text('change_note'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_post_revisions_post_id').on(table.postId, table.createdAt)]
);

// =============================================================================
// 5. Projects Portfolio & Galleries
// =============================================================================

export const projects = pgTable(
  'projects',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    logoUrl: text('logo_url'),
    category: text('category').notNull(),
    shortDescription: text('short_description').notNull(),
    fullDescription: text('full_description').notNull().default(''),
    technologies: jsonb('technologies').$type<string[]>().notNull().default([]),
    coverImageId: uuid('cover_image_id').references(() => mediaAssets.id, {
      onDelete: 'set null',
    }),
    coverImageUrl: text('cover_image_url'),
    websiteUrl: text('website_url'),
    developmentStatus: text('development_status').notNull().default('live'),
    publicationStatus: text('publication_status').notNull().default('draft'),
    featured: boolean('featured').notNull().default(false),
    displayOrder: integer('display_order').notNull().default(0),
    seoTitle: text('seo_title'),
    metaDescription: text('meta_description'),
    ogImageUrl: text('og_image_url'),
    createdById: text('created_by_id').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_projects_pub_order').on(table.publicationStatus, table.displayOrder),
    index('idx_projects_featured').on(table.publicationStatus, table.featured),
  ]
);

export const projectImages = pgTable(
  'project_images',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    projectId: uuid('project_id')
      .notNull()
      .references(() => projects.id, { onDelete: 'cascade' }),
    mediaAssetId: uuid('media_asset_id').references(() => mediaAssets.id, {
      onDelete: 'set null',
    }),
    imageUrl: text('image_url').notNull(),
    caption: text('caption'),
    altText: text('alt_text').notNull().default(''),
    displayOrder: integer('display_order').notNull().default(0),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_project_images_project').on(table.projectId, table.displayOrder)]
);

// =============================================================================
// 6. Technology News Automation Foundation
// =============================================================================

export const newsSources = pgTable('news_sources', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: text('name').notNull(),
  type: text('type').notNull().default('rss'),
  feedUrl: text('feed_url').notNull().unique(),
  websiteUrl: text('website_url'),
  licenseNotes: text('license_notes').notNull().default(''),
  attributionRequired: boolean('attribution_required').notNull().default(true),
  isActive: boolean('is_active').notNull().default(true),
  lastFetchedAt: timestamp('last_fetched_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const newsImports = pgTable(
  'news_imports',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sourceId: uuid('source_id').references(() => newsSources.id, { onDelete: 'set null' }),
    externalId: text('external_id'),
    sourceUrl: text('source_url').notNull().unique(),
    contentHash: text('content_hash').notNull(),
    title: text('title').notNull(),
    summary: text('summary').notNull().default(''),
    aiSummary: text('ai_summary'),
    rawExcerpt: text('raw_excerpt'),
    authorName: text('author_name'),
    publishedAt: timestamp('published_at', { withTimezone: true }),
    reviewStatus: text('review_status').notNull().default('pending'),
    convertedPostId: uuid('converted_post_id').references(() => blogPosts.id, {
      onDelete: 'set null',
    }),
    reviewedById: text('reviewed_by_id').references(() => users.id, { onDelete: 'set null' }),
    reviewedAt: timestamp('reviewed_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_news_imports_status').on(table.reviewStatus, table.createdAt),
    index('idx_news_imports_hash').on(table.contentHash),
  ]
);

// =============================================================================
// 7. Contact Inquiries, Audit Logs & Website Settings
// =============================================================================

export const contactInquiries = pgTable(
  'contact_inquiries',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull(),
    company: text('company'),
    service: text('service').notNull(),
    message: text('message').notNull(),
    status: text('status').notNull().default('new'),
    notes: text('notes'),
    ipHash: text('ip_hash'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index('idx_contact_inquiries_status').on(table.status, table.createdAt)]
);

export const auditLogs = pgTable(
  'audit_logs',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    actorId: text('actor_id').references(() => users.id, { onDelete: 'set null' }),
    actorEmail: text('actor_email').notNull(),
    actorRole: text('actor_role').notNull(),
    action: text('action').notNull(),
    resourceType: text('resource_type').notNull(),
    resourceId: text('resource_id'),
    metadata: jsonb('metadata'),
    ipAddress: text('ip_address'),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index('idx_audit_logs_created').on(table.createdAt),
    index('idx_audit_logs_actor').on(table.actorId),
    index('idx_audit_logs_resource').on(table.resourceType, table.resourceId),
  ]
);

export const websiteSettings = pgTable('website_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  description: text('description'),
  updatedById: text('updated_by_id').references(() => users.id, { onDelete: 'set null' }),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});
