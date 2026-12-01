import { describe, expect, it, vi } from 'vitest'
import type { Payload, SanitizedConfig } from 'payload'
import type { MigrateUpArgs, PostgresAdapter } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261201_130000_project_sections'

// Build the real adapter schema without opening a connection or pushing DDL.
async function offlineSchema(config: SanitizedConfig) {
  const payload = {
    config,
    logger: console,
    collections: Object.fromEntries(
      config.collections.map((collection) => [collection.slug, { config: collection }]),
    ),
  } as unknown as Payload
  const db = config.db.init({ payload }) as PostgresAdapter
  await db.init?.()
  return db
}

describe('project sections migration', () => {
  it('matches the Payload schema diff and leaves every existing table unchanged', async () => {
    const config = await configPromise
    const previousConfig = {
      ...config,
      collections: config.collections.map((collection) =>
        collection.slug === 'projects'
          ? {
              ...collection,
              fields: collection.fields.filter(
                (field) => !('name' in field && field.name === 'additionalSections'),
              ),
              flattenedFields: collection.flattenedFields.filter(
                (field) => field.name !== 'additionalSections',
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

    for (const [name, table] of Object.entries(oldSnapshot.tables)) {
      expect(newSnapshot.tables[name], name).toEqual(table)
    }
    expect(Object.keys(newSnapshot.tables)).toHaveLength(Object.keys(oldSnapshot.tables).length + 6)

    const statements = await generateMigration(oldSnapshot, newSnapshot)
    const execute = vi.fn()
    await up({ db: { execute } } as unknown as MigrateUpArgs)
    const actualSQL = new PgDialect().sqlToQuery(execute.mock.calls[0][0]).sql
    const normalize = (sql: string) => sql.replace(/\s+/g, ' ').trim()
    expect(normalize(actualSQL)).toBe(normalize(statements.join('\n')))
  })
})
