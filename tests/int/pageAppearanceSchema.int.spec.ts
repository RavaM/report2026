import { describe, expect, it, vi } from 'vitest'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261203_120000_page_appearance_controls'
import { offlineSchema } from '../helpers/projectSchema'

describe('page appearance controls migration', () => {
  it('only adds the page and version columns required by Payload, retaining all Hero fields', async () => {
    const config = await configPromise
    const names = ['initialBackgroundColor', 'yearColorStart', 'yearColorEnd']
    const previousConfig = {
      ...config,
      collections: config.collections.map((collection) =>
        collection.slug === 'pages'
          ? {
              ...collection,
              fields: collection.fields.filter(
                (field) => !('name' in field && names.includes(field.name)),
              ),
              flattenedFields: collection.flattenedFields.filter(
                (field) => !names.includes(field.name),
              ),
            }
          : collection,
      ),
    }
    const before = await offlineSchema(previousConfig)
    const after = await offlineSchema(config)
    const { generateDrizzleJson, generateMigration } = after.requireDrizzleKit()
    const oldSnapshot = generateDrizzleJson(before.schema)
    const newSnapshot = generateDrizzleJson(after.schema)
    const statements = await generateMigration(oldSnapshot, newSnapshot)
    expect(statements).toHaveLength(6)
    expect(Object.keys(newSnapshot.tables)).toEqual(Object.keys(oldSnapshot.tables))
    for (const [name, table] of Object.entries(oldSnapshot.tables)) {
      if (!['public.pages', 'public._pages_v'].includes(name)) {
        expect(newSnapshot.tables[name]).toEqual(table)
      }
    }
    const execute = vi.fn()
    await up({ db: { execute } } as unknown as MigrateUpArgs)
    const ddl = new PgDialect().sqlToQuery(execute.mock.calls[0][0]).sql
    const normalize = (value: string) =>
      value
        .replace(/IF NOT EXISTS /g, '')
        .replace(/\s+/g, ' ')
        .trim()
    expect(normalize(ddl)).toBe(normalize(statements.join('\n')))
    const backfill = new PgDialect().sqlToQuery(execute.mock.calls[1][0]).sql
    expect(backfill).toContain('UPDATE "pages"')
    expect(backfill).toContain('UPDATE "_pages_v"')
    expect(backfill.match(/ORDER BY hero\."_order" LIMIT 1/g)).toHaveLength(4)
  })
})
