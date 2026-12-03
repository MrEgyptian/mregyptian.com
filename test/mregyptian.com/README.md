# MrEgyptian.com

Next.js portfolio with a PostgreSQL-backed admin workspace.

## Local setup

Install dependencies and run the public site:

```sh
npm install
npm run dev
```

For local configuration, copy `.env.example` to `.env.local` and fill in the
values you need. Keep `.env.local` private and never commit real credentials.
`ADMIN_PATH` sets the default admin route (including nested paths); it defaults
to `/admin`. Restart the app after changing environment values.

Public pages use bundled initial content until a page is edited in the admin
workspace. Admin sign-in, publishing, user management, and logs require
PostgreSQL.

## PostgreSQL and admin setup

1. Create a PostgreSQL database and set `DATABASE_URL` in the server's
   environment or in an untracked `.env.local` file. Do not commit credentials.
2. Apply the checked-in schema, initial Skills content, and admin-management
   tables:

   ```sh
   npm run db:migrate
   ```

   The migration runner is safe to run again; it tracks applied migrations in
   `schema_migrations`.
3. Set `ADMIN_USERNAME` and `ADMIN_INITIAL_PASSWORD` temporarily in the
   environment or `.env.local`. The username must be 3–20 characters and the
   password at least 12 characters. Create the first admin:

   ```sh
   npm run db:create-admin
   ```

   The password is stored as a salted, deliberately slow scrypt hash. Remove
   `ADMIN_INITIAL_PASSWORD` after account creation. The create command will
   fail if that username already exists; it does not silently reset passwords.
4. Configure the trusted reverse proxy to overwrite `X-Real-IP` or
   `X-Forwarded-For`. The app prefers a valid `X-Real-IP`, then uses the first
   valid address in `X-Forwarded-For`; forwarded headers must not be accepted
   from untrusted clients. Direct local requests without either header have no
   attributable IP. The contact form offers optional browser fingerprinting:
   when selected, a SHA-256 digest of canvas and browser/device signals is sent
   with the message to Telegram, but it is not stored in PostgreSQL.
5. Schedule the cleanup command to run daily:

   ```sh
   npm run db:cleanup
   ```

   It deletes login, IP-history, and failed sign-in records older than 30 days
   and clears last-login IP and user-agent values older than 30 days. Schedule
   this on the host or deployment platform; the app does not run a background
   scheduler itself.

## Admin and content behavior

- `<ADMIN_PATH>/login` authenticates against `users`; a successful sign-in stores a
  random seven-day session token in an HttpOnly, SameSite cookie and stores
  only its SHA-256 digest in `logins`.
- `ADMIN_PATH` supplies the admin route by default. An admin can override it
  under Workspace → Settings; clearing the panel field returns to the
  environment value. The panel value takes precedence and is stored in
  `site_settings`. Run `npm run db:migrate` to create the settings table.
- Admin paths may be nested but cannot overlap existing site routes or the
  reserved `/api` and `/_next` paths. Changing the path does not replace
  authentication; keep rate limiting enabled. When a custom path is active,
  requests to the old `/admin` path return 404 rather than redirecting.
- Session checks use the database on protected admin requests. Signing out
  revokes the database record immediately.
- `<ADMIN_PATH>/pages` edits copy, structured cards/lists, links, and project
  image paths for all public pages while preserving their layouts. Content is
  validated and published to `website_content`; every save is recorded in
  `website_change_history`.
- `<ADMIN_PATH>/skills` edits the skills shown on `/skills`. Page copy and skill
  groups are managed separately.
- `<ADMIN_PATH>/users` supports creating admin accounts, resetting passwords,
  and activating/deactivating accounts. There is no hard-delete action;
  deactivation and password resets revoke the user's active sessions.
- `<ADMIN_PATH>/logs` shows successful sessions, failed sign-ins, user IP
  history, and user-management actions. `<ADMIN_PATH>/activity` shows content
  and settings changes.
- `<ADMIN_PATH>/settings` manages Telegram bot tokens, the editable RichMessage
  template, and chat IDs in separate sections. Select one configured bot to send
  contact messages to every listed chat ID. Tokens are write-only in the panel
  and are never returned to the browser. Run `npm run db:migrate` after
  deploying to create the configuration and contact rate-limit tables.
- The public contact endpoint accepts up to eight submissions per IP in eight hours.
  It sends valid messages, a random per-submission user ID, and an optional
  browser fingerprint to every configured Telegram destination. It does not
  store message contents, submission IDs, or fingerprints in PostgreSQL. The
  daily `npm run db:cleanup` task removes the one-way IP digests used by this
  rate limit after one day.
- Configure platform-level rate limiting for `<ADMIN_PATH>/login` before exposing the
  admin endpoint publicly.
- `users.id` is a PostgreSQL-generated integer. Passwords use scrypt, not
  plain SHA-256. These choices avoid reversible/weak identifier obfuscation and
  fast password hashes.
- IP history, last-login IP, user-agent values, login metadata, and failed
  sign-in records are used for admin security and retained for 30 days. See
  `/privacy`.
- Apply future schema changes as new zero-padded numbered SQL files in
  `db/migrations`; the runner discovers them in order. Do not edit an
  already-applied migration.
