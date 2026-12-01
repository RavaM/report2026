import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "project_sections" ADD COLUMN IF NOT EXISTS "gallery_caption" jsonb;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "gallery_caption" jsonb;
ALTER TABLE "_project_sections_v" ADD COLUMN IF NOT EXISTS "gallery_caption" jsonb;
ALTER TABLE "_projects_v" ADD COLUMN IF NOT EXISTS "version_gallery_caption" jsonb;
 `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "project_sections" DROP COLUMN IF EXISTS "gallery_caption";
ALTER TABLE "projects" DROP COLUMN IF EXISTS "gallery_caption";
ALTER TABLE "_project_sections_v" DROP COLUMN IF EXISTS "gallery_caption";
ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_gallery_caption";
 `)
}
