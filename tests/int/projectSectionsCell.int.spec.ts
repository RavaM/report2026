import { describe, expect, it } from 'vitest'
import { renderToStaticMarkup } from 'react-dom/server'
import { createElement } from 'react'
import ProjectSectionsCell from '@/components/admin/ProjectSectionsCell'

describe('project sections list column', () => {
  it.each([undefined, null, []])(
    'counts the main section when additional sections are %s',
    (additionalSections) => {
      expect(
        renderToStaticMarkup(
          createElement(ProjectSectionsCell, {
            rowData: { additionalSections },
          }),
        ),
      ).toBe('<span>1</span>')
    },
  )

  it('includes the main section in the total', () => {
    const section = { title: 'Continuation', color: '#000000', textColor: '#FFFFFF', ctas: [] }
    expect(
      renderToStaticMarkup(
        createElement(ProjectSectionsCell, {
          rowData: { additionalSections: [section, section] },
        }),
      ),
    ).toBe('<span>3</span>')
  })
})
