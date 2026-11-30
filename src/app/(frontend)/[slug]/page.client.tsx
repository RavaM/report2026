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
    const root = document.documentElement
    const previousColor = root.style.getPropertyValue('--page-background')
    const previousBodyColor = document.body.style.backgroundColor
    const color = backgroundColor || '#5043FC'

    root.style.setProperty('--page-background', color)
    document.body.style.backgroundColor = color

    return () => {
      if (previousColor) root.style.setProperty('--page-background', previousColor)
      else root.style.removeProperty('--page-background')
      document.body.style.backgroundColor = previousBodyColor
    }
  }, [backgroundColor])

  return <React.Fragment />
}

export default PageClient
