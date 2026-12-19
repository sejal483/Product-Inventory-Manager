# Stockroom — Product Inventory Manager
Project 01 | Full-stack Next.js training assignment | Windows

This is editable source code, not a static website export. The mentor provides the starter; the intern must configure the database, create test users, run the app, test it, complete the assigned improvements and deploy it. No real credentials or existing customer data are included.

## 1. Prerequisites
- Windows 10/11, VS Code, Git, and Node.js 22 LTS or 24 LTS.
- Own free GitHub, Supabase and Vercel accounts (subject to their plan limits).
- Use the VS Code **Command Prompt** terminal profile (not PowerShell if script execution is blocked).

Extract the ZIP using Windows "Extract All". Open the extracted Product-Inventory-Manager folder (the folder containing package.json) in VS Code. In Terminal > New Terminal, confirm:
```cmd
node -v
npm -v
git --version
npm ci
copy .env.example .env.local
```
Do not edit package-lock.json manually. If Windows hides file extensions, check that the new filename is exactly .env.local.

## 2. Supabase (database + authentication)
1. Visit https://supabase.com/dashboard and create your own NEW project.
2. Open the SQL Editor, create a new query, paste the entire contents of supabase/schema.sql and run it once. In Table Editor confirm the products table exists.
3. Use the project's Connect dialog or API Keys / project settings to find its Project URL and **publishable** API key. The legacy anon key also works; do not use a secret/service_role key.
4. Enter the exact values into .env.local (no quotes needed):
```dotenv
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_PUBLISHABLE_KEY
```
5. In Authentication > Users, create two separate test users using emails you control and strong unique passwords. Use Auto Confirm User if offered for manually created test accounts, or follow the email confirmation flow. The app intentionally has no public sign-up form. Never share the passwords in your submission.
6. Confirm that RLS is enabled for products and that its four policies exist. Users can access only their own rows. Do not disable RLS to fix setup problems.

## 3. Run locally
```cmd
npm run dev
```
Open http://localhost:3000 and sign in with a test user. Create products using fictional data, such as "Office Notebook" / "NB-001" / "Stationery" / 15 / 120. Try edits, duplicate SKU, delete and search. Sign out and test the second user's isolation.
Stop the server with Ctrl+C. To run checks:
```cmd
npm test
npm run build
npm start
```
Stop npm start before using another dev server on the same port. Restart the server after editing .env.local.

## 4. Understand the architecture
```
Browser (React UI, Supabase Auth)
    | HTTP request with user's Bearer access token
    v
Next.js Route Handler (/api/products)
    | verifies user, validates input, calls Supabase
    v
Supabase PostgreSQL (products table + row-level security)
```
- app/page.js — client UI, login, dashboard, CRUD form
- app/layout.js — global layout and metadata
- app/globals.css — responsive CSS
- app/api/products/route.js — backend CRUD and authorization
- lib/supabase.js — browser-side Auth client
- lib/validation.mjs — reusable server validation
- supabase/schema.sql — PostgreSQL schema and RLS policies
- tests/validation.test.mjs — validation unit tests

API (requires a valid Bearer access token):
| Method | Path | Purpose |
|---|---|---|
| GET | /api/products | List own products |
| POST | /api/products | Create (name, sku, category, quantity, price) |
| PATCH | /api/products | Update (id and all five fields) |
| DELETE | /api/products?id=UUID | Delete |

Response examples: 200 success, 201 created, 400 invalid data, 401 unauthenticated, 404 missing/not owned, 409 duplicate SKU, 503 missing environment config. Use browser DevTools Network to inspect requests; don't include access tokens in screenshots. The list is capped at 1,000 products; pagination is an assigned improvement.

## 5. GitHub
Create a new empty private repository in your own GitHub account. From the project folder:
```cmd
git init
git add .
git status
git commit -m "Initial inventory project"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```
Before committing, confirm .env.local and node_modules are NOT staged. Never commit credentials or a real database export. Configure git user.name and user.email if Git requests them.

## 6. Vercel deployment
1. Go to https://vercel.com/new, connect your GitHub account and import the new repository.
2. Keep Framework Preset as Next.js, root directory as the repository root and use Node 22.x or 24.x (whichever Vercel offers from the supported versions).
3. Add both environment variables from .env.local to Vercel's environment settings for Production (and Preview if required).
4. Deploy. This is a server-enabled Next.js project: **do not use output: 'export'** or upload an out/ folder.
5. Open the deployed URL, sign in and test CRUD with the test account. Add the deployment URL to Supabase Authentication URL Configuration if you later implement email/redirect auth flows.
6. After changing environment variables, redeploy.

## 7. Troubleshooting
- "Connect your database": verify .env.local name, both variables and restart the server.
- Invalid login: verify confirmed test user in Supabase Auth, project URL and password.
- Database operation failed: verify the schema ran and RLS policies exist; check server logs. Do not disable RLS.
- Port already in use: close the other server or use the URL printed by Next.js.
- npm ci error: verify Node version, Internet and current directory. Do not delete the lockfile as a first resort.
- Vercel build error: test npm ci and npm run build locally, then confirm production environment variables.
- Windows PowerShell scripts blocked: select Command Prompt in VS Code instead of weakening system policy.

## 8. Official reference
- https://nextjs.org/docs/app/getting-started/route-handlers
- https://supabase.com/docs/guides/database/postgres/row-level-security
- https://supabase.com/docs/reference/javascript/auth-getuser
- https://vercel.com/docs/frameworks/full-stack/nextjs

See INTERN-ASSIGNMENT.md for the mandatory work and submission checklist.
