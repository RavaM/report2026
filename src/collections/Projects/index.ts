import { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { projectSectionFields } from './sectionFields'
import { revalidateProject, revalidateProjectDelete } from './hooks/revalidateProject'

export const Projects: CollectionConfig = {
  slug: 'projects',
  orderable: true,
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', '_status', 'sectionCount', 'updatedAt'],
  },
  fields: [
    ...projectSectionFields(),
    {
      name: 'sectionCount',
      label: 'Sections',
      type: 'ui',
      admin: {
        disableListColumn: false,
        condition: () => false,
        components: {
          Cell: '@/components/admin/ProjectSectionsCell',
        },
      },
    },
    {
      name: 'additionalSections',
      dbName: 'project_sections',
      label: 'Additional sections',
      type: 'array',
      labels: {
        singular: 'Section',
        plural: 'Sections',
      },
      admin: {
        initCollapsed: true,
        description:
          'Optional continuations shown after the main section, in this order. Drag rows to reorder them. Each section has its own content and colors.',
      },
      fields: projectSectionFields(),
    },
  ],
  hooks: {
    afterChange: [revalidateProject],
    afterDelete: [revalidateProjectDelete],
  },
  versions: {
    drafts: true,
  },
}
