# Techora

Android-first technology help portal with a searchable knowledge base, guided troubleshooting, community submissions and moderation. Windows support is planned as a later platform.

## Stack
- Cloudflare Workers + static assets
- Cloudflare D1
- HTML, CSS and vanilla JavaScript
- Web Crypto PBKDF2-SHA-256 (100,000 iterations)

## Setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Create the database: `npx wrangler d1 create techora-db`.
4. Copy the returned database ID into `wrangler.jsonc`.
5. Initialize local D1: `npm run db:init`.
6. Set the first-admin key: `npx wrangler secret put ADMIN_SETUP_KEY`.
7. Start locally: `npm run dev`.

Register the first administrator through the website using the private admin setup key. Do not share that key. After creating the administrator, rotate or remove the secret.

## Deploy
Run `npm run db:init:remote` and then `npm run deploy`. Configure the desired Worker domain in Cloudflare; `techora.antlon.workers.dev` is the intended address if available.

## Features in this first version
- Responsive Fluent-inspired interface with automatic system theme and manual theme switch
- Android help categories and searchable published articles
- Database-backed guided troubleshooting flows
- Guest and member article submissions (always pending review)
- Member registration/login and administrator moderation
- Platform field on content records for future Windows expansion

Security note: passwords are derived with PBKDF2-SHA-256 at 100,000 iterations for compatibility with the Cloudflare Workers runtime. Sessions use random bearer tokens stored only as SHA-256 hashes and secure HttpOnly cookies.
