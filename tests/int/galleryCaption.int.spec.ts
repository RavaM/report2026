import { createElement } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Project from '@/components/Project'
import { projectToProps } from '@/blocks/ProjectsList/projectToProps'
import richTextStyles from '@/components/RichText/RichText.module.scss'

vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: vi.fn(), inView: false }),
}))
afterEach(cleanup)

const project = {
  title: 'Editorial design',
  color: '#012C6D',
  textColor: '#FFFFFF',
  ctas: [],
}
const caption = {
  root: {
    type: 'root',
    direction: null,
    format: '' as const,
    indent: 0,
    version: 1,
    children: [
      {
        type: 'paragraph',
        version: 1,
        direction: null,
        format: '',
        indent: 0,
        children: [
          { type: 'text', text: 'Illustrazioni di ', format: 0, version: 1 },
          {
            type: 'link',
            version: 3,
            direction: null,
            format: '',
            indent: 0,
            fields: { linkType: 'custom', url: 'https://francescofidani.com', newTab: true },
            children: [{ type: 'text', text: 'Francesco Fidani', format: 1, version: 1 }],
          },
        ],
      },
    ],
  },
}

describe('gallery captions', () => {
  it('keeps caption link styling separate from the report links in spoiler rich text', () => {
    const { getAllByRole } = render(
      createElement(
        Project,
        projectToProps({
          ...project,
          galleryCaption: caption,
          spoiler: {
            image: { id: 1, url: '/preview.jpg', createdAt: '', updatedAt: '' },
            text: caption,
          },
        }),
      ),
    )
    const [credit, spoilerLink] = getAllByRole('link', { name: 'Francesco Fidani' })
    expect(
      credit.closest('.payload-richtext')?.classList.contains(richTextStyles.reportLinks),
    ).toBe(false)
    expect(
      spoilerLink.closest('.payload-richtext')?.classList.contains(richTextStyles.reportLinks),
    ).toBe(true)
    expect(spoilerLink.getAttribute('href')).toBe('https://francescofidani.com')
  })

  it('supports same-page anchors in the spoiler rich text', () => {
    const anchorText = {
      root: {
        ...caption.root,
        children: [
          {
            type: 'paragraph',
            version: 1,
            children: [
              {
                type: 'link',
                version: 3,
                fields: { linkType: 'custom', url: '#outro', newTab: false },
                children: [{ type: 'text', version: 1, text: 'Vai agli auguri', format: 0 }],
              },
            ],
          },
        ],
      },
    }
    const { getByRole } = render(
      createElement(
        Project,
        projectToProps({
          ...project,
          spoiler: {
            image: { id: 1, url: '/preview.jpg', createdAt: '', updatedAt: '' },
            text: anchorText,
          },
        }),
      ),
    )
    const link = getByRole('link', { name: 'Vai agli auguri' })
    expect(link.getAttribute('href')).toBe('#outro')
    expect(link.getAttribute('target')).toBeNull()
    expect(link.closest('.payload-richtext')?.classList.contains(richTextStyles.reportLinks)).toBe(
      true,
    )
  })
  it('renders formatted CMS text and links without nesting paragraphs', () => {
    const { getByRole, getByText, container } = render(
      createElement(
        Project,
        projectToProps({
          ...project,
          galleryCaption: caption,
        }),
      ),
    )
    expect(getByText(/Illustrazioni di/)).toBeDefined()
    const link = getByRole('link', { name: 'Francesco Fidani' })
    expect(link.getAttribute('href')).toBe('https://francescofidani.com')
    expect(link.getAttribute('target')).toBe('_blank')
    expect(link.querySelector('strong')).not.toBeNull()
    expect(container.querySelector('p p')).toBeNull()
  })

  it.each([
    undefined,
    null,
    { root: { ...caption.root, children: [] } },
    {
      root: { ...caption.root, children: [{ type: 'paragraph', version: 1, children: [] }] },
    },
  ])('omits missing or cleared captions (%s)', (galleryCaption) => {
    expect(projectToProps({ ...project, galleryCaption }).galleryCaption).toBeUndefined()
  })

  it('preserves captions supplied by the existing hardcoded pages', () => {
    const { getByText } = render(
      createElement(Project, {
        ...project,
        galleryCaption: 'Legacy caption',
      }),
    )
    expect(getByText('Legacy caption')).toBeDefined()
  })
})
