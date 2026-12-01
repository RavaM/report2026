import { describe, expect, it, vi } from 'vitest'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261201_140000_project_color_overrides'
import {
  offlineSchema,
  withoutProjectColorOverrides,
  withoutProjectFields,
} from '../helpers/projectSchema'

describe('project color migration', () => {
  it('only adds nullable columns and matches the current Payload schema', async () => {
    const config = withoutProjectFields(await configPromise, ['galleryCaption', 'textTheme'])
    const before = await offlineSchema(withoutProjectColorOverrides(config))
    const after = await offlineSchema(config)
    const { generateDrizzleJson, generateMigration } = after.requireDrizzleKit()
    const oldSnapshot = generateDrizzleJson(before.schema)
    const newSnapshot = generateDrizzleJson(after.schema)
    expect(Object.keys(newSnapshot.tables)).toEqual(Object.keys(oldSnapshot.tables))
    const statements = await generateMigration(oldSnapshot, newSnapshot)
    expect(statements).toHaveLength(12)
    statements.forEach((statement) =>
      expect(statement).toMatch(/^ALTER TABLE ".+" ADD COLUMN ".+" varchar;$/),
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
