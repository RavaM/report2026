import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import ProjectSectionRowLabel from '@/components/admin/ProjectSectionRowLabel'

const state = vi.hoisted(() => ({ data: {} as { title?: string | null }, rowNumber: 0 }))
vi.mock('@payloadcms/ui', () => ({ useRowLabel: () => state }))

describe('project section row labels', () => {
  it('shows the section title while editing', () => {
    state.data = { title: '  Un Anno di Tendenze  ' }
    expect(renderToStaticMarkup(createElement(ProjectSectionRowLabel))).toContain(
      'Un Anno di Tendenze',
    )
  })

  it.each([undefined, null, '', '  '])(
    'uses a numbered label for an untitled section (%s)',
    (title) => {
      state.data = { title }
      state.rowNumber = 2
      expect(renderToStaticMarkup(createElement(ProjectSectionRowLabel))).toContain('Sezione 3')
    },
  )
})
