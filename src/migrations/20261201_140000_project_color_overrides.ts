import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "projects_ctas" ADD COLUMN IF NOT EXISTS "button_color" varchar;
ALTER TABLE "projects_ctas" ADD COLUMN IF NOT EXISTS "button_text_color" varchar;
ALTER TABLE "project_sections_ctas" ADD COLUMN IF NOT EXISTS "button_color" varchar;
ALTER TABLE "project_sections_ctas" ADD COLUMN IF NOT EXISTS "button_text_color" varchar;
ALTER TABLE "project_sections" ADD COLUMN IF NOT EXISTS "service_color" varchar;
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "service_color" varchar;
ALTER TABLE "_projects_v_version_ctas" ADD COLUMN IF NOT EXISTS "button_color" varchar;
ALTER TABLE "_projects_v_version_ctas" ADD COLUMN IF NOT EXISTS "button_text_color" varchar;
ALTER TABLE "_project_sections_v_ctas" ADD COLUMN IF NOT EXISTS "button_color" varchar;
ALTER TABLE "_project_sections_v_ctas" ADD COLUMN IF NOT EXISTS "button_text_color" varchar;
ALTER TABLE "_project_sections_v" ADD COLUMN IF NOT EXISTS "service_color" varchar;
ALTER TABLE "_projects_v" ADD COLUMN IF NOT EXISTS "version_service_color" varchar;
 `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "projects_ctas" DROP COLUMN IF EXISTS "button_color";
ALTER TABLE "projects_ctas" DROP COLUMN IF EXISTS "button_text_color";
ALTER TABLE "project_sections_ctas" DROP COLUMN IF EXISTS "button_color";
ALTER TABLE "project_sections_ctas" DROP COLUMN IF EXISTS "button_text_color";
ALTER TABLE "project_sections" DROP COLUMN IF EXISTS "service_color";
ALTER TABLE "projects" DROP COLUMN IF EXISTS "service_color";
ALTER TABLE "_projects_v_version_ctas" DROP COLUMN IF EXISTS "button_color";
ALTER TABLE "_projects_v_version_ctas" DROP COLUMN IF EXISTS "button_text_color";
ALTER TABLE "_project_sections_v_ctas" DROP COLUMN IF EXISTS "button_color";
ALTER TABLE "_project_sections_v_ctas" DROP COLUMN IF EXISTS "button_text_color";
ALTER TABLE "_project_sections_v" DROP COLUMN IF EXISTS "service_color";
ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_service_color";
 `)
}
