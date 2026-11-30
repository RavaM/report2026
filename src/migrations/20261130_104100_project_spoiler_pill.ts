import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "spoiler_show_pill" boolean DEFAULT false;
    ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "spoiler_pill_text" varchar DEFAULT 'SPOILER 2026';
    ALTER TABLE "_projects_v" ADD COLUMN IF NOT EXISTS "version_spoiler_show_pill" boolean DEFAULT false;
    ALTER TABLE "_projects_v" ADD COLUMN IF NOT EXISTS "version_spoiler_pill_text" varchar DEFAULT 'SPOILER 2026';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_spoiler_pill_text";
    ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version_spoiler_show_pill";
    ALTER TABLE "projects" DROP COLUMN IF EXISTS "spoiler_pill_text";
    ALTER TABLE "projects" DROP COLUMN IF EXISTS "spoiler_show_pill";
  `)
}
