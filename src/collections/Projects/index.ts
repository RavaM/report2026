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
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Sezione principale',
          admin: {
            description:
              'Compila contenuti e gallery. Apri gli altri gruppi per personalizzare l’aspetto o aggiungere elementi facoltativi.',
          },
          fields: projectSectionFields(),
        },
        {
          label: 'Sezioni aggiuntive',
          fields: [
            {
              name: 'additionalSections',
              dbName: 'project_sections',
              label: 'Sezioni aggiuntive',
              type: 'array',
              labels: { singular: 'Sezione', plural: 'Sezioni' },
              admin: {
                initCollapsed: true,
                description:
                  'Facoltative: vengono mostrate dopo la sezione principale. Trascina le righe per riordinarle. Ogni sezione eredita i colori e gli stili dei pulsanti dalla sezione principale.',
                components: {
                  RowLabel: '@/components/admin/ProjectSectionRowLabel',
                },
              },
              fields: projectSectionFields({ inheritAppearance: true }),
            },
          ],
        },
      ],
    },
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
  ],
  hooks: {
    afterChange: [revalidateProject],
    afterDelete: [revalidateProjectDelete],
  },
  versions: {
    drafts: true,
  },
}
