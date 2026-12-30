# File structure plan

## Goals

- Make the app, API, tooling, and deployment boundaries obvious.
- Keep a feature's route, UI, styles, and page metadata together.
- Keep pure processing and external-service calls out of presentation components.
- Make imports and tests local to the code they cover.
- Preserve stable routes and deploy commands while moving files.
- Avoid moving generated files, secrets, or user data into source control.

## Proposed structure

```text
.
├── apps/
│   ├── web/                         # React + Vite website
│   │   ├── public/                  # robots, ads.txt, icons, sitemap output
│   │   └── src/
│   │       ├── app/                 # Providers, route table, app shell
│   │       ├── features/
│   │       │   ├── auth/
│   │       │   ├── home/
│   │       │   ├── tools/
│   │       │   │   ├── catalog/     # Tool metadata, filters, categories
│   │       │   │   ├── runners/     # One directory per tool domain
│   │       │   │   └── workspace/   # Shared tool workspace UI
│   │       │   ├── projects/
│   │       │   ├── profile/
│   │       │   └── legal/
│   │       ├── shared/
│   │       │   ├── components/
│   │       │   ├── hooks/
│   │       │   └── lib/             # Firebase and browser integrations
│   │       ├── services/            # Processing and API clients
│   │       ├── locales/
│   │       └── styles/
│   └── api/                         # Current server/ Express app
│       ├── routes/
│       ├── middleware/
│       ├── services/
│       └── server.js
├── packages/
│   └── shared/                      # Only genuinely shared schemas/constants
├── scripts/                        # Build-time sitemap and maintenance scripts
├── docs/                           # Setup, architecture, deployment, decisions
├── .github/workflows/
├── firebase.json
├── package.json                    # Workspace scripts and shared dev tools
└── README.md
```

## Placement rules

1. Route pages and feature-only components live inside `features/<feature>/`.
2. Components belong in `shared/components/` only after at least two features use them.
3. Tool runner UI and its styles stay in the same runner folder. File processing logic belongs in a domain service module.
4. Firebase, HTTP, and browser APIs are wrapped behind `shared/lib/` or service modules.
5. Each module imports through relative paths within its feature; use aliases only for shared modules if they materially shorten imports.
6. Tests are placed beside their implementation as `*.test.js` or `*.test.jsx`.
7. `dist/`, dependency folders, caches, uploads, and environment files are generated/private and never source modules.

## Migration order

### Phase 0: Stabilize the current repository

- Keep the existing `src/` and `server/` paths while fixing lint and build errors.
- Make the actual route/tool registry the source of truth for sitemap URLs.
- Document current commands and required environment names accurately.
- Confirm Firebase and Render deploys before moving directories.

### Phase 1: Establish app boundaries without moving files

- Add clear `features`, `shared`, `services`, and `config` ownership rules.
- Consolidate duplicate tool catalog and runner lookup logic.
- Separate auth context and hooks from component-only exports.
- Move tests beside the modules they exercise.

### Phase 2: Move backend to `apps/api`

- Move `server/` to `apps/api/` in one commit.
- Update Render root directory to `apps/api`, build command to `npm ci && npm run build`, and start command to `npm start`.
- Update GitHub workflow working directories and lockfile paths in the same commit.
- Deploy and check `/api/health` before proceeding.

### Phase 3: Move frontend to `apps/web`

- Move `src/`, `public/`, `index.html`, and `vite.config.js` together.
- Update Firebase Hosting public output to `apps/web/dist` and workflow working directory.
- Update sitemap generation, ESLint scope, environment examples, and package scripts together.
- Keep the public site URL, route paths, and verification files unchanged.

### Phase 4: Add workspaces only where useful

- Use npm workspaces for `apps/web`, `apps/api`, and `packages/shared` if dependency ownership remains clear.
- Keep frontend and API lockfile strategy consistent; avoid duplicated root/server dependency installs.
- Create `packages/shared` only for code actually imported by both runtime applications.

## Completion checks for each phase

- A clean install works from the documented command.
- Lint and production build pass.
- Direct navigation to public routes works after deploy.
- Firebase verification, sitemap, robots, and ads.txt return their exact contents.
- Render `/api/health` returns HTTP 200 and the deployed commit matches GitHub `main`.
- Auth, tool routes, representative file conversions, and deploy workflows have been checked.

## Current blockers to clear before the moves

- ESLint still reports hook and effect errors in file preview components and several tool runners.
- Spreadsheet package `xlsx` has published advisories and npm reports no safe in-range fix; spreadsheet features depend on it, so it needs a replacement evaluation.
- Large PDF/WASM chunks need explicit lazy-loading and chunk review.
- Render currently reports a deployment from an older commit; verify current health and deploy before a path migration.
- AdSense review status and manual ad slot IDs are managed in the AdSense account, not by repository structure.
