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

function withoutOverrides<T extends Field | FlattenedField>(fields: T[]): T[] {
  return fields
    .filter(
      (field) =>
        !(
          'name' in field && ['serviceColor', 'buttonColor', 'buttonTextColor'].includes(field.name)
        ),
    )
    .map((field) => ({
      ...field,
      ...('fields' in field ? { fields: withoutOverrides(field.fields) } : {}),
      ...(field.type === 'tabs'
        ? { tabs: field.tabs.map((tab) => ({ ...tab, fields: withoutOverrides(tab.fields) })) }
        : {}),
      ...('flattenedFields' in field && Array.isArray(field.flattenedFields)
        ? { flattenedFields: withoutOverrides(field.flattenedFields) }
        : {}),
    }))
}

// Reconstruct the schema before color overrides for historical migration tests.
export function withoutProjectColorOverrides(config: SanitizedConfig): SanitizedConfig {
  return {
    ...config,
    collections: config.collections.map((collection) =>
      collection.slug === 'projects'
        ? {
            ...collection,
            fields: withoutOverrides(collection.fields),
            flattenedFields: withoutOverrides(collection.flattenedFields),
          }
        : collection,
    ),
  }
}
