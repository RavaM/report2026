# 5A Design Report 2026

A Next.js website with Payload CMS and PostgreSQL, based on the Payload Website Template.

## Development

1. Copy `.env.example` to `.env` and configure `DATABASE_URL`, `PAYLOAD_SECRET`, and `PREVIEW_SECRET`.
2. Run `pnpm install`.
3. Run `pnpm dev`.
4. Open `http://localhost:3000/admin` and create your first admin user.
5. Create and publish a Pages document with the slug `home`, then open `http://localhost:3000`.

The homepage uses `src/app/(frontend)/[slug]/page.tsx`. It renders the layout of the published `home` page. Other page slugs use the same template and render their own layout. Missing pages return a 404. Content is managed manually in the admin panel.

Add Hero, Intro, Projects List, and Outro blocks to the `home` page layout in the admin panel and publish it. Projects List displays all published projects in the order set by dragging items in the Projects admin list, including their populated services, buttons, galleries, quotes, statistics, and spoiler media. The projects ordering migration initializes existing items by creation date. Outro is placed through the page layout and exposes its greeting, signature, team media, contact button, footer links, and copyright in the CMS. Hero and Outro render without the content padding.

In **Pages → Appearance**, set **Page background color** to control the background
before and after the projects. In each **Hero** block, set **Year gradient start
color** and **Year gradient end color** to change the year artwork; use the same
color in both fields for a solid fill. All three fields support the existing color
picker and six-digit HEX input. Empty fields preserve the original colors
(`#5043FC` for the page, `#BFEBFD` → `#D3CFFD` for the year). Changes follow the
page's draft, preview, and publish workflow. Project backgrounds remain independent.

The previous hardcoded page is preserved unchanged in `src/app/(frontend)/[slug]/home.fallback.tsx` for reference. It is not imported by the active page route.

## CMS structure

- **Users**: authentication and admin access.
- **Pages**: titles, slugs, layout fields, SEO metadata, drafts, and scheduled publishing. The configured layout blocks are Hero, Intro, Projects List, Outro, Content, Media, and Call To Action. The frontend renders these blocks in their saved order.
- **Projects**: report entries with descriptions, services, colors, buttons, quotes, statistics, and spoiler media, and an ordered media gallery. Projects support drafts.
- **Services**: reusable service labels linked to projects.
- **Media**: uploaded images, videos, and other assets.
- **Categories**: a taxonomy with nested document support.
- **Header and Footer**: global navigation and footer configuration.

The Projects editor uses two tabs: **Sezione principale** and **Sezioni aggiuntive**.
Each section opens with **Contenuti** (title, description, services, buttons) and
**Gallery**. **Aspetto**, **Citazione**, **Numeri**, **Anticipazione “Nel 2027”**, and
**Pill “Spoiler”** start collapsed. Project field labels and guidance are in Italian;
optional content and color inheritance are explained next to the relevant fields.
The tabs and collapsible groups are unnamed layout fields, preserving existing
data paths, validation, and database schema. This editor change needs no migration.

In **Projects → Sezioni aggiuntive**, add optional continuations and drag rows to
set their order. Each continuation has the same fields as the main section,
including its own title, colors, services, gallery, buttons, quote, numbers, and
spoiler. The original project fields remain the main section; existing entries
need no content migration. Continuations appear immediately after the main section
with the report 2025 continuation spacing, before the next project. They share the
project's draft/published status and version history. Their fields are independent;
creating or editing a continuation does not copy or synchronize main-section values.
Collapsed continuation rows show their title, or “Sezione 1”, “Sezione 2”, etc.
until a title is entered.

In each section's **Gallery** group, **Didascalia della gallery — facoltativa**
accepts formatted text and links, for example illustration credits. It appears
below the whole gallery on desktop and below the horizontal media strip on mobile.
Missing or cleared captions are omitted. As in report 2025, caption links are dark
and gain a green underline only on hover, with no automatic bold weight. Other
RichText links, including Intro and spoiler links, keep the report 2025 semibold
weight and permanent green underline. No content needs to be reformatted in the
editor. Spoiler rich text supports external links, email links, and same-page
anchors such as `#outro`.

**Pulsanti** is optional in both main sections and continuations (zero to two
buttons). Each added button still requires its label and URL. Gallery and spoiler
media use the uploaded Media record's `alt` text, falling back to the section title
when it is missing or blank; no duplicate description field is needed in Projects.
In **Anticipazione “Nel 2027”**, choose **Colore del testo dell’anticipazione**:
**Scuro** is the default for new or unset themes; explicitly select **Chiaro** for
dark backgrounds. Saved light/dark choices are preserved. “Nel 2027” remains fixed
in the frontend template.

