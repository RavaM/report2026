import { describe, expect, it, vi } from 'vitest'
import type { MigrateUpArgs } from '@payloadcms/db-postgres'
import { PgDialect } from '@payloadcms/db-postgres/drizzle/pg-core'
import configPromise from '@/payload.config'
import { up } from '@/migrations/20261201_180000_project_spoiler_dark_default'
import { offlineSchema } from '../helpers/projectSchema'

describe('dark spoiler default migration', () => {
  it('only changes defaults, preserving saved light/dark choices', async () => {
    const db = await offlineSchema(await configPromise)
    const { generateDrizzleJson, generateMigration } = db.requireDrizzleKit()
    const after = generateDrizzleJson(db.schema)
    const before = structuredClone(after)
    let columns = 0
    for (const tableName of Object.keys(before.tables)) {
      const table = before.tables[tableName]
      for (const columnName of Object.keys(table.columns)) {
        const column = table.columns[columnName]
        if (column.name.endsWith('spoiler_text_theme')) {
          expect(after.tables[tableName].columns[columnName].default).toBe("'dark'")
          column.default = "'light'"
          columns++
        }
      }
    }
    expect(columns).toBe(4)
    const statements = await generateMigration(before, after)
    expect(statements).toHaveLength(4)
    statements.forEach((statement) =>
      expect(statement).toMatch(/^ALTER TABLE ".+" ALTER COLUMN ".+" SET DEFAULT 'dark';$/),
    )
    const execute = vi.fn()
    await up({ db: { execute } } as unknown as MigrateUpArgs)
    const sql = new PgDialect().sqlToQuery(execute.mock.calls[0][0]).sql
    const normalize = (value: string) => value.replace(/\s+/g, ' ').trim()
    expect(normalize(sql)).toBe(normalize(statements.join('\n')))
  })
})
