# SplitMate v2

A standalone rebuild of the collaborative [SplitMate training project](https://github.com/ahmed8elhaj/SplitMate). A responsive expense-sharing web application using Vanilla JavaScript ES modules, locally compiled Tailwind CSS and Vite.

## Features

- Groups, members and expenses: create, edit, delete, close and reopen groups.
- Equal, percentage and custom amount splitting with integer-cent accounting.
- Suggested settlements, partial payments, payment history and undo.
- Spending charts by category and month, separated by currency.
- Persistent dark mode, responsive layouts and keyboard-friendly native dialogs.
- Downloadable PDF and CSV reports and JSON data backups.
- PWA manifest and service worker: use the production build offline after the first successful online visit.

Data stays in LocalStorage in the current browser. There is no backend, account synchronization or exchange-rate conversion. The JSON export is a backup, not an import feature. PDF uses standard PDF fonts (full non-Latin text support is not guaranteed). Clearing browser data can remove expenses.

## Getting started

Node.js 22.12+ and npm are required.

```bash
npm ci
npm run dev
```

Open the local URL printed by Vite.

```bash
npm run build
npm run preview
```

Test the production build to use the service worker. Installability varies by browser and requires HTTPS or localhost.

## Quality checks

```bash
npm run format
npm run format:check
npm run lint
npm test
npx playwright install chromium
npm run build
npm run test:e2e
```

Prettier formats the project. ESLint detects JavaScript errors; Husky and lint-staged check changed files before a local commit. GitHub Actions runs quality checks in CI.

## Architecture

```text
js/
  app.js             # entry point
  config/            # Tailwind tokens and constants
  services/          # business rules, splitting, analytics, exports
  storage/           # LocalStorage
  state/             # session and selectors
  utils/             # money, IDs, escaping, filters
  ui/                # components, dialogs, theme, connection status
  views/             # page renderers and charts
  events/            # application event handlers
styles/              # Tailwind source
public/              # PWA assets
tests/               # Node unit tests
e2e/                 # Playwright browser tests
```

## Deployment

Build command: `npm run build`. Output directory: `dist`. The Vite base is relative, so static subdirectory hosting works. Vercel: import this repository and select the Vite framework. GitHub Pages: set **Settings > Pages > Build and deployment > Source** to **GitHub Actions**, then run the deployment workflow. Only a successful deployment provides a live URL.

The original team repository is credited above. This independent implementation was developed with ChatGPT assistance; its Git history records incremental changes.
