import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "project_sections" ALTER COLUMN "spoiler_text_theme" SET DEFAULT 'dark';
ALTER TABLE "projects" ALTER COLUMN "spoiler_text_theme" SET DEFAULT 'dark';
ALTER TABLE "_project_sections_v" ALTER COLUMN "spoiler_text_theme" SET DEFAULT 'dark';
ALTER TABLE "_projects_v" ALTER COLUMN "version_spoiler_text_theme" SET DEFAULT 'dark';
 `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "project_sections" ALTER COLUMN "spoiler_text_theme" SET DEFAULT 'light';
ALTER TABLE "projects" ALTER COLUMN "spoiler_text_theme" SET DEFAULT 'light';
ALTER TABLE "_project_sections_v" ALTER COLUMN "spoiler_text_theme" SET DEFAULT 'light';
ALTER TABLE "_projects_v" ALTER COLUMN "version_spoiler_text_theme" SET DEFAULT 'light';
 `)
}
