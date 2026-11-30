import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Keep published pages, drafts, and their Hero blocks on the same schema.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "background_color" varchar DEFAULT '#5043FC';
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_background_color" varchar DEFAULT '#5043FC';
    ALTER TABLE "pages_blocks_hero" ADD COLUMN IF NOT EXISTS "year_color_start" varchar DEFAULT '#BFEBFD';
    ALTER TABLE "pages_blocks_hero" ADD COLUMN IF NOT EXISTS "year_color_end" varchar DEFAULT '#D3CFFD';
    ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN IF NOT EXISTS "year_color_start" varchar DEFAULT '#BFEBFD';
    ALTER TABLE "_pages_v_blocks_hero" ADD COLUMN IF NOT EXISTS "year_color_end" varchar DEFAULT '#D3CFFD';
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN IF EXISTS "year_color_end";
    ALTER TABLE "_pages_v_blocks_hero" DROP COLUMN IF EXISTS "year_color_start";
    ALTER TABLE "pages_blocks_hero" DROP COLUMN IF EXISTS "year_color_end";
    ALTER TABLE "pages_blocks_hero" DROP COLUMN IF EXISTS "year_color_start";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_background_color";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "background_color";
  `)
}