The Projects list defaults to **Title**, **Status**, **Sections**, and **Updated At**.
Sections counts the main section plus its continuations without storing an extra
database field. Drag-and-drop project ordering remains available. Saved personal
column preferences take precedence: use **Columns** to choose these columns if
you previously customized the list. Other fields remain available in the selector.

Each project section has an optional **Aspetto → Colori personalizzati → Colore del testo dei servizi**
override. Each **Pulsanti** row also has **Colori personalizzati**, with background/underline
and text overrides. These accept six-digit HEX colors and can be cleared to
restore the existing defaults. The first button uses the section background and
text colors by default; the second remains transparent with its original black
text and default underline unless overridden. Its background/underline override
changes only the underline. These settings are independent for each continuation
and do not change the page background or spoiler pill colors.

The Outro copyright ends at **2027** for this report, independently of the current
calendar year. Its starting year is the saved **Copyright → Start year**, or **2026**
when empty, giving **2026 - 2027** by default. Existing configured starting years
are preserved.

Browser favicons (`favicon.ico`, 16px and 32px PNGs) and the 180px Apple touch icon
reuse the year-independent 5A Design artwork from report 2025. The frontend layout
links to those assets; the Payload template SVG is not linked. Social preview
images and metadata are configured separately.

Registered plugins provide SEO fields, nested categories, and form management. The form builder remains configured in the CMS, but the frontend form block has been removed.

Authenticated users can manage content. Public reads of Pages and Projects are limited to published documents. Services, Categories, and Media are publicly readable.

Pages support draft and live preview through the preview routes. Page, Header, and Footer changes trigger cache revalidation through their hooks. Publishing, unpublishing, or deleting a Project revalidates pages so Projects List blocks reflect those changes. Projects List only displays published projects, including during page preview.

## Generated files

After changing collection or field configuration, run:

```sh
pnpm generate:types
```

After changing admin component registrations, run:

```sh
pnpm generate:importmap
```

Do not edit `src/payload-types.ts` or the admin import map manually. The Payload development reference is in `.agents/skills/payload/`.

## Validation

Gallery credit links and footer links expose the same visual treatment on keyboard
focus as on mouse hover, alongside the global focus indicator.

The Outro year artwork has one accessible name, **Dal 2026 al 2027**. Its individual
SVG pieces are decorative and hidden from assistive technology; the animation is unchanged.

Project media galleries are named **Gallery di [section title]**. They enter the Tab
sequence only while horizontal overflow exists, allowing native keyboard scrolling
without extra tab stops for desktop columns. Resizing and loaded media dimensions
update this behavior; captions remain outside the scrolling group.

The frontend declares Italian as its document language. Its first keyboard link,
**Salta al contenuto principale**, becomes visible on focus and targets the main
landmark (`tabIndex="-1"` keeps the target out of the regular tab sequence).
Keyboard focus uses a green inner ring and dark outer outline, with the system
highlight color in forced-colors mode. The skip link retains the report 2025
positioning and `#main-content` destination. These changes leave media autoplay
unchanged. Verify Tab/Enter navigation and screen reader behavior in
a real browser in addition to the automated markup tests.

On reload, the page starts with the report 2025 pale background (`#ECFCE6`) and
transitions the body to the saved page color over one second after the first paint.
The root canvas remains pale, avoiding an immediate target-color flash through a
transparent body. Deferred updates are cancelled on navigation and yield to a
project color selected during startup. The existing reduced-motion styles still
apply to this transition.

```sh
pnpm exec tsc --noEmit --incremental false
pnpm lint
pnpm test:int
pnpm test:e2e
```

Integration tests require the configured database. End-to-end tests require the application and its configured database. The frontend smoke test still contains template-specific title and heading expectations; update those to match the report before using it as a release check.

## Sitemaps

`/pages-sitemap.xml` lists published Pages and maps the `home` slug to `/`. The build's `next-sitemap` step generates sitemap and robots files using `NEXT_PUBLIC_SERVER_URL` or the configured deployment URL.

## PostgreSQL migrations

Development uses the PostgreSQL adapter's schema push behavior. Use a local development database for schema changes.

The additive `20261130_100000_page_appearance` migration adds the page and Hero
colors to both published and version tables. Run it against the intended deployment
database before starting the updated application. Existing rows receive the original
colors; the migration does not change other content.

