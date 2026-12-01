import { describe, expect, it, vi } from 'vitest'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261201_170000_project_spoiler_text_theme'
import { offlineSchema, withoutProjectFields } from '../helpers/projectSchema'

describe('spoiler text theme migration', () => {
  it('only adds four theme columns and enums, preserving the existing light theme', async () => {
    const config = await configPromise
    const before = await offlineSchema(withoutProjectFields(config, ['textTheme']))
    const after = await offlineSchema(config)
    const { generateDrizzleJson, generateMigration } = after.requireDrizzleKit()
    // Reconstruct this historical migration's original light default.
    // The following migration changes only the defaults to dark.
    const snapshot = generateDrizzleJson(after.schema)
    for (const tableName of Object.keys(snapshot.tables)) {
      const table = snapshot.tables[tableName]
      for (const columnName of Object.keys(table.columns)) {
        const column = table.columns[columnName]
        if (column.name.endsWith('spoiler_text_theme')) column.default = "'light'"
      }
    }
    const statements = await generateMigration(generateDrizzleJson(before.schema), snapshot)
    expect(statements).toHaveLength(8)
    expect(statements.filter((statement) => statement.startsWith('CREATE TYPE '))).toHaveLength(4)
    const columns = statements.filter((statement) => statement.startsWith('ALTER TABLE '))
    expect(columns).toHaveLength(4)
    columns.forEach((statement) => expect(statement).toMatch(/ ADD COLUMN .+ DEFAULT 'light';$/))

    const execute = vi.fn()
    await up({ db: { execute } } as unknown as MigrateUpArgs)
    const sql = new PgDialect().sqlToQuery(execute.mock.calls[0][0]).sql
    const normalize = (value: string) =>
      value
        .replace(
          /DO \$\$ BEGIN\s*(CREATE TYPE [^;]+;)\s*EXCEPTION WHEN duplicate_object THEN NULL;\s*END; \$\$;/g,
          '$1',
        )
        .replace(/IF NOT EXISTS /g, '')
        .replace(/\s+/g, ' ')
        .trim()
    expect(normalize(sql)).toBe(normalize(statements.join('\n')))
  })
})
