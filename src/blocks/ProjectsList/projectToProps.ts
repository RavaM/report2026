import type { ProjectProps } from '@/components/Project/Project'
import type { Project } from '@/payload-types'
import { hasText } from '@payloadcms/richtext-lexical/shared'

type ProjectSection = Omit<
  Project,
  'id' | 'createdAt' | 'updatedAt' | '_status' | '_order' | 'additionalSections'
>

const buttonToProps = (button: NonNullable<Project['ctas']>[number]) => ({
  url: button.url,
  cta: button.label,
  buttonColor: button.buttonColor || undefined,
  buttonTextColor: button.buttonTextColor || undefined,
})

export function projectToProps(
  project: ProjectSection,
  mainSection?: ProjectSection,
): ProjectProps {
  const appearance = mainSection ?? project
  const buttons = (project.ctas ?? []).map((button, index) => {
    // Extra ghost buttons reuse the main section's secondary style when no matching row exists.
    const style = mainSection
      ? (mainSection.ctas?.[index] ?? (index > 0 ? mainSection.ctas?.[1] : undefined))
      : button
    return {
      ...buttonToProps(button),
      buttonColor: style?.buttonColor || undefined,
      buttonTextColor: style?.buttonTextColor || undefined,
    }
  })
  const [primary, secondary] = buttons
  const spoiler = project.spoiler
  const media = typeof spoiler?.image === 'object' ? spoiler.image : null

  return {
    title: project.title,
    color: appearance.color,
    textColor: appearance.textColor,
    serviceColor: appearance.serviceColor || undefined,
    text: project.description,
    galleryCaption: hasText(project.galleryCaption) ? project.galleryCaption : undefined,
    services: (project.services ?? []).flatMap((service) =>
      typeof service === 'object' && service !== null ? [service.title] : [],
    ),
    buttons,
    cta: primary,
    cta2: secondary,
    numbers: project.statistics,
    quote: project.quote?.text?.trim()
      ? {
          ...project.quote,
          author: project.quote.author?.name?.trim() ? project.quote.author : undefined,
        }
      : undefined,
    spoilerPillText: project.spoilerShowPill
      ? project.spoilerPillText?.trim() || 'SPOILER 2026'
      : undefined,
    gallery: (project.gallery ?? []).flatMap((image) =>
      typeof image === 'object' && image !== null && image.url
        ? [
            {
              url: image.url,
              alt: image.alt?.trim() || undefined,
              width: image.width ?? 800,
              height: image.height ?? 600,
              type: image.mimeType?.startsWith('video/') ? ('video' as const) : ('image' as const),
            },
          ]
        : [],
    ),
    spoiler:
      media?.url && spoiler?.text
        ? {
            image: media.url,
            alt: media.alt?.trim() || undefined,
            textTheme: spoiler.textTheme ?? 'dark',
            text: spoiler.text,
            type: media.mimeType?.startsWith('video/') ? 'video' : 'image',
            width: media.width ?? spoiler.width ?? 500,
            height: media.height ?? spoiler.height ?? 400,
          }
        : undefined,
  }
}
