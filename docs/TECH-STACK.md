# Technology Stack — MrEgyptian Website

## 1. Recommended architecture

Start with a **Next.js full-stack application**. It provides the public website, server-rendered pages, API route handlers, and content rendering in one deployable project. Avoid adding a separate backend service until a concrete requirement justifies it.

## 2. Frontend and application

| Technology | Purpose |
|---|---|
| Next.js 15 (template baseline) | React framework and App Router |
| React 19 (template baseline) | UI components |
| TypeScript | Type safety |
| Tailwind CSS v4 (template baseline) | Styling |
| Motion / Motion-Primitives | Restrained animations |
| MDX | Blog and long-form technical content |

The Nim template repository describes this baseline as Next.js 15, React 19, Tailwind CSS v4, and Motion. Check its current package files before installing or upgrading; do not blindly mix major versions.

## 3. Backend

Use Next.js Route Handlers for small server-side features:
- Contact form endpoint.
- Newsletter subscription endpoint, if needed.
- Webhook endpoints, if needed.
- Server-side integrations.

Use **Node.js** as the server runtime. For a larger independent API later, consider:
- Node.js + Express for a lightweight REST API, or
- Node.js + NestJS for a more structured application.

Do not create a separate Express/Nest backend just to make a portfolio appear “more full-stack.” Add it when the application needs it.

## 4. Content and data

Recommended initial approach:
- Portfolio content: TypeScript data files or MDX.
- Blog: MDX files stored in the repository.
- Project images: optimized local assets in `public/`.
- Contact submissions: external email provider or database only if required.

Optional future database:
- PostgreSQL for structured data.
- Prisma or Drizzle as the ORM.
- Add a database only for requirements such as editable admin content, stored inquiries, accounts, or dynamic application data.

## 5. Authentication and admin

No admin authentication is needed for a Git-managed static portfolio.

If a private admin panel is introduced:
- Use a maintained authentication solution.
- Enforce authorization in server-side handlers.
- Use secure, HTTP-only cookies where applicable.
- Add CSRF protection where the chosen authentication pattern requires it.
- Rate-limit login and write endpoints.
- Never store passwords in plaintext.
- Never expose secrets through `NEXT_PUBLIC_*` environment variables.

## 6. Forms, email, and anti-spam

If implementing a contact form:
- Validate input on both client and server.
- Enforce server-side length and type limits.
- Add rate limiting and spam protection.
- Send email through a server-side provider.
- Keep API keys in environment variables.
- Avoid collecting unnecessary personal information.

## 7. Quality and developer tooling

Recommended:
- ESLint for linting.
- Prettier for formatting.
- TypeScript strict mode.
- Git and GitHub for version control.
- Automated build checks in GitHub Actions.
- Playwright for important end-to-end flows, if the project warrants it.

## 8. Deployment

Possible hosting:
- Vercel for a straightforward Next.js deployment.
- Another Node.js-compatible host if you prefer self-hosting or a different provider.

Before launch:
- Configure the custom domain and HTTPS.
- Set production environment variables.
- Test production build.
- Configure redirects and canonical domain.
- Verify metadata, sitemap, and robots rules.
- Check mobile performance and accessibility.

## 9. Version and dependency policy

- Follow the versions supported by the selected template.
- Use a supported Node.js LTS release that meets the template's requirements.
- Commit the lockfile.
- Review dependency updates before merging.
- Inspect licenses for the template, packages, fonts, icons, and images.
- Keep secrets out of Git.

## 10. Keep the stack proportionate

**Initial launch:** Next.js + React + TypeScript + Tailwind + MDX.  
**Add when needed:** Route Handlers, PostgreSQL, Prisma/Drizzle, authentication, object storage, analytics.

A fast, reliable portfolio with excellent content is better than an unnecessarily complex architecture.
