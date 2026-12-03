'use client'
import { useHeaderTheme } from '@/providers/HeaderTheme'
import React, { useEffect } from 'react'
import type { Page } from '@/payload-types'

const PageClient: React.FC<{
  backgroundColor?: Page['backgroundColor']
  initialBackgroundColor?: Page['initialBackgroundColor']
}> = ({ backgroundColor, initialBackgroundColor }) => {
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
    // Let the configured initial background paint before starting the CSS transition.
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

  // Render on the server too, so the first paint already has the configured starting color.
  const initialColor = /^#[0-9a-f]{6}$/i.test(initialBackgroundColor ?? '')
    ? initialBackgroundColor
    : '#ECFCE6'
  return <style>{`html { --page-initial-bg: ${initialColor}; }`}</style>
}

export default PageClient
