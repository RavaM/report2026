import * as vercelBlob from './20261008_120000_vercel_blob'
import * as videoThumbnails from './20261008_140000_video_thumbnails'
import * as pageAppearance from './20261130_100000_page_appearance'
import * as projectsOrdering from './20261130_104000_projects_ordering'
import * as projectSpoilerPill from './20261130_104100_project_spoiler_pill'
import * as projectSections from './20261201_130000_project_sections'
import * as projectColorOverrides from './20261201_140000_project_color_overrides'
import * as projectGalleryCaption from './20261201_160000_project_gallery_caption'
import * as projectSpoilerTextTheme from './20261201_170000_project_spoiler_text_theme'
import * as projectSpoilerDarkDefault from './20261201_180000_project_spoiler_dark_default'

import * as pageAppearanceControls from './20261203_120000_page_appearance_controls'

export const migrations = [
  {
    up: vercelBlob.up,
    down: vercelBlob.down,
    name: '20261008_120000_vercel_blob',
  },
  {
    up: videoThumbnails.up,
    down: videoThumbnails.down,
    name: '20261008_140000_video_thumbnails',
  },
  {
    up: pageAppearance.up,
    down: pageAppearance.down,
    name: '20261130_100000_page_appearance',
  },
  {
    up: projectsOrdering.up,
    down: projectsOrdering.down,
    name: '20261130_104000_projects_ordering',
  },
  {
    up: projectSpoilerPill.up,
    down: projectSpoilerPill.down,
    name: '20261130_104100_project_spoiler_pill',
  },
  {
    up: projectSections.up,
    down: projectSections.down,
    name: '20261201_130000_project_sections',
  },
  {
    up: projectColorOverrides.up,
    down: projectColorOverrides.down,
    name: '20261201_140000_project_color_overrides',
  },
  {
    up: projectGalleryCaption.up,
    down: projectGalleryCaption.down,
    name: '20261201_160000_project_gallery_caption',
  },
  {
    up: projectSpoilerTextTheme.up,
    down: projectSpoilerTextTheme.down,
    name: '20261201_170000_project_spoiler_text_theme',
  },
  {
    up: projectSpoilerDarkDefault.up,
    down: projectSpoilerDarkDefault.down,
    name: '20261201_180000_project_spoiler_dark_default',
  },
  {
    up: pageAppearanceControls.up,
    down: pageAppearanceControls.down,
    name: '20261203_120000_page_appearance_controls',
  },
]
