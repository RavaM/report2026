import type { Project } from '@/payload-types'

type Props = {
  rowData: Pick<Project, 'additionalSections'>
}

export default function ProjectSectionsCell({ rowData }: Props) {
  return <span>{1 + (rowData.additionalSections?.length ?? 0)}</span>
}
