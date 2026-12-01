import { type MigrateDownArgs, type MigrateUpArgs, sql } from '@payloadcms/db-postgres'

// Generated from an offline schema diff. Existing project and version tables are unchanged.
export async function up({ db }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
CREATE TABLE "project_sections_ctas" (
	"_order" integer NOT NULL,
	"_parent_id" varchar NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"label" varchar,
	"url" varchar
);

CREATE TABLE "project_sections_statistics" (
	"_order" integer NOT NULL,
	"_parent_id" varchar NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"value" numeric,
	"prefix" varchar,
	"suffix" varchar,
	"label" varchar
);

CREATE TABLE "project_sections" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" varchar PRIMARY KEY NOT NULL,
	"spoiler_show_pill" boolean DEFAULT false,
	"spoiler_pill_text" varchar DEFAULT 'SPOILER 2026',
	"title" varchar,
	"description" jsonb,
	"color" varchar DEFAULT '#B6050F',
	"text_color" varchar DEFAULT '#FFFFFF',
	"quote_text" varchar,
	"quote_author_name" varchar,
	"quote_author_role" varchar,
	"quote_color" varchar,
	"spoiler_image_id" integer,
	"spoiler_text" jsonb,
	"spoiler_width" numeric DEFAULT 500,
	"spoiler_height" numeric DEFAULT 400
);

CREATE TABLE "_project_sections_v_ctas" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"label" varchar,
	"url" varchar,
	"_uuid" varchar
);

CREATE TABLE "_project_sections_v_statistics" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"value" numeric,
	"prefix" varchar,
	"suffix" varchar,
	"label" varchar,
	"_uuid" varchar
);

CREATE TABLE "_project_sections_v" (
	"_order" integer NOT NULL,
	"_parent_id" integer NOT NULL,
	"id" serial PRIMARY KEY NOT NULL,
	"spoiler_show_pill" boolean DEFAULT false,
	"spoiler_pill_text" varchar DEFAULT 'SPOILER 2026',
	"title" varchar,
	"description" jsonb,
	"color" varchar DEFAULT '#B6050F',
	"text_color" varchar DEFAULT '#FFFFFF',
	"quote_text" varchar,
	"quote_author_name" varchar,
	"quote_author_role" varchar,
	"quote_color" varchar,
	"spoiler_image_id" integer,
	"spoiler_text" jsonb,
	"spoiler_width" numeric DEFAULT 500,
	"spoiler_height" numeric DEFAULT 400,
	"_uuid" varchar
);

ALTER TABLE "project_sections_ctas" ADD CONSTRAINT "project_sections_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."project_sections"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "project_sections_statistics" ADD CONSTRAINT "project_sections_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."project_sections"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "project_sections" ADD CONSTRAINT "project_sections_spoiler_image_id_media_id_fk" FOREIGN KEY ("spoiler_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "project_sections" ADD CONSTRAINT "project_sections_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."projects"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_project_sections_v_ctas" ADD CONSTRAINT "_project_sections_v_ctas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_project_sections_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_project_sections_v_statistics" ADD CONSTRAINT "_project_sections_v_statistics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_project_sections_v"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "_project_sections_v" ADD CONSTRAINT "_project_sections_v_spoiler_image_id_media_id_fk" FOREIGN KEY ("spoiler_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
ALTER TABLE "_project_sections_v" ADD CONSTRAINT "_project_sections_v_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
CREATE INDEX "project_sections_ctas_order_idx" ON "project_sections_ctas" USING btree ("_order");
CREATE INDEX "project_sections_ctas_parent_id_idx" ON "project_sections_ctas" USING btree ("_parent_id");
CREATE INDEX "project_sections_statistics_order_idx" ON "project_sections_statistics" USING btree ("_order");
CREATE INDEX "project_sections_statistics_parent_id_idx" ON "project_sections_statistics" USING btree ("_parent_id");
CREATE INDEX "project_sections_order_idx" ON "project_sections" USING btree ("_order");
CREATE INDEX "project_sections_parent_id_idx" ON "project_sections" USING btree ("_parent_id");
CREATE INDEX "project_sections_spoiler_spoiler_image_idx" ON "project_sections" USING btree ("spoiler_image_id");
CREATE INDEX "_project_sections_v_ctas_order_idx" ON "_project_sections_v_ctas" USING btree ("_order");
CREATE INDEX "_project_sections_v_ctas_parent_id_idx" ON "_project_sections_v_ctas" USING btree ("_parent_id");
CREATE INDEX "_project_sections_v_statistics_order_idx" ON "_project_sections_v_statistics" USING btree ("_order");
CREATE INDEX "_project_sections_v_statistics_parent_id_idx" ON "_project_sections_v_statistics" USING btree ("_parent_id");
CREATE INDEX "_project_sections_v_order_idx" ON "_project_sections_v" USING btree ("_order");
CREATE INDEX "_project_sections_v_parent_id_idx" ON "_project_sections_v" USING btree ("_parent_id");
CREATE INDEX "_project_sections_v_spoiler_spoiler_image_idx" ON "_project_sections_v" USING btree ("spoiler_image_id");
  `)
}

export async function down({ db }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
DROP TABLE "project_sections_ctas" CASCADE;
DROP TABLE "project_sections_statistics" CASCADE;
DROP TABLE "project_sections" CASCADE;
DROP TABLE "_project_sections_v_ctas" CASCADE;
DROP TABLE "_project_sections_v_statistics" CASCADE;
DROP TABLE "_project_sections_v" CASCADE;
  `)
}
