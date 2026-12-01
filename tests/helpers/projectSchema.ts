import type { Field, FlattenedField, Payload, SanitizedConfig } from 'payload'
import type { PostgresAdapter } from '@payloadcms/db-postgres'

// Build the real adapter schema without connecting or pushing DDL.
export async function offlineSchema(config: SanitizedConfig) {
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

function withoutFields<T extends Field | FlattenedField>(fields: T[], names: string[]): T[] {
  return fields
    .filter((field) => !('name' in field && names.includes(field.name)))
    .map((field) => ({
      ...field,
      ...('fields' in field ? { fields: withoutFields(field.fields, names) } : {}),
      ...(field.type === 'tabs'
        ? { tabs: field.tabs.map((tab) => ({ ...tab, fields: withoutFields(tab.fields, names) })) }
        : {}),
      ...('flattenedFields' in field && Array.isArray(field.flattenedFields)
        ? { flattenedFields: withoutFields(field.flattenedFields, names) }
        : {}),
    }))
}

// Reconstruct earlier project schemas for historical migration tests.
export function withoutProjectFields(config: SanitizedConfig, names: string[]): SanitizedConfig {
  return {
    ...config,
    collections: config.collections.map((collection) =>
      collection.slug === 'projects'
        ? {
            ...collection,
            fields: withoutFields(collection.fields, names),
            flattenedFields: withoutFields(collection.flattenedFields, names),
          }
        : collection,
    ),
  }
}

export function withoutProjectColorOverrides(config: SanitizedConfig): SanitizedConfig {
  return withoutProjectFields(config, ['serviceColor', 'buttonColor', 'buttonTextColor'])
}
