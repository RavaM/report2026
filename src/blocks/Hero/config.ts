import { Block } from 'payload'
import { colorField } from '@/fields/color'

export const Hero: Block = {
  slug: 'hero',
  interfaceName: 'HeroBlock',
  fields: [
    {
      name: 'text',
      type: 'text',
    },
    {
      type: 'row',
      // Retain saved colors as fallbacks; page Appearance now owns these controls.
      admin: { condition: () => false },
      fields: [
        colorField({
          name: 'yearColorStart',
          label: 'Year gradient start color',
          defaultValue: '#BFEBFD',
        }),
        colorField({
          name: 'yearColorEnd',
          label: 'Year gradient end color',
          defaultValue: '#D3CFFD',
        }),
      ],
    },
  ],
}
