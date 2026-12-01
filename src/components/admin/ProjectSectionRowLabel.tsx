'use client'

import { useRowLabel } from '@payloadcms/ui'

export default function ProjectSectionRowLabel() {
  const { data, rowNumber } = useRowLabel<{ title?: string | null }>()
  return <span>{data?.title?.trim() || `Sezione ${(rowNumber ?? 0) + 1}`}</span>
}
