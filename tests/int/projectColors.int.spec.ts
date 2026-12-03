import { createElement } from 'react'
import { cleanup, render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import Project from '@/components/Project'
import buttonStyles from '@/components/Button/Button.module.scss'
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

describe('section buttons', () => {
  it('renders every button in order with only the first filled', () => {
    const ctas = Array.from({ length: 5 }, (_, index) => ({
      label: `Button ${index + 1}`,
      url: `/button-${index + 1}`,
    }))
    const { getAllByRole } = render(createElement(Project, projectToProps({ ...project, ctas })))
    const links = getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(ctas.map((button) => button.url))
    expect(links.map((link) => link.classList.contains(buttonStyles.ghost))).toEqual([
      false,
      true,
      true,
      true,
      true,
    ])
  })

  it('inherits main section appearance and positional button colors while keeping section content', () => {
    const main = {
      ...project,
      serviceColor: '#36791B',
      ctas: [
        { label: 'Main', url: '/main', buttonColor: '#99D212', buttonTextColor: '#111111' },
        { label: 'More', url: '/more', buttonColor: '#345678', buttonTextColor: '#234567' },
      ],
    }
    const section = {
      ...project,
      title: 'Continuation',
      color: '#000000',
      textColor: '#FFFFFF',
      serviceColor: '#FF0000',
      ctas: Array.from({ length: 4 }, (_, index) => ({
        label: `Section ${index + 1}`,
        url: `/section-${index + 1}`,
        buttonColor: '#FF0000',
        buttonTextColor: '#FFFFFF',
      })),
    }
    const props = projectToProps(section, main)
    expect(props.color).toBe(main.color)
    expect(props.textColor).toBe(main.textColor)
    const { getByText, getAllByRole } = render(createElement(Project, props))
    expect(getByText('Design').style.color).toBe('rgb(54, 121, 27)')
    const links = getAllByRole('link')
    expect(links.map((link) => link.getAttribute('href'))).toEqual(
      section.ctas.map((button) => button.url),
    )
    expect(links.map((link) => link.style.getPropertyValue('--button-bg-color'))).toEqual([
      '#99D212',
      '#345678',
      '#345678',
      '#345678',
    ])
    expect(links.map((link) => link.style.getPropertyValue('--button-text-color'))).toEqual([
      '#111111',
      '#234567',
      '#234567',
      '#234567',
    ])
  })
})
