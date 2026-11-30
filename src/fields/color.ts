import type { TextField } from 'payload'

export const colorField = ({
  name,
  label,
  defaultValue,
}: {
  name: string
  label: string
  defaultValue: string
}): TextField => ({
  name,
  label,
  type: 'text',
  defaultValue,
  validate: (value) => !value || /^#[0-9a-f]{6}$/i.test(value) || 'Enter a color like #5043FC',
  admin: {
    description: `Leave empty to use ${defaultValue}.`,
    components: {
      Field: '@/components/admin/ColorPicker',
    },
  },
})
