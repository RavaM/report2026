import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "initial_background_color" varchar DEFAULT '#ECFCE6';
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "year_color_start" varchar;
    ALTER TABLE "pages" ADD COLUMN IF NOT EXISTS "year_color_end" varchar;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_initial_background_color" varchar DEFAULT '#ECFCE6';
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_year_color_start" varchar;
    ALTER TABLE "_pages_v" ADD COLUMN IF NOT EXISTS "version_year_color_end" varchar;
  `)

  // Prefill the new page controls from the first Hero, including saved draft versions.
  // Keep the block fields so existing data remains available as a fallback.
  await db.execute(sql`
    UPDATE "pages" AS page
    SET "year_color_start" = COALESCE(page."year_color_start", (
      SELECT hero."year_color_start" FROM "pages_blocks_hero" AS hero
      WHERE hero."_parent_id" = page."id" ORDER BY hero."_order" LIMIT 1
    )),
    "year_color_end" = COALESCE(page."year_color_end", (
      SELECT hero."year_color_end" FROM "pages_blocks_hero" AS hero
      WHERE hero."_parent_id" = page."id" ORDER BY hero."_order" LIMIT 1
    ));
    UPDATE "_pages_v" AS page
    SET "version_year_color_start" = COALESCE(page."version_year_color_start", (
      SELECT hero."year_color_start" FROM "_pages_v_blocks_hero" AS hero
      WHERE hero."_parent_id" = page."id" ORDER BY hero."_order" LIMIT 1
    )),
    "version_year_color_end" = COALESCE(page."version_year_color_end", (
      SELECT hero."year_color_end" FROM "_pages_v_blocks_hero" AS hero
      WHERE hero."_parent_id" = page."id" ORDER BY hero."_order" LIMIT 1
    ));
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_year_color_end";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_year_color_start";
    ALTER TABLE "_pages_v" DROP COLUMN IF EXISTS "version_initial_background_color";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "year_color_end";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "year_color_start";
    ALTER TABLE "pages" DROP COLUMN IF EXISTS "initial_background_color";
  `)
}
