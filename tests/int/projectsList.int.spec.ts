import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Project } from '@/payload-types'
import { ProjectsList } from '@/blocks/ProjectsList/Component'
import { projectToProps } from '@/blocks/ProjectsList/projectToProps'
import {
  revalidateProject,
  revalidateProjectDelete,
} from '@/collections/Projects/hooks/revalidateProject'
import { revalidatePath } from 'next/cache'

const { find } = vi.hoisted(() => ({ find: vi.fn() }))
vi.mock('next/cache', () => ({ revalidatePath: vi.fn() }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({ getPayload: vi.fn(async () => ({ find })) }))
vi.mock('@/components/Project', () => ({ default: () => null }))

const project = (id: number): Project => ({
  id,
  title: `Project ${id}`,
  color: '#B6050F',
  textColor: '#FFFFFF',
  ctas: [{ label: 'Visit', url: 'https://example.com' }],
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  _status: 'published',
})

describe('ProjectsList', () => {
  beforeEach(() => {
    find.mockReset()
    vi.mocked(revalidatePath).mockClear()
  })

  it('renders projects across all result pages using public published access', async () => {
    find.mockResolvedValueOnce({ docs: [project(1)], hasNextPage: true })
    find.mockResolvedValueOnce({ docs: [project(2)], hasNextPage: false })

    const elements = await ProjectsList({ blockType: 'projectsList' })
    expect(elements.map((element) => element.props.title)).toEqual(['Project 1', 'Project 2'])
    expect(find).toHaveBeenCalledTimes(2)
    expect(find.mock.calls[0][0]).toMatchObject({
      collection: 'projects',
      depth: 1,
      page: 1,
      sort: '_order',
      draft: false,
      overrideAccess: false,
      where: { _status: { equals: 'published' } },
    })
    expect(find.mock.calls[1][0].page).toBe(2)
  })

  it('renders no project cards when no published projects exist', async () => {
    find.mockResolvedValueOnce({ docs: [], hasNextPage: false })
    expect(await ProjectsList({ blockType: 'projectsList' })).toEqual([])
  })

  it('renders additional sections in saved order before the next project without changing the original', async () => {
    const original = project(1)
    const caption = {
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
            children: [{ type: 'text', version: 1, text: 'Crediti della sezione' }],
          },
        ],
      },
    }
    const doc = {
      ...original,
      additionalSections: [
        {
          ...project(10),
          id: 'section-b',
          title: original.title,
          color: '#012C6D',
          serviceColor: '#36791B',
          galleryCaption: caption,
          ctas: [{ label: 'Visit', url: '/section', buttonColor: '#99D212' }],
        },
        { ...project(11), id: 'section-a', title: 'Second continuation', ctas: [] },
      ],
    }
    const before = structuredClone(doc)
    find.mockResolvedValueOnce({ docs: [doc, project(2)], hasNextPage: false })

    const elements = await ProjectsList({ blockType: 'projectsList' })
    expect(elements.map((element) => element.props.title)).toEqual([
      'Project 1',
      'Project 1',
      'Second continuation',
      'Project 2',
    ])
    expect(elements.map((element) => Boolean(element.props.isContinue))).toEqual([
      false,
      true,
      true,
      false,
    ])
    expect(elements[1].props.color).toBe(original.color)
    expect(elements[1].props.textColor).toBe(original.textColor)
    expect(elements[1].props.serviceColor).toBeUndefined()
    expect(elements[1].props.galleryCaption).toEqual(caption)
    expect(elements[0].props.galleryCaption).toBeUndefined()
    expect(elements[1].props.cta?.buttonColor).toBeUndefined()
    expect(elements[0].props.serviceColor).toBeUndefined()
    expect(elements[2].props.cta).toBeUndefined()
    expect(new Set(elements.map((element) => element.props.headingId)).size).toBe(4)
    expect(doc).toEqual(before)
  })

  it('keeps projects with an empty sections list as a single main section', async () => {
    find.mockResolvedValueOnce({
      docs: [{ ...project(1), additionalSections: [] }],
      hasNextPage: false,
    })
    const elements = await ProjectsList({ blockType: 'projectsList' })
    expect(elements).toHaveLength(1)
    expect(elements[0].props).toMatchObject(projectToProps(project(1)))
    expect(elements[0].props.isContinue).toBeFalsy()
  })

  it('maps populated services and media, skips unresolved IDs, and hides empty quotes', () => {
    const doc: Project = {
      ...project(1),
      services: [99, { id: 2, title: 'Design', createdAt: '', updatedAt: '' }],
      gallery: [
        99,
        { id: 3, url: '/video.mp4', mimeType: 'video/mp4', createdAt: '', updatedAt: '' },
      ],
      quote: { text: '  ' },
      spoiler: { image: 99, text: null },
    }
    const props = projectToProps(doc)
    expect(props.services).toEqual(['Design'])
    expect(props.gallery).toEqual([{ url: '/video.mp4', type: 'video', width: 800, height: 600 }])
    expect(props.quote).toBeUndefined()
    expect(props.spoiler).toBeUndefined()
    expect(props.cta).toEqual({ url: 'https://example.com', cta: 'Visit' })
  })
  it('maps populated spoiler media with fallback video dimensions', () => {
    const text = {
      root: {
        type: 'root',
        children: [],
        direction: null,
        format: '' as const,
        indent: 0,
        version: 1,
      },
    }
    const props = projectToProps({
      ...project(1),
      spoiler: {
        image: { id: 3, url: '/spoiler.mp4', mimeType: 'video/mp4', createdAt: '', updatedAt: '' },
        text,
        width: 700,
        height: 500,
      },
    })
    expect(props.spoiler).toEqual({
      image: '/spoiler.mp4',
      textTheme: 'dark',
      type: 'video',
      text,
      width: 700,
      height: 500,
    })
  })

  it('maps the spoiler pill only when enabled and uses a default label when empty', () => {
    expect(
      projectToProps({
        ...project(1),
        spoilerShowPill: true,
        spoilerPillText: '  ',
      }).spoilerPillText,
    ).toBe('SPOILER 2026')

    expect(
      projectToProps({
        ...project(1),
        spoilerShowPill: true,
        spoilerPillText: 'Coming soon',
      }).spoilerPillText,
    ).toBe('Coming soon')

    expect(
      projectToProps({
        ...project(1),
        spoilerShowPill: false,
        spoilerPillText: 'Hidden',
      }).spoilerPillText,
    ).toBeUndefined()
  })

  it('revalidates every page when a published project is unpublished', () => {
    const doc = { ...project(1), _status: 'draft' as const }
    revalidateProject({ doc, previousDoc: project(1), req: { context: {} } } as Parameters<
      typeof revalidateProject
    >[0])
    expect(revalidatePath).toHaveBeenCalledWith('/', 'layout')
  })

  it('respects the revalidation opt-out when projects are deleted', () => {
    revalidateProjectDelete({
      doc: project(1),
      req: { context: { disableRevalidate: true } },
    } as unknown as Parameters<typeof revalidateProjectDelete>[0])
    expect(revalidatePath).not.toHaveBeenCalled()
  })
})
