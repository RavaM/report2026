import type { TextField } from 'payload'

export const colorField = ({
  name,
  label,
  defaultValue,
  description,
}: {
  name: string
  label: string
  defaultValue?: string
  description?: string
}): TextField => ({
  name,
  label,
  type: 'text',
  defaultValue,
  validate: (value) => !value || /^#[0-9a-f]{6}$/i.test(value) || 'Enter a color like #5043FC',
  admin: {
    description:
      description ??
      (defaultValue
        ? `Leave empty to use ${defaultValue}.`
        : 'Leave empty to use the default color.'),
    components: {
      Field: '@/components/admin/ColorPicker',
    },
  },
})
