# Community service

The playground Community window uses this Next.js API for the guestbook,
DeepSeek chat, and Outlook Express mail. Visitors submit a display name, private email address, and
message; there is no account or GitHub login. The service keeps existing
guestbook entries and reads their display names from the legacy `users` table.
Email addresses are stored in the database but are never returned by the
public guestbook API. The guestbook API accepts a one-based `page` query
parameter and returns up to 50 entries plus `totalPages`. Page 1 contains the
newest entries; entries within each page are ordered oldest to newest.

## Local development

1. Copy `.env.example` to `.env.local` in this directory and set
   `DATABASE_URL`, `DEEPSEEK_API_KEY`, `RESEND_API_KEY`, and `TURNSTILE_SECRET_KEY`.
   Do not commit this file.
2. Before deploying the new service, run
   [`migrations/20261127_anonymous_guestbook.sql`](./migrations/20261127_anonymous_guestbook.sql)
   once against the existing database. It makes the legacy `user_id` nullable
   and adds `author_name` and `email` columns without removing old entries.
3. Run [`migrations/20261205_outlook_mail_limit.sql`](./migrations/20261205_outlook_mail_limit.sql)
   once against the same database before enabling Outlook Express mail.
4. Run `pnpm community:dev` and `pnpm play` from the workspace root. The Vite
   server proxies `/api/community` to port 3001; local requests from
   `http://localhost:5173` are allowed by default for the Community API, but
   Outlook Express mail requires an approved Turnstile hostname.

## Vercel

The Vercel Playground project can use either the repository root or
`packages/playground` as its root directory. Both include the same-origin API
proxy used by the Playground. A repository-root deployment can keep the build
command `pnpm ui:build:docs && pnpm play:build` and use
`packages/playground/dist` as its output directory.

1. Set the service project's root directory to `packages/community-service`.
   Set `DATABASE_URL`, `DEEPSEEK_API_KEY`, `RESEND_API_KEY`, `TURNSTILE_SECRET_KEY`,
   and `COMMUNITY_ALLOWED_ORIGINS` in
   its Production environment. Include both public origins as a comma-separated
   list:
   `https://murasaki-playground.vercel.app,https://zixing8284.github.io`.
2. In the Playground Vercel project, set `COMMUNITY_SERVICE_ORIGIN` to the
   Community service's HTTPS origin. It proxies same-origin requests from the
   Playground to that service.
3. Run the database migrations above before deploying the updated service.
   Redeploy both projects after changing environment variables or code.

## GitHub Pages and CORS

GitHub Pages is static, but its browser app can call the Community API directly.
The Pages build sets `VITE_COMMUNITY_API_ORIGIN` to the Community service
origin; the service's allowlist must include `https://zixing8284.github.io`.
The Vercel Playground uses its same-origin proxy instead. Neither deployment
needs OAuth cookies for guestbook posting.

## Outlook Express mail

The server always sends to `zixing8284@gmail.com`; visitors supply an unverified
reply address, subject, and plain-text message. Mail is not saved in the database.
Resend's `onboarding@resend.dev` is the default sender and is for testing only;
it can send only to the Resend account email. For production, verify your own
domain and set `RESEND_FROM` to a sender on that domain. Resend accepting a
message does not guarantee delivery.

Outlook Express requires the existing Turnstile widget and server-side
verification before sending. The backend accepts only tokens with the
`outlook_mail` action and the frontend hostnames
`murasaki-playground.vercel.app` or `zixing8284.github.io`. Add new frontend
hostnames to both the widget and the backend allowlist before using them.
Localhost and Vercel preview URLs cannot send mail with this configuration.
Never expose the Turnstile secret in a `VITE_` variable.

The database enforces a shared limit of 3 attempts per minute and 20 per UTC
day across all visitors and service instances. Failed provider sends also count.
This limits spending, but a single visitor can consume the shared allowance;
configure Vercel firewall/rate limits for additional abuse protection. Origin
checks and CORS are browser controls, not protection against direct requests.

Guestbook names and email addresses are user-submitted and not verified; email
remains private in the API response but is stored on the server. Configure a
DeepSeek spending limit. Never put database, DeepSeek, Resend, or Turnstile secrets in
`VITE_` variables.
