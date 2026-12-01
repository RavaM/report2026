import { createElement } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Project from '@/components/Project'
import { projectToProps } from '@/blocks/ProjectsList/projectToProps'

vi.mock('react-intersection-observer', () => ({
  useInView: () => ({ ref: vi.fn(), inView: false }),
}))

afterEach(cleanup)

const project = {
  title: 'Light project',
  color: '#E9F5D9',
  textColor: '#202123',
  services: [{ id: 1, title: 'Design', createdAt: '', updatedAt: '' }],
  ctas: [
    { label: 'Read', url: '/read' },
    { label: 'Visit', url: '/visit' },
  ],
}

describe('project color overrides', () => {
  it('applies service and independent button colors through the CMS mapping', () => {
    const { getByText, getByRole } = render(
      createElement(
        Project,
        projectToProps({
          ...project,
          serviceColor: '#36791B',
          ctas: [
            { ...project.ctas[0], buttonColor: '#99D212', buttonTextColor: '#111111' },
            { ...project.ctas[1], buttonColor: '#345678', buttonTextColor: '#234567' },
          ],
        }),
      ),
    )
    expect(getByText('Design').style.color).toBe('rgb(54, 121, 27)')
    const primary = getByRole('link', { name: 'Read - Light project' })
    const secondary = getByRole('link', { name: 'Visit - Light project' })
    expect(primary.style.getPropertyValue('--button-bg-color')).toBe('#99D212')
    expect(primary.style.getPropertyValue('--button-text-color')).toBe('#111111')
    expect(secondary.style.getPropertyValue('--button-bg-color')).toBe('#345678')
    expect(secondary.style.getPropertyValue('--button-text-color')).toBe('#234567')
  })

  it.each([undefined, null, ''])('preserves current colors for unset overrides (%s)', (empty) => {
    const { getByText, getByRole } = render(
      createElement(
        Project,
        projectToProps({
          ...project,
          serviceColor: empty,
          ctas: project.ctas.map((button) => ({
            ...button,
            buttonColor: empty,
            buttonTextColor: empty,
          })),
        }),
      ),
    )
    expect(getByText('Design').style.color).toBe('rgb(233, 245, 217)')
    const primary = getByRole('link', { name: 'Read - Light project' })
    const secondary = getByRole('link', { name: 'Visit - Light project' })
    expect(primary.style.getPropertyValue('--button-bg-color')).toBe(project.color)
    expect(primary.style.getPropertyValue('--button-text-color')).toBe(project.textColor)
    expect(secondary.style.getPropertyValue('--button-bg-color')).toBe('')
    expect(secondary.style.getPropertyValue('--button-text-color')).toBe('')
  })
})
