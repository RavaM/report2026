import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'
import { generateNKeysBetween } from 'payload/shared'

export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
    ALTER TABLE "projects" ADD COLUMN IF NOT EXISTS "_order" varchar;
    ALTER TABLE "_projects_v" ADD COLUMN IF NOT EXISTS "version__order" varchar;
    CREATE INDEX IF NOT EXISTS "projects_order_idx" ON "projects" USING btree ("_order");
    CREATE INDEX IF NOT EXISTS "_projects_v_version_order_idx" ON "_projects_v" USING btree ("version__order");
  `)

  const { rows: projects } = await db.execute(sql`
    SELECT "id" FROM "projects" ORDER BY "created_at" ASC, "id" ASC
  `)
  const orderKeys = generateNKeysBetween(null, null, projects.length)

  for (const [index, project] of projects.entries()) {
    await db.execute(sql`
      UPDATE "projects" SET "_order" = ${orderKeys[index]} WHERE "id" = ${project.id}
    `)
  }

  await db.execute(sql`
    UPDATE "_projects_v" AS versions
    SET "version__order" = projects."_order"
    FROM "projects"
    WHERE versions."parent_id" = projects."id"
      AND versions."version__order" IS NULL
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
    DROP INDEX IF EXISTS "_projects_v_version_order_idx";
    DROP INDEX IF EXISTS "projects_order_idx";
    ALTER TABLE "_projects_v" DROP COLUMN IF EXISTS "version__order";
    ALTER TABLE "projects" DROP COLUMN IF EXISTS "_order";
  `)
}
