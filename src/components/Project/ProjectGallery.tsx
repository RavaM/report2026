'use client'

import { useEffect, useRef, useState } from 'react'
import Media from '@/components/Media'
import type { ProjectProps } from './Project'
import styles from './Project.module.scss'

type Props = {
  title: string
  items: NonNullable<ProjectProps['gallery']>
}

export default function ProjectGallery({ title, items }: Props) {
  const ref = useRef<HTMLDivElement>(null)
  const [scrollable, setScrollable] = useState(false)
  const hasMedia = items.length > 0

  useEffect(() => {
    const element = ref.current
    if (!element) return
    const update = () => setScrollable(element.scrollWidth > element.clientWidth + 1)
    update()

    const observer = typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(update)
    observer?.observe(element)
    // Loaded video dimensions can resize media without resizing the container.
    Array.from(element.children).forEach((child) => observer?.observe(child))
    window.addEventListener('resize', update)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', update)
    }
  }, [items])

  return (
    <div
      className={styles.galleryMedia}
      ref={ref}
      role={hasMedia ? 'group' : undefined}
      aria-label={hasMedia ? `Gallery di ${title}` : undefined}
      tabIndex={hasMedia && scrollable ? 0 : undefined}
    >
      {items.map((image, index) => (
        <Media
          className={styles.image}
          key={index}
          {...image}
          alt={image.alt || title}
          preserveVideoAspectRatioOnDesktop
        />
      ))}
    </div>
  )
}
