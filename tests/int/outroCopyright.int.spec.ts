import { createElement } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Outro from '@/blocks/Outro/Component'

vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: vi.fn(), inView: false }),
}))
afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

const outro = { blockType: 'outro' as const, greeting: 'Auguri', signature: 'Il team' }

describe('report footer copyright', () => {
  it('announces the year graphic once instead of reading its separate digits', () => {
    const { getAllByRole, queryByRole } = render(createElement(Outro, outro))
    expect(getAllByRole('img')).toHaveLength(1)
    expect(getAllByRole('img')[0].getAttribute('aria-label')).toBe('Dal 2026 al 2027')
    expect(queryByRole('img', { name: 'Numero 6' })).toBeNull()
    expect(queryByRole('img', { name: 'Numero 7' })).toBeNull()
  })
  it.each([2026, 2027, 2030])('keeps the report period 2026 - 2027 when viewed in %s', (year) => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(`${year}-12-01T12:00:00Z`))
    const { getByText } = render(
      createElement(Outro, {
        ...outro,
        copyright: { startYear: 2026, company: '5A Design' },
      }),
    )
    expect(getByText(/©/).textContent).toContain('© 2026 - 2027')
  })

  it('uses 2026 as the starting year when no year is entered in the CMS', () => {
    const { getByText } = render(
      createElement(Outro, {
        ...outro,
        copyright: { company: '5A Design' },
      }),
    )
    expect(getByText(/©/).textContent).toContain('© 2026 - 2027')
  })

  it('preserves a separately configured starting year', () => {
    const { getByText } = render(
      createElement(Outro, {
        ...outro,
        copyright: { startYear: 2024, company: '5A Design' },
      }),
    )
    expect(getByText(/©/).textContent).toContain('© 2024 - 2027')
  })
})
