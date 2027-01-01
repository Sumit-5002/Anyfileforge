# Project structure

AnyFileForge is a React and Vite application with an optional Express API. Keep feature UI near its route and reusable processing logic in `src/services/`.

```text
.
├── .github/workflows/       # Firebase and Render CI/deploy workflows
├── public/                  # Files served from the site root (ads.txt, robots.txt, sitemap.xml)
├── scripts/                 # Build-time helpers, including sitemap generation
├── server/                  # Optional Express API and API route handlers
├── src/
│   ├── app/                  # App shell and route mounting
│   ├── components/           # Shared UI, layout, and metadata
│   ├── config/               # Firebase, routes, and canonical site URL
│   ├── contexts/             # Authentication and app-wide state
│   ├── data/                 # Tool catalog metadata
│   ├── features/             # Route pages and tool runners
│   ├── hooks/                # Shared React hooks
│   ├── locales/              # English, Spanish, and Hindi translations
│   ├── services/             # File processing and Firebase/API access
│   ├── styles/               # Global styles
│   └── utils/                # Pure helpers
├── index.html                # Vite entry HTML and default SEO metadata
├── firebase.json             # Firebase Hosting configuration
├── package.json              # Frontend scripts and dependencies
└── vite.config.js            # React, PWA, and production build configuration
```

## Common commands

```bash
npm ci
npm run dev
npm run lint
npm run build
npm run preview
```

The build generates `public/sitemap.xml` from public routes and tool entries that have registered runners. Vite copies the resulting sitemap and other public files into `dist/` for Firebase Hosting.

Run the API separately with `cd server && npm ci && npm run dev`. Set `VITE_SERVER_URL` to the API origin; local development defaults to `http://localhost:5000`, while production needs the public HTTPS Render URL in the GitHub Actions secret.
