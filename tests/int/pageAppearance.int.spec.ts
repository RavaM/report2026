import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { cleanup, render } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { Hero } from '@/blocks/Hero/Component'
import { BackgroundBoundary } from '@/blocks/ProjectsList/BackgroundBoundary'
import PageClient from '@/app/(frontend)/[slug]/page.client'
import { colorField } from '@/fields/color'
import { RenderBlocks } from '@/blocks/RenderBlocks'
import { Pages } from '@/collections/Pages'
import { Hero as HeroConfig } from '@/blocks/Hero/config'

const visibility = vi.hoisted(() => ({ inView: false }))
vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: vi.fn(), inView: visibility.inView }),
}))
vi.mock('@/providers/HeaderTheme', () => ({
  useHeaderTheme: () => ({ setHeaderTheme: vi.fn() }),
}))

const pendingFrames = new Map<number, FrameRequestCallback>()
let frameID = 0
const paint = () => {
  const callbacks = [...pendingFrames.values()]
  pendingFrames.clear()
  callbacks.forEach((callback) => callback(0))
}

beforeEach(() => {
  pendingFrames.clear()
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    pendingFrames.set(++frameID, callback)
    return frameID
  })
  vi.stubGlobal('cancelAnimationFrame', (id: number) => pendingFrames.delete(id))
})

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  document.body.style.backgroundColor = ''
  visibility.inView = false
})

