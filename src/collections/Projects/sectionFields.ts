import type { Field } from 'payload'
import { FixedToolbarFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { colorField } from '@/fields/color'

// Unnamed layout fields preserve the stored paths of the main section and continuations.
export const projectSectionFields = ({ inheritAppearance = false } = {}): Field[] => [
  {
    type: 'collapsible',
    label: 'Contenuti',
    admin: { initCollapsed: false },
    fields: [
      {
        name: 'title',
        label: 'Titolo',
        type: 'text',
        required: true,
      },
      {
        name: 'description',
        label: 'Descrizione',
        type: 'richText',
        editor: lexicalEditor({
          features: ({ rootFeatures }) => {
            return [...rootFeatures, FixedToolbarFeature()]
          },
        }),
      },
      {
        name: 'services',
        label: 'Servizi',
        type: 'relationship',
        relationTo: 'services',
        hasMany: true,
        admin: {
          components: {
            Field: '@/components/admin/ServicesCheckboxes',
          },
        },
      },
      {
        name: 'ctas',
        label: 'Pulsanti',
        type: 'array',
        minRows: 0,
        labels: {
          singular: 'Pulsante',
          plural: 'Pulsanti',
        },
        admin: {
          description:
            'Facoltativi: aggiungi tutti i pulsanti che desideri. Il primo è pieno, i successivi sono ghost (link sottolineati). Trascina le righe per cambiarne l’ordine.',
        },
        fields: [
          {
            name: 'label',
            label: 'Testo del pulsante',
            type: 'text',
            required: true,
          },
          {
            name: 'url',
            label: 'URL',
            type: 'text',
            required: true,
            admin: {
              placeholder: 'https://…',
              description:
                'Puoi usare un indirizzo web, un percorso interno come /contatti o un link email come mailto:info@example.com.',
            },
          },
          {
            type: 'collapsible',
            label: 'Colori personalizzati',
            admin: { initCollapsed: true, condition: () => !inheritAppearance },
            fields: [
              colorField({
                name: 'buttonColor',
                label: 'Colore di sfondo / sottolineatura',
                description:
                  'Lascia vuoto per mantenere il colore predefinito. Cambia lo sfondo del primo pulsante o la sottolineatura dei successivi.',
              }),
              colorField({
                name: 'buttonTextColor',
                label: 'Colore del testo del pulsante',
                description: 'Lascia vuoto per mantenere il colore predefinito del testo.',
              }),
            ],
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Gallery',
    admin: { initCollapsed: false },
    fields: [
      {
        name: 'gallery',
        label: 'Immagini e video',
        type: 'upload',
        relationTo: 'media',
        hasMany: true,
        admin: {
          description:
            'Immagini e video sono mostrati nell’ordine selezionato. Puoi riordinarli prima di salvare.',
        },
      },
      {
        name: 'galleryCaption',
        label: 'Didascalia della gallery — facoltativa',
        type: 'richText',
        editor: lexicalEditor({
          features: ({ rootFeatures }) => [...rootFeatures, FixedToolbarFeature()],
        }),
        admin: {
          description:
            'Testo mostrato sotto l’intera gallery, ad esempio crediti o approfondimenti. Puoi inserire grassetto e link. Lascia vuoto per non mostrarlo.',
        },
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Aspetto',
    admin: { initCollapsed: true, condition: () => !inheritAppearance },
    fields: [
      {
        name: 'color',
        label: 'Colore dello sfondo esterno',
        type: 'text',
        required: true,
        defaultValue: '#B6050F',
        validate: (value: any) =>
          /^#[0-9a-f]{6}$/i.test(value ?? '') ? true : 'Enter a color like #B6050F',
        admin: {
          description:
            'Colora lo sfondo della pagina mentre questa sezione è visibile. Il riquadro dei contenuti resta bianco.',
          components: {
            Field: '@/components/admin/ColorPicker',
          },
        },
      },
      {
        name: 'textColor',
        label: 'Colore del testo su pulsante e pill',
        type: 'text',
        required: true,
        defaultValue: '#FFFFFF',
        validate: (value: any) =>
          /^#[0-9a-f]{6}$/i.test(value ?? '') ? true : 'Enter a color like #FFFFFF',
        admin: {
          description:
            'Colore predefinito per il testo del pulsante principale e della pill Spoiler. Non modifica titolo e descrizione sul riquadro bianco.',
          components: {
            Field: '@/components/admin/ColorPicker',
          },
        },
      },
      {
        type: 'collapsible',
        label: 'Colori personalizzati',
        admin: { initCollapsed: true },
        fields: [
          colorField({
            name: 'serviceColor',
            label: 'Colore del testo dei servizi',
            description:
              'Lascia vuoto per usare il colore di sfondo della sezione. Su sfondo chiaro scegli un colore più scuro, leggibile sul riquadro bianco.',
          }),
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Citazione — facoltativa',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'quote',
        label: false,
        type: 'group',
        admin: {
          description: 'Facoltativa: lascia vuoto il testo per non mostrare la citazione.',
        },
        fields: [
          {
            name: 'text',
            label: 'Testo della citazione',
            type: 'textarea',
            admin: {
              description: 'Scrivi il testo senza virgolette: vengono aggiunte automaticamente.',
            },
          },
          {
            name: 'author',
            label: 'Autore',
            type: 'group',
            fields: [
              {
                name: 'name',
                label: 'Nome dell’autore',
                type: 'text',
              },
              {
                name: 'role',
                label: 'Ruolo dell’autore',
                type: 'text',
              },
            ],
          },
          {
            name: 'color',
            label: 'Colore del ruolo dell’autore',
            type: 'text',
            validate: (value: any) =>
              !value || /^#[0-9a-f]{6}$/i.test(value) ? true : 'Enter a color like #936D3D',
            admin: {
              description: 'Lascia vuoto per usare il colore di sfondo della sezione.',
              components: {
                Field: '@/components/admin/ColorPicker',
              },
            },
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Numeri — facoltativi',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'statistics',
        label: 'Statistiche',
        type: 'array',
        admin: {
          description:
            'Facoltative: aggiungi i risultati da evidenziare, ad esempio +300 partecipanti o 25% di crescita.',
        },
        labels: {
          singular: 'Statistica',
          plural: 'Statistiche',
        },
        fields: [
          {
            name: 'value',
            label: 'Valore',
            type: 'number',
            required: true,
          },
          {
            name: 'prefix',
            label: 'Prefisso',
            type: 'text',
            admin: {
              placeholder: '+',
            },
          },
          {
            name: 'suffix',
            label: 'Suffisso',
            type: 'text',
            admin: {
              placeholder: '%',
            },
          },
          {
            name: 'label',
            label: 'Descrizione del dato',
            type: 'text',
            required: true,
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Anticipazione “Nel 2027” — facoltativa',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'spoiler',
        label: false,
        type: 'group',
        admin: {
          description:
            'Facoltativa: aggiungi sia un file sia il testo per mostrare l’anticipazione sotto questa sezione.',
        },
        fields: [
          {
            name: 'image',
            label: 'Immagine o video',
            type: 'upload',
            relationTo: 'media',
          },
          {
            name: 'text',
            label: 'Testo dell’anticipazione',
            type: 'richText',
            editor: lexicalEditor({
              features: ({ rootFeatures }) => [...rootFeatures, FixedToolbarFeature()],
            }),
          },
          {
            name: 'textTheme',
            label: 'Colore del testo dell’anticipazione',
            type: 'select',
            defaultValue: 'dark',
            options: [
              { label: 'Chiaro — per sfondi scuri', value: 'light' },
              { label: 'Scuro — predefinito, per sfondi chiari', value: 'dark' },
            ],
            admin: {
              description:
                'Il testo è scuro per impostazione predefinita. Scegli Chiaro se lo sfondo esterno è scuro. Si applica anche al titolo “Nel 2027”.',
            },
          },
          {
            name: 'width',
            label: 'Larghezza alternativa',
            type: 'number',
            defaultValue: 500,
            min: 1,
          },
          {
            name: 'height',
            label: 'Altezza alternativa',
            type: 'number',
            defaultValue: 400,
            min: 1,
            admin: {
              description:
                'Dimensioni in pixel, usate solo quando il file non le contiene, ad esempio alcuni video. Di norma puoi lasciare i valori proposti.',
            },
          },
        ],
      },
    ],
  },
  {
    type: 'collapsible',
    label: 'Pill “Spoiler” — facoltativa',
    admin: { initCollapsed: true },
    fields: [
      {
        name: 'spoilerShowPill',
        label: 'Mostra la pill Spoiler',
        type: 'checkbox',
        defaultValue: false,
        admin: {
          description: 'Mostra la pill animata sopra il titolo di questa sezione.',
        },
      },
      {
        name: 'spoilerPillText',
        label: 'Testo della pill',
        type: 'text',
        defaultValue: 'SPOILER 2026',
        admin: {
          condition: (_, siblingData) => Boolean(siblingData?.spoilerShowPill),
          description: 'Il testo viene ripetuto nella pill animata.',
        },
      },
    ],
  },
]
