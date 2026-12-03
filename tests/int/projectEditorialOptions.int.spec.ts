import { createElement } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { validations } from 'payload'
import { projectSectionFields } from '@/collections/Projects/sectionFields'
import configPromise from '@/payload.config'
import Project from '@/components/Project'
import styles from '@/components/Project/Project.module.scss'
import { projectToProps } from '@/blocks/ProjectsList/projectToProps'

vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: vi.fn(), inView: false }),
}))
vi.mock('@/components/Media', () => ({
  default: ({ url, alt }: { url: string; alt: string }) => createElement('img', { src: url, alt }),
}))
afterEach(cleanup)

const text = {
  root: {
    type: 'root',
    version: 1,
    direction: null,
    format: '' as const,
    indent: 0,
    children: [
      {
        type: 'paragraph',
        version: 1,
        children: [{ type: 'text', version: 1, text: 'Prossimi sviluppi' }],
      },
    ],
  },
}
const base = { title: 'Progetto', color: '#E9F5D9', textColor: '#202123', ctas: [] }
const media = { id: 1, url: '/image.jpg', createdAt: '', updatedAt: '' }

describe('project editorial options', () => {
  it.each([false, true])(
    'shows appearance controls only for the main section (inherited: %s)',
    (inheritAppearance) => {
      const fields = projectSectionFields({ inheritAppearance })
      const appearance = fields.find(
        (field) => field.type === 'collapsible' && field.label === 'Aspetto',
      )!
      const content = fields.find(
        (field) => field.type === 'collapsible' && field.label === 'Contenuti',
      )!
      if (content.type !== 'collapsible') throw new Error('Missing content panel')
      const buttons = content.fields.find((field) => 'name' in field && field.name === 'ctas')!
      if (buttons.type !== 'array') throw new Error('Missing buttons')
      const colors = buttons.fields.find((field) => field.type === 'collapsible')!
      for (const panel of [appearance, colors]) {
        expect(
          panel.admin?.condition?.(
            {},
            {},
            { user: null, blockData: {}, operation: 'update', path: [] },
          ),
        ).toBe(!inheritAppearance)
      }
    },
  )

  it('also defaults to dark spoiler text for callers without CMS mapping', () => {
    const { getByText } = render(
      createElement(Project, {
        ...base,
        spoiler: { image: '/preview.jpg', text: 'Prossimi sviluppi' },
      }),
    )
    expect(
      getByText('Nel 2027').closest(`.${styles.spoiler}`)?.classList.contains(styles.dark),
    ).toBe(true)
  })
  it.each([undefined, null, 'light', 'dark'] as const)(
    'uses the selected spoiler text theme (%s) and the fixed 2027 heading',
    (textTheme) => {
      const { getByText } = render(
        createElement(
          Project,
          projectToProps({
            ...base,
            spoiler: { image: media, text, textTheme },
          }),
        ),
      )
      const heading = getByText('Nel 2027')
      expect(heading.closest(`.${styles.spoiler}`)?.classList.contains(styles.dark)).toBe(
        textTheme !== 'light',
      )
    },
  )

  it('uses individual media descriptions, falling back to the project title for blank alt text', () => {
    const { getByRole } = render(
      createElement(
        Project,
        projectToProps({
          ...base,
          gallery: [
            { ...media, alt: 'Vista del sito' },
            { ...media, id: 2, alt: '  ' },
          ],
          spoiler: { image: { ...media, id: 3, alt: 'Anteprima del nuovo sito' }, text },
        }),
      ),
    )
    expect(getByRole('img', { name: 'Vista del sito' })).toBeDefined()
    expect(getByRole('img', { name: 'Progetto' })).toBeDefined()
    expect(getByRole('img', { name: 'Anteprima del nuovo sito' })).toBeDefined()
  })

  it('accepts any number of buttons in both main sections and continuations, retaining required row fields', async () => {
    const config = await configPromise
    const projects = config.collections.find((collection) => collection.slug === 'projects')!
    const sections = projects.flattenedFields.find((field) => field.name === 'additionalSections')!
    if (sections.type !== 'array') throw new Error('Sections must remain an array')
    for (const fields of [projects.flattenedFields, sections.flattenedFields]) {
      const buttons = fields.find((field) => field.name === 'ctas')!
      if (buttons.type !== 'array') throw new Error('Buttons must remain an array')
      const options = { ...buttons, req: { t: (key: string) => key } } as unknown as Parameters<
        typeof validations.array
      >[1]
      for (const count of [0, 1, 2, 3, 10, 50]) {
        expect(
          await validations.array(
            Array.from({ length: count }, () => ({})),
            options,
          ),
        ).toBe(true)
      }
      for (const name of ['label', 'url']) {
        const field = buttons.flattenedFields.find((field) => field.name === name)
        if (field?.type !== 'text')
          throw new Error('Button labels and URLs must remain text fields')
        expect(field.required).toBe(true)
      }
    }
  })

  it.each([{ ctas: undefined }, { ctas: null }, { ctas: [] }])(
    'renders no links when buttons are omitted ($ctas)',
    ({ ctas }) => {
      const { queryByRole } = render(createElement(Project, projectToProps({ ...base, ctas })))
      expect(queryByRole('link')).toBeNull()
    },
  )
})
