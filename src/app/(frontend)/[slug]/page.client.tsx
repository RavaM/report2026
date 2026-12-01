'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import React, { useEffect } from 'react'
import type { Page } from '@/payload-types'

const PageClient: React.FC<{ backgroundColor?: Page['backgroundColor'] }> = ({
  backgroundColor,
}) => {
  /* Force the header to be dark mode while we have an image behind it */
  const { setHeaderTheme } = useHeaderTheme()

  useEffect(() => {
    setHeaderTheme('light')
  }, [setHeaderTheme])

  useEffect(() => {
    const previousBodyColor = document.body.style.backgroundColor
    return () => {
      document.body.style.backgroundColor = previousBodyColor
    }
  }, [])

  useEffect(() => {
    const previousBodyColor = document.body.style.backgroundColor
    let colorFrame: number | undefined
    // Let the opaque pale background paint before starting the CSS transition.
    const paintFrame = requestAnimationFrame(() => {
      colorFrame = requestAnimationFrame(() => {
        // A visible project may already have selected its own background.
        if (document.body.style.backgroundColor === previousBodyColor) {
          document.body.style.backgroundColor = backgroundColor || '#5043FC'
        }
      })
    })

    return () => {
      cancelAnimationFrame(paintFrame)
      if (colorFrame !== undefined) cancelAnimationFrame(colorFrame)
    }
  }, [backgroundColor])

  return <React.Fragment />
}

export default PageClient
