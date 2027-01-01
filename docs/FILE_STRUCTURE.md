# Project Structure

AnyFileForge is a React 19 + Vite 7 application where **all 65 file tools run 100% client-side (serverless)** in the browser. Firebase (Auth + Firestore) is used exclusively for user accounts, **Projects**, and **Team Collaborators**.

```text
.
├── .github/workflows/       # Firebase Hosting & Render CI/deploy workflows
├── docs/                    # Architecture & project documentation
│   ├── architecture/
│   ├── FILE_STRUCTURE.md
│   ├── INTEGRATION_TODO.md
│   └── PROJECT_SUMMARY.md
├── public/                  # Static site assets (robots.txt, sitemap.xml, PROFILE.webp, icons)
├── scripts/                 # Build-time helpers (generate-sitemap.js)
├── server/                  # Legacy optional Express API (not used by client-side tools)
├── src/
│   ├── app/                 # App shell, routes, and ScrollToTop
│   ├── components/          # Shared UI (MathBlock, ToolCard, etc.), layout, meta, and PWA
│   ├── config/              # Firebase, i18n, routes, and canonical site URL
│   ├── contexts/            # AuthContext and ModeContext
│   ├── data/                # Tool catalog metadata (toolsData, engineerTools, researcherTools)
│   ├── features/
│   │   ├── about/
│   │   ├── auth/
│   │   ├── error/
│   │   ├── home/
│   │   ├── legal/
│   │   ├── pricing/
│   │   ├── profile/
│   │   ├── projects/        # Firebase-backed projects, collaborators, and Workflow Checklist
│   │   └── tools/
│   │       └── runners/     # 65 lazy-loaded client-side tool runners
│   │           ├── common/  # ToolWorkspace, GenericFileTool, PageGrid
│   │           ├── data/    # CsvToExcelTool, ExcelAuditTool
│   │           ├── document/# EpubToPdfTool
│   │           ├── image/   # 13 image tools
│   │           ├── media/   # AudioTrimTool, AudioSamplerTool, ObjViewerTool
│   │           ├── pdf/     # 28 PDF tools + diff viewer
│   │           ├── researcher/ # HDF5, Parquet, NetCDF, FASTA, FASTQ, MAT, PCAP, IPYNB, DOI
│   │           └── text/    # Markdown Workspace, LaTeX, BibTeX, JSON, CSV, Regex, Base64
│   ├── hooks/               # Shared React hooks
│   ├── locales/             # English, Spanish, and Hindi translations
│   ├── pwa/                 # Service worker registration
│   ├── services/            # Modular browser processors (pdf/, image/, researcher/) & Firebase services
│   ├── styles/              # index.css and utilities.css
│   └── utils/               # Pure helpers
├── .editorconfig            # Formatting consistency (UTF-8, LF, indentation)
├── eslint.config.js         # ESLint flat config
├── firebase.json            # Firebase Hosting & Firestore config
├── firestore.indexes.json   # Firestore index config
├── firestore.rules          # Firestore security rules (users, public_profiles, user_email_lookup, projects)
├── jsconfig.json            # @/* -> src/* path aliases
├── package.json             # Frontend scripts and dependencies
└── vite.config.js           # React, PWA, path aliases, and production build configuration
```

## Common Commands

```bash
npm install      # Install dependencies
npm run dev      # Start Vite dev server
npm run test     # Run Node unit tests (src/**/*.test.js)
npm run lint     # Run ESLint
npm run build    # Generate sitemap (56 URLs) and build dist/
npm run preview  # Preview production build
```

The build generates `public/sitemap.xml` from public routes and registered tool runners. Firebase Hosting deploys `dist/` automatically via GitHub Actions on push to `main`.
