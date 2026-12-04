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

Data stays in LocalStorage in the current browser. There is no backend, account synchronization or exchange-rate conversion. JSON export/import includes financial records, but not receipt files or settings. PDF uses standard PDF fonts (full non-Latin text support is not guaranteed). Clearing browser data can remove expenses.

## Version 2.2

- Group budgets with 80% and exceeded warnings.
- Weekly/monthly schedules: generate outstanding occurrences explicitly from a group page (up to 60 per schedule per run).
- Restore validated JSON backups, audit log (last 100 changes), session-only undo/redo (up to 20 changes).
- IndexedDB receipt uploads (one JPEG, PNG, WebP or PDF per expense, maximum 5 MB); receipt files are not included in JSON or undo/redo.
- Demo data and help, individual CSV reports, toast messages and confirmation dialogs. Load demo populates five fictional groups, 17 members, 25 expenses, monthly schedules, active and closed groups, MAD/EUR budgets and partial/full settlements. This explicitly replaces the current financial workspace after confirmation; export your own records first.
- Settings for interface language (English/French/Arabic, with RTL and partial translations), default currency and chart visibility.
- Type checking of selected accounting modules, coverage, Lighthouse and Dependabot.

## Screenshots

Real Chromium screenshots captured with fictional demo data in Playwright CI.

![Desktop dashboard](docs/screenshots/dashboard-desktop.png)

![Mobile dashboard](docs/screenshots/dashboard-mobile.png)

![Group management](docs/screenshots/group-desktop.png)

[Live application](https://ahmed8elhaj.github.io/splitmate-v2/) · [CI results](https://github.com/ahmed8elhaj/splitmate-v2/actions) · [Changelog](CHANGELOG.md)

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
npm run typecheck
npm test
npm run coverage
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

Build command: `npm run build`. Output directory: `dist`. The Vite base is relative, so static subdirectory hosting works. Vercel: import this repository and select the Vite framework. GitHub Pages: set **Settings > Pages > Build and deployment > Source** to **GitHub Actions**, then run the deployment workflow or allow the verified CI workflow to deploy. Only a successful deployment provides a live URL.

The original team repository is credited above. This independent implementation was developed with ChatGPT assistance; its Git history records incremental changes.
