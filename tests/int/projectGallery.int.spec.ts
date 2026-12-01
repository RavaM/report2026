import { createElement } from 'react'
import { act, cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import ProjectGallery from '@/components/Project/ProjectGallery'

vi.mock('@/components/Media', () => ({
  default: ({ url, alt }: { url: string; alt: string }) => createElement('img', { src: url, alt }),
}))

let resize = () => {}
const disconnect = vi.fn()

beforeEach(() => {
  resize = () => {}
  disconnect.mockClear()
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        resize = () => callback([], this as unknown as ResizeObserver)
      }
      observe = vi.fn()
      disconnect = disconnect
    },
  )
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

const image = { url: '/gallery.jpg', width: 1000, height: 800, type: 'image' as const }
const dimensions = (element: HTMLElement, width: number, contentWidth: number) => {
  Object.defineProperties(element, {
    clientWidth: { configurable: true, value: width },
    scrollWidth: { configurable: true, value: contentWidth },
  })
  act(() => resize())
}

describe('keyboard access to project galleries', () => {
  it('names the gallery and adds a tab stop only while it has horizontal overflow', () => {
    const { getByRole } = render(createElement(ProjectGallery, { title: 'GS1', items: [image] }))
    const gallery = getByRole('group', { name: 'Gallery di GS1' })
    expect(gallery.hasAttribute('tabindex')).toBe(false)
    dimensions(gallery, 320, 960)
    expect(gallery.tabIndex).toBe(0)
    dimensions(gallery, 960, 960)
    expect(gallery.hasAttribute('tabindex')).toBe(false)
  })

  it('preserves media descriptions and releases its observer on unmount', () => {
    const { getByRole, unmount } = render(
      createElement(ProjectGallery, {
        title: 'GS1',
        items: [{ ...image, alt: 'Copertina del report' }],
      }),
    )
    expect(getByRole('img', { name: 'Copertina del report' })).toBeDefined()
    unmount()
    expect(disconnect).toHaveBeenCalledOnce()
  })

  it('adds no named group or tab stop for an empty gallery', () => {
    const { queryByRole, container } = render(
      createElement(ProjectGallery, { title: 'GS1', items: [] }),
    )
    expect(queryByRole('group')).toBeNull()
    expect(container.querySelector('[tabindex]')).toBeNull()
  })

  it('still measures overflow on window resize when ResizeObserver is unavailable', () => {
    vi.stubGlobal('ResizeObserver', undefined)
    const { getByRole } = render(createElement(ProjectGallery, { title: 'GS1', items: [image] }))
    const gallery = getByRole('group', { name: 'Gallery di GS1' })
    dimensions(gallery, 320, 960)
    act(() => window.dispatchEvent(new Event('resize')))
    expect(gallery.tabIndex).toBe(0)
  })
})