The additive `20261130_104000_projects_ordering` migration adds Payload's
fractional-order fields for projects and seeds their initial order by creation date.
The `20261130_104100_project_spoiler_pill` migration adds the backend toggle and
custom label fields for project spoiler pills. Run pending migrations against the
intended deployment database before starting the updated application.

The additive `20261201_130000_project_sections` migration creates six new tables
for additional sections, their buttons and statistics, and their version history.
It does not alter existing tables or rewrite existing project content, media, or
relationships. Services and gallery uploads use the existing relationship tables.
Before applying it to a populated deployment database, take a database backup and
verify the migration on a restored copy: compare existing published projects,
drafts, galleries, services, and page links, then add, reorder, publish, and restore
a version of a project with continuations. Run the migration before deploying
this code. Rolling it back deletes the new sections and their history; keep a
backup if those contents must be retained. No deployment migration is run by the
GitHub Actions workflow.

The additive `20261201_140000_project_color_overrides` migration adds 12 nullable
color columns across projects, section/button tables, and their version history.
It does not set defaults or rewrite existing rows. Run it after the project
sections migration and before deploying this version; verify it on a restored
backup first. Rolling it back removes only these override columns and their
values. Existing content keeps its original colors when the overrides are empty.

The additive `20261201_160000_project_gallery_caption` migration adds four nullable
JSON columns for gallery captions in projects, additional sections, and both
version tables. It does not rewrite existing content or relationships. Apply it
after the earlier project migrations and before deploying this version, testing
on a restored backup first. Rolling it back removes the captions and their history
from those columns. No deployment migration is run automatically by this change.

The additive `20261201_170000_project_spoiler_text_theme` migration adds four
light/dark enum types and four optional theme columns, covering main sections,
continuations, and their version history. It preserves the previous light text
as the default. Apply it after the earlier project migrations, checking a restored
backup first. Rollback removes only the theme columns and their enum types.
Making buttons optional and using existing Media alt text require no data migration.

The `20261201_180000_project_spoiler_dark_default` migration changes only the four
theme column defaults to dark. It follows the initial theme migration and does
not update existing rows or overwrite saved choices. Frontend rendering also
defaults missing/null themes to dark. Rollback restores the previous light column
defaults without changing existing values. Apply pending migrations before deploying.

For production schema changes, create and review a migration:

```sh
pnpm payload migrate:create
```

Run pending migrations against the intended deployment database before starting the application:

```sh
pnpm payload migrate
```

## Production

### Vercel media storage

The Media collection uses Vercel Blob when `BLOB_READ_WRITE_TOKEN` is set.
Without the token, uploads are saved locally to `public/media`. That directory
is ignored by Git and is not persistent upload storage on Vercel.

1. In Vercel, create a **public** Blob store and connect it to this project.
   Ensure `BLOB_READ_WRITE_TOKEN` is available in the deployment environments.
2. Add the same token to your local `.env` to transfer the existing media.
   Keep the token server-only; it must not have a `NEXT_PUBLIC_` prefix.
3. Review the additive `20261008_120000_vercel_blob` migration, then run
   `pnpm payload migrate` against the existing deployment database. It adds
   `prefix` and `_objectkey` to the Media table. It assumes the existing CMS
   tables are already present; it is not an initial database migration.
4. Run `pnpm media:upload` to check the local file count, then
   `pnpm media:upload --upload` to copy the originals and all generated image
   sizes. It preserves filenames, skips existing files of the same size, and
   refuses to overwrite conflicts. It does not change CMS records or delete
   local files. Use an empty store to avoid unrelated filename collisions.
5. Deploy this code after the migration and transfer. Existing media IDs and
   relationships remain valid because the files keep their original names.

Client uploads are enabled so large original files can upload directly to Blob.
No production migration, transfer, or redeploy is performed automatically.

### CMS media previews

Image thumbnails use the URL resolved by the storage adapter after reading each
media record. This avoids pointing the admin library at the local file route
when files are stored in Blob.

For video thumbnails, run the additive `20261008_140000_video_thumbnails`
migration before deploying this version. In local development, Payload adds the
column through schema push. Open a saved video in Media, click **Generate video
preview**, then **Save**. The browser captures a small JPEG frame; it is stored
with the media record and served by `/api/media/:id/video-thumbnail`. Existing
videos need this step once. The source video must be accessible to the browser
and use a supported codec; public Vercel Blob permits frame capture through CORS.

Configure the environment variables and persistent media storage for your deployment, then run:

```sh
pnpm build
pnpm start
```

The build needs access to the configured database to generate page routes and metadata.
