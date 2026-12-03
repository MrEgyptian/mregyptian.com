# Sitemap & Page Requirements — MrEgyptian

## Navigation

Keep the main navigation focused:

- Home
- About
- Projects
- Skills
- Services
- Blog
- Contact

A Resume link can appear as a button if a current, downloadable CV is available.

## Public pages

### 1. Home — `/`

Purpose: communicate identity, focus, best work, and contact path quickly.

Sections:
1. Header/navigation.
2. Hero: name, role, short statement, primary calls to action.
3. Selected projects (3–4 strong examples).
4. Technical focus: web, Node.js, Python, Linux, automation, security.
5. About preview.
6. Services preview.
7. Latest articles, only if blog content exists.
8. Contact call to action.
9. Footer with verified links.

### 2. About — `/about`

Include:
- Short professional introduction.
- Development interests and approach.
- Current focus.
- Relevant experience or learning journey.
- Optional portrait or workspace photo.
- Link to CV, if available.

### 3. Projects — `/projects`

Include:
- Project cards with image, title, concise summary, and technology tags.
- Clearly mark temporary concept cards and mockup images; replace them with verified case studies before describing them as completed work.
- Filters only if there are enough projects to justify them.
- Links to details, source code, and live demo where available.
- Clear empty state if the portfolio is new.

### 4. Project details — `/projects/[slug]`

Include:
- Project title and overview.
- Problem and intended users.
- Your role and contribution.
- Architecture or technical approach.
- Main features.
- Screenshots, diagrams, or demo.
- Challenges and lessons.
- Technology list.
- Repository/live links when public.

### 5. Skills — `/skills`

Group skills by category rather than using inflated progress bars:
- Frontend
- Backend (Node.js)
- Python and automation
- Databases (only actual experience)
- Linux and infrastructure
- Networking
- Web security

Link each important skill to a relevant project or article.

### 6. Services — `/services`

Describe deliverables, not vague promises:
- Website and web application development.
- Full-stack development.
- Node.js APIs and backend systems.
- Python scripts and automation.
- Bot and API integrations.
- Telegram, WhatsApp Business Platform, and Discord bot development.
- AI features and AI-assisted coding workflows with clear provider and data-handling scope.
- Linux/server support.
- Authorized web security assessments.

Add a clear contact CTA. Do not publish fixed prices unless they are intentional and current.

### 7. Blog — `/blog`

Include:
- Article title, summary, publication date, and topic.
- Search or tags only when useful.
- Pagination if the article count grows.
- Drafts must not be publicly indexed.

### 8. Blog article — `/blog/[slug]`

Include:
- Title and metadata.
- Table of contents for long posts.
- Readable code blocks.
- Related articles.
- Author and updated date where applicable.

### 9. Contact — `/contact`

Include:
- Email link.
- Telegram link.
- GitHub link.
- Optional contact form.
- Clear response expectations.

If adding a form, validate on the server, rate-limit submissions, protect against spam, and never expose mail credentials in client-side code.

### 10. Resume — `/resume` (optional)

Only publish a current CV. Provide an accessible HTML view and a downloadable PDF if desired.

## Utility pages

- `/privacy` — privacy notice if the site collects personal data or uses analytics/cookies.
- `/404` — helpful not-found page.
- `/robots.txt` and `/sitemap.xml` — search engine discovery.

## Admin area

The authenticated admin workspace uses the configured `ADMIN_PATH` and includes:
- `<ADMIN_PATH>/login`
- `<ADMIN_PATH>` — overview
- `<ADMIN_PATH>/pages` — edit public page copy and structured content
- `<ADMIN_PATH>/skills` — manage skill areas
- `<ADMIN_PATH>/activity` — review website changes
- `<ADMIN_PATH>/logs` — review sign-ins, failed attempts, IP history, and admin actions
- `<ADMIN_PATH>/users` — create, reset, activate, and deactivate admin accounts
- `<ADMIN_PATH>/settings` — configure the admin path

Protect every admin route and write action on the server. Hiding links in the UI is not authorization. Public content changes must be validated, published consistently, and recorded in change history.

## Global requirements

- Responsive at mobile, tablet, and desktop sizes.
- Keyboard accessible; visible focus indicators.
- Semantic headings and landmarks.
- Good contrast and reduced-motion support.
- Optimized images and fonts.
- Custom metadata, Open Graph images, canonical URLs, sitemap, and robots rules.
- Useful loading, error, and empty states.
- No fake testimonials, fake counters, or placeholder links in production.
