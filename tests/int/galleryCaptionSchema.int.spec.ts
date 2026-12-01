import { describe, expect, it, vi } from 'vitest'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261201_160000_project_gallery_caption'
import { offlineSchema, withoutProjectFields } from '../helpers/projectSchema'

describe('gallery caption migration', () => {
  it('only adds four optional JSON columns for main sections, continuations and versions', async () => {
    const config = withoutProjectFields(await configPromise, ['textTheme'])
    const before = await offlineSchema(withoutProjectFields(config, ['galleryCaption']))
    const after = await offlineSchema(config)
    const { generateDrizzleJson, generateMigration } = after.requireDrizzleKit()
    const statements = await generateMigration(
      generateDrizzleJson(before.schema),
      generateDrizzleJson(after.schema),
    )
    expect(statements).toHaveLength(4)
    statements.forEach((statement) =>
      expect(statement).toMatch(
        /^ALTER TABLE ".+" ADD COLUMN "(?:version_)?gallery_caption" jsonb;$/,
      ),
    )
    const execute = vi.fn()
    await up({ db: { execute } } as unknown as MigrateUpArgs)
    const sql = new PgDialect().sqlToQuery(execute.mock.calls[0][0]).sql
    const normalize = (value: string) =>
      value
        .replace(/IF NOT EXISTS /g, '')
        .replace(/\s+/g, ' ')
        .trim()
    expect(normalize(sql)).toBe(normalize(statements.join('\n')))
  })
})
