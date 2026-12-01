import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
DO $$ BEGIN
  CREATE TYPE "public"."enum_project_sections_spoiler_text_theme" AS ENUM('light', 'dark');
EXCEPTION WHEN duplicate_object THEN NULL;
END; $$;
DO $$ BEGIN
  CREATE TYPE "public"."enum_projects_spoiler_text_theme" AS ENUM('light', 'dark');
EXCEPTION WHEN duplicate_object THEN NULL;
END; $$;
DO $$ BEGIN
  CREATE TYPE "public"."enum__project_sections_v_spoiler_text_theme" AS ENUM('light', 'dark');
EXCEPTION WHEN duplicate_object THEN NULL;
END; $$;
DO $$ BEGIN
  CREATE TYPE "public"."enum__projects_v_version_spoiler_text_theme" AS ENUM('light', 'dark');
EXCEPTION WHEN duplicate_object THEN NULL;
END; $$;
ALTER TABLE "project_sections" ADD COLUMN IF NOT EXISTS "spoiler_text_theme" "enum_project_sections_spoiler_text_theme" DEFAULT 'light';
ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "spoiler_text_theme" "enum_projects_spoiler_text_theme" DEFAULT 'light';
ALTER TABLE "_project_sections_v" ADD COLUMN IF NOT EXISTS "spoiler_text_theme" "enum__project_sections_v_spoiler_text_theme" DEFAULT 'light';
ALTER TABLE "_projects_v" ADD COLUMN IF NOT EXISTS "version_spoiler_text_theme" "enum__projects_v_version_spoiler_text_theme" DEFAULT 'light';
 `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
ALTER TABLE "project_sections" DROP COLUMN IF EXISTS "spoiler_text_theme";
ALTER TABLE "projects" DROP COLUMN IF EXISTS "spoiler_text_theme";
ALTER TABLE "_project_sections_v" DROP COLUMN IF EXISTS "spoiler_text_theme";
ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_spoiler_text_theme";
DROP TYPE IF EXISTS "public"."enum_project_sections_spoiler_text_theme";
DROP TYPE IF EXISTS "public"."enum_projects_spoiler_text_theme";
DROP TYPE IF EXISTS "public"."enum__project_sections_v_spoiler_text_theme";
DROP TYPE IF EXISTS "public"."enum__projects_v_version_spoiler_text_theme";
 `)
}
