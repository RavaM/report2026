import type { CollectionConfig } from 'payload'

import { authenticated } from '../../access/authenticated'
import { authenticatedOrPublished } from '../../access/authenticatedOrPublished'
import { Hero } from '@/blocks/Hero/config'
import { Intro } from '@/blocks/Intro/config'
import { ProjectsList } from '@/blocks/ProjectsList/config'
import { Outro } from '@/blocks/Outro/config'
import { slugField } from 'payload'
import { colorField } from '@/fields/color'
import { populatePublishedAt } from '../../hooks/populatePublishedAt'
import { generatePreviewPath } from '../../utilities/generatePreviewPath'
import { revalidateDelete, revalidatePage } from './hooks/revalidatePage'

import {
  MetaDescriptionField,
  MetaImageField,
  MetaTitleField,
  OverviewField,
  PreviewField,
} from '@payloadcms/plugin-seo/fields'

export const Pages: CollectionConfig<'pages'> = {
  slug: 'pages',
  access: {
    create: authenticated,
    delete: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
  },
  // This config controls what's populated by default when a page is referenced
  // https://payloadcms.com/docs/queries/select#defaultpopulate-collection-config-property
  // Type safe if the collection slug generic is passed to `CollectionConfig` - `CollectionConfig<'pages'>
  defaultPopulate: {
    title: true,
    slug: true,
  },
  admin: {
    defaultColumns: ['title', 'slug', 'updatedAt'],
    livePreview: {
      url: ({ data, req }) =>
        generatePreviewPath({
          slug: data?.slug,
          collection: 'pages',
          req,
        }),
    },
    preview: (data, { req }) =>
      generatePreviewPath({
        slug: data?.slug as string,
        collection: 'pages',
        req,
      }),
    useAsTitle: 'title',
  },
  fields: [
    {
      name: 'title',
      type: 'text',
      required: true,
    },
    {
      type: 'tabs',
      tabs: [
        {
          fields: [
            {
              name: 'layout',
              type: 'blocks',
              blocks: [Hero, Intro, ProjectsList, Outro],
              required: true,
              admin: {
                initCollapsed: true,
              },
            },
          ],
          label: 'Content',
        },
        {
          label: 'Appearance',
          fields: [
            {
              type: 'collapsible',
              label: 'Background',
              admin: { initCollapsed: false },
              fields: [
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'initialBackgroundColor',
                      label: 'Initial color',
                      defaultValue: '#ECFCE6',
                      description:
                        'Shown before the background transition. Leave empty to use #ECFCE6.',
                    }),
                    colorField({
                      name: 'backgroundColor',
                      label: 'Final color',
                      defaultValue: '#5043FC',
                      description:
                        'The page background after the transition. Leave empty to use #5043FC.',
                    }),
                  ],
                },
              ],
            },
            {
              type: 'collapsible',
              label: '2026 gradient',
              admin: { initCollapsed: false },
              fields: [
                {
                  type: 'row',
                  fields: [
                    colorField({
                      name: 'yearColorStart',
                      label: 'Start color',
                      description:
                        'Leave empty to keep the existing Hero color, or #BFEBFD for a new Hero.',
                    }),
                    colorField({
                      name: 'yearColorEnd',
                      label: 'End color',
                      description:
                        'Leave empty to keep the existing Hero color, or #D3CFFD for a new Hero.',
                    }),
                  ],
                },
              ],
            },
          ],
        },
        {
          name: 'meta',
          label: 'SEO',
          fields: [
            OverviewField({
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
              imagePath: 'meta.image',
            }),
            MetaTitleField({
              hasGenerateFn: true,
            }),
            MetaImageField({
              relationTo: 'media',
            }),

            MetaDescriptionField({}),
            PreviewField({
              // if the `generateUrl` function is configured
              hasGenerateFn: true,

              // field paths to match the target field for data
              titlePath: 'meta.title',
              descriptionPath: 'meta.description',
            }),
          ],
        },
      ],
    },
    {
      name: 'publishedAt',
      type: 'date',
      admin: {
        position: 'sidebar',
      },
    },
    slugField(),
  ],
  hooks: {
    afterChange: [revalidatePage],
    beforeChange: [populatePublishedAt],
    afterDelete: [revalidateDelete],
  },
  versions: {
    drafts: {
      autosave: {
        interval: 100, // We set this interval for optimal live preview
      },
      schedulePublish: true,
    },
    maxPerDoc: 50,
  },
}
