import type { Page } from '@/payload-types'
import { Hero } from '@/blocks/Hero/Component'
import { Intro } from '@/blocks/Intro/Component'
import { ProjectsList } from '@/blocks/ProjectsList/Component'
import { BackgroundBoundary } from '@/blocks/ProjectsList/BackgroundBoundary'
import Outro from '@/blocks/Outro/Component'

type Props = {
  blocks: Page['layout']
  contentClassName?: string
  backgroundColor?: Page['backgroundColor']
  yearColorStart?: Page['yearColorStart']
  yearColorEnd?: Page['yearColorEnd']
}

export const RenderBlocks = ({
  blocks,
  contentClassName,
  backgroundColor,
  yearColorStart,
  yearColorEnd,
}: Props) => {
  return (blocks ?? []).map((block, index) => {
    const key = block.id ?? index
    if (block.blockType === 'hero') {
      return (
        <Hero
          key={key}
          {...block}
          yearColorStart={yearColorStart || block.yearColorStart}
          yearColorEnd={yearColorEnd || block.yearColorEnd}
        />
      )
    }
    if (block.blockType === 'outro') return <Outro key={key} {...block} />
    if (block.blockType === 'projectsList') {
      return (
        <BackgroundBoundary
          key={key}
          className={contentClassName}
          backgroundColor={backgroundColor}
        >
          <RenderContentBlock block={block} />
        </BackgroundBoundary>
      )
    }

    return (
      <div key={key} className={contentClassName}>
        <RenderContentBlock block={block} />
      </div>
    )
  })
}

const RenderContentBlock = ({
  block,
}: {
  block: Exclude<Page['layout'][number], { blockType: 'hero' | 'outro' }>
}) => {
  switch (block.blockType) {
    case 'intro':
      return <Intro {...block} />
    case 'projectsList':
      return <ProjectsList {...block} />
  }
}
