import { createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import RootLayout from '@/app/(frontend)/layout'
import Page from '@/app/(frontend)/[slug]/page'

vi.mock('next/font/local', () => ({ default: () => ({ variable: 'test-font' }) }))
vi.mock('next/headers', () => ({ draftMode: async () => ({ isEnabled: false }) }))
vi.mock('@payload-config', () => ({ default: {} }))
vi.mock('payload', () => ({
  getPayload: async () => ({ find: async () => ({ docs: [{ layout: [] }] }) }),
}))
vi.mock('@/providers', () => ({ Providers: ({ children }: { children: ReactNode }) => children }))
vi.mock('@/providers/Theme/InitTheme', () => ({ InitTheme: () => null }))
vi.mock('@/components/AdminBar', () => ({
  AdminBar: () => createElement('a', { href: '/admin' }, 'Admin'),
}))
vi.mock('@/app/(frontend)/[slug]/page.client', () => ({ default: () => null }))
vi.mock('@/components/LivePreviewListener', () => ({ LivePreviewListener: () => null }))
vi.mock('@/blocks/RenderBlocks', () => ({
  RenderBlocks: () => createElement('p', null, 'Contenuto del report'),
}))

async function documentMarkup() {
  const page = await Page({ params: Promise.resolve({ slug: 'homepage' }) })
  const layout = await RootLayout({ children: page })
  return new DOMParser().parseFromString(renderToStaticMarkup(layout), 'text/html')
}

describe('frontend keyboard navigation', () => {
  it('declares Italian as the document language', async () => {
    expect((await documentMarkup()).documentElement.lang).toBe('it')
  })

  it('puts the skip link before admin controls and targets a focusable main landmark', async () => {
    const doc = await documentMarkup()
    const firstLink = doc.querySelector('a')!
    expect(firstLink.textContent).toBe('Salta al contenuto principale')
    expect(firstLink.getAttribute('href')).toBe('#main-content')
    const target = doc.querySelector(firstLink.getAttribute('href')!)!
    expect(target.tagName).toBe('MAIN')
    expect(target.getAttribute('tabindex')).toBe('-1')
    expect(doc.querySelectorAll('main')).toHaveLength(1)
  })
})
