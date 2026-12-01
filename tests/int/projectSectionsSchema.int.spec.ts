import { describe, expect, it, vi } from 'vitest'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261201_130000_project_sections'
import {
  offlineSchema,
  withoutProjectColorOverrides,
  withoutProjectFields,
} from '../helpers/projectSchema'

describe('project sections migration', () => {
  it('matches the Payload schema diff and leaves every existing table unchanged', async () => {
    const config = withoutProjectColorOverrides(
      withoutProjectFields(await configPromise, ['galleryCaption', 'textTheme']),
    )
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
    // Editor layout can reorder columns without changing their definitions.
    // Compare every name, type, default and constraint independently of that order.
    const normalize = (sql: string) =>
      sql
        .replace(
          /CREATE TABLE ("[^"]+") \(\s*([\s\S]*?)\s*\);/g,
          (_match, name: string, columns: string) =>
            `CREATE TABLE ${name} (${columns
              .split(/,\s*\n/)
              .map((column) => column.trim())
              .sort()
              .join(',')});`,
        )
        .replace(/\s+/g, ' ')
        .trim()
    expect(normalize(actualSQL)).toBe(normalize(statements.join('\n')))
  })
})
