ALTER TABLE "media_assets" ADD COLUMN "provider" text DEFAULT 'cloudinary' NOT NULL;--> statement-breakpoint
ALTER TABLE "media_assets" ADD COLUMN "cloudinary_asset_id" text;--> statement-breakpoint
ALTER TABLE "media_assets" ADD COLUMN "format" text;--> statement-breakpoint
ALTER TABLE "media_assets" ADD COLUMN "folder" text DEFAULT 'general' NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_media_folder" ON "media_assets" USING btree ("folder","created_at");