describe('page appearance', () => {
  it('places the page gradient and both background controls in Appearance', () => {
    const tabs = Pages.fields.find((field) => field.type === 'tabs')!
    if (tabs.type !== 'tabs') throw new Error('Missing tabs')
    const appearance = tabs.tabs.find((tab) => tab.label === 'Appearance')!
    expect(appearance.fields.map((field) => ('label' in field ? field.label : undefined))).toEqual([
      'Background',
      '2026 gradient',
    ])
    const names = appearance.fields.flatMap((group) => {
      if (group.type !== 'collapsible') throw new Error('Expected an appearance section')
      const row = group.fields[0]
      if (row.type !== 'row') throw new Error('Expected paired color controls')
      return row.fields.map((field) => ('name' in field ? field.name : undefined))
    })
    expect(names).toEqual([
      'initialBackgroundColor',
      'backgroundColor',
      'yearColorStart',
      'yearColorEnd',
    ])
    const legacyRow = HeroConfig.fields.find((field) => field.type === 'row')!
    expect(
      legacyRow.admin?.condition?.(
        {},
        {},
        { user: null, blockData: {}, operation: 'update', path: [] },
      ),
    ).toBe(false)
  })

  it('uses page gradient colors for Hero blocks and preserves legacy block colors when unset', () => {
    const blocks = [
      { blockType: 'hero' as const, yearColorStart: '#112233', yearColorEnd: '#445566' },
    ]
    const { container, rerender } = render(
      createElement(RenderBlocks, {
        blocks,
        yearColorStart: '#ABCDEF',
        yearColorEnd: '#FEDCBA',
      }),
    )
    expect(container.querySelector('stop')?.getAttribute('stop-color')).toBe('#ABCDEF')
    expect(container.querySelector('stop[offset="1"]')?.getAttribute('stop-color')).toBe('#FEDCBA')
    rerender(createElement(RenderBlocks, { blocks, yearColorStart: null, yearColorEnd: '' }))
    expect(container.querySelector('stop')?.getAttribute('stop-color')).toBe('#112233')
    expect(container.querySelector('stop[offset="1"]')?.getAttribute('stop-color')).toBe('#445566')
  })

  it('paints the configured initial background before transitioning and restores it on unmount', () => {
    const previousStyle = document.createElement('style')
    previousStyle.textContent = 'html { --page-initial-bg: #AABBCC; }'
    document.head.append(previousStyle)
    const { unmount } = render(
      createElement(PageClient, {
        initialBackgroundColor: '#112233',
        backgroundColor: '#445566',
      }),
    )
    expect(
      getComputedStyle(document.documentElement).getPropertyValue('--page-initial-bg').trim(),
    ).toBe('#112233')
    expect(document.body.style.backgroundColor).toBe('')
    paint()
    expect(document.body.style.backgroundColor).toBe('')
    paint()
    expect(document.body.style.backgroundColor).toBe('rgb(68, 85, 102)')
    unmount()
    expect(
      getComputedStyle(document.documentElement).getPropertyValue('--page-initial-bg').trim(),
    ).toBe('#AABBCC')
    previousStyle.remove()
  })

  it('includes the starting color in server markup and rejects invalid CSS values', () => {
    const markup = (initialBackgroundColor: string | null) =>
      renderToStaticMarkup(createElement(PageClient, { initialBackgroundColor }))
    expect(markup('#112233')).toContain('html { --page-initial-bg: #112233; }')
    expect(markup(null)).toContain('html { --page-initial-bg: #ECFCE6; }')
    expect(markup('red; } body { display: none')).toContain('html { --page-initial-bg: #ECFCE6; }')
  })

  it('accepts optional six-digit HEX colors and rejects invalid CSS values', async () => {
    const field = colorField({
      name: 'backgroundColor',
      label: 'Background',
      defaultValue: '#5043FC',
    })
    const validate = field.validate as (value: string | null) => boolean | string
    for (const value of ['#aBc123', '#000000', '#FFFFFF', '', null]) {
      expect(await validate(value)).toBe(true)
    }
    for (const value of ['red', '#abc', '#12345678', 'url(example.com)', '#GGGGGG']) {
      expect(await validate(value)).not.toBe(true)
    }
    expect(field.admin?.components?.Field).toBe('@/components/admin/ColorPicker')
  })

  it('renders the current year colors for existing Hero blocks', () => {
    const { container } = render(createElement(Hero, { blockType: 'hero', text: 'Ciao' }))
    expect(container.querySelector('stop')?.getAttribute('stop-color')).toBe('#BFEBFD')
    expect(container.querySelector('stop[offset="1"]')?.getAttribute('stop-color')).toBe('#D3CFFD')
  })

  it('uses the configured colors for every digit of the year', () => {
    const { container } = render(
      createElement(Hero, {
        blockType: 'hero',
        yearColorStart: '#112233',
        yearColorEnd: '#445566',
      }),
    )
    const starts = container.querySelectorAll('stop[offset=".235"]')
    const ends = container.querySelectorAll('stop[offset="1"]')
    expect(starts).toHaveLength(4)
    expect(ends).toHaveLength(4)
    starts.forEach((stop) => expect(stop.getAttribute('stop-color')).toBe('#112233'))
    ends.forEach((stop) => expect(stop.getAttribute('stop-color')).toBe('#445566'))
  })

  it('keeps separate gradients when a page contains multiple Hero blocks', () => {
    const { container } = render(
      createElement(
        'div',
        null,
        createElement(Hero, { blockType: 'hero', yearColorStart: '#112233' }),
        createElement(Hero, { blockType: 'hero', yearColorStart: '#445566' }),
      ),
    )
    const ids = [...container.querySelectorAll('linearGradient')].map((gradient) => gradient.id)
    expect(new Set(ids).size).toBe(8)
    container.querySelectorAll('path[fill^="url"]').forEach((path) => {
      const id = path.getAttribute('fill')!.slice(5, -1)
      expect(ids).toContain(id)
    })
  })

  it('uses the original background when the page has no saved color', () => {
    render(createElement(PageClient, { backgroundColor: null }))
    expect(document.body.style.backgroundColor).toBe('')
    paint()
    expect(document.body.style.backgroundColor).toBe('')
    paint()
    expect(document.body.style.backgroundColor).toBe('rgb(80, 67, 252)')
  })

  it('updates the page background and restores it when leaving the page', () => {
    const { rerender, unmount } = render(createElement(PageClient, { backgroundColor: '#112233' }))
    paint()
    paint()
    expect(document.body.style.backgroundColor).toBe('rgb(17, 34, 51)')
    rerender(createElement(PageClient, { backgroundColor: '#445566' }))
    // Keep the current color as the transition's starting point.
    expect(document.body.style.backgroundColor).toBe('rgb(17, 34, 51)')
    paint()
    paint()
    expect(document.body.style.backgroundColor).toBe('rgb(68, 85, 102)')
    unmount()
    expect(document.body.style.backgroundColor).toBe('')
  })

  it('does not overwrite a project color selected during the initial paint', () => {
    render(createElement(PageClient, { backgroundColor: '#112233' }))
    document.body.style.backgroundColor = '#B6050F'
    paint()
    paint()
    expect(document.body.style.backgroundColor).toBe('rgb(182, 5, 15)')
  })

  it('cancels the deferred background when leaving before it is painted', () => {
    const { unmount } = render(createElement(PageClient, { backgroundColor: '#112233' }))
    paint()
    unmount()
    expect(pendingFrames.size).toBe(0)
    paint()
    expect(document.body.style.backgroundColor).toBe('')
  })

  it('cancels stale colors if the page color changes before the first paint', () => {
    const { rerender } = render(createElement(PageClient, { backgroundColor: '#112233' }))
    rerender(createElement(PageClient, { backgroundColor: '#445566' }))
    paint()
    paint()
    expect(document.body.style.backgroundColor).toBe('rgb(68, 85, 102)')
  })

  it('restores the configured background after leaving the project list', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
      frames.push(callback),
    )
    vi.stubGlobal('cancelAnimationFrame', vi.fn())
    visibility.inView = true
    document.body.style.backgroundColor = '#B6050F'
    const { rerender } = render(
      createElement(BackgroundBoundary, { backgroundColor: '#112233', children: 'Projects' }),
    )
    visibility.inView = false
    rerender(
      createElement(BackgroundBoundary, { backgroundColor: '#112233', children: 'Projects' }),
    )
    frames.shift()?.(0)
    frames.shift()?.(0)
    expect(document.body.style.backgroundColor).toBe('rgb(17, 34, 51)')
  })

  it('keeps the active project background while the project list is in view', () => {
    visibility.inView = true
    document.body.style.backgroundColor = '#B6050F'
    render(createElement(BackgroundBoundary, { backgroundColor: '#112233', children: 'Projects' }))
    expect(document.body.style.backgroundColor).toBe('rgb(182, 5, 15)')
  })
})
