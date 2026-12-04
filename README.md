# SplitMate v2

An independent frontend rebuild of the shared [SplitMate](https://github.com/ahmed8elhaj/SplitMate) training project. Built with HTML, Tailwind CSS utilities (CDN), and vanilla JavaScript ES modules. No custom CSS or backend.

## Features

- Dashboard with group/member/expense counts and totals separated by currency.
- Group creation, editing, closing/reopening, deletion, search, sorting and status filtering.
- Member management with duplicate-name and transaction-reference checks.
- Expense CRUD, selected participants, equal splitting, category/payer/search filters and sorting.
- Exact integer-cent balances, suggested settlements, partial/full payments, persistent history and last-payment undo.
- LocalStorage, input validation, responsive layouts, keyboard-accessible native dialogs.

## Run locally

Open a terminal in this folder, then run `python -m http.server 8000` (or `npm start`, which downloads `serve` if needed). Visit http://localhost:8000. An internet connection is needed for the Tailwind CDN; use a compiled Tailwind build before deploying for production. Data is stored in this browser only; this is not a multi-user synchronized service. Currency totals are not converted. The original project's saved data is not migrated. Only equal splits are supported. Editing/deleting expenses with settlement history requires undoing those payments first.

## Tests

`npm test` (Node 22 recommended). The test suite checks model behavior and cent rounding. Each named application/model function was added in its own Git commit; setup, documentation, integration and tests have separate commits.

## Code formatting

Run `npm install` to install development dependencies, then `npm run format` to format the code or `npm run format:check` to verify it. VS Code settings enable Prettier on save (install the recommended extension).

## Structure

```text
index.html
js/
  app.js              # application entry point
  model.js            # public domain API
  config/             # constants and Tailwind utility tokens
  storage/            # LocalStorage persistence
  state/              # session and selectors
  services/           # groups, members, expenses, balances, payments
  utils/              # IDs, money, filters, HTML escaping
  ui/                 # shared components, cards, dialogs, DOM references
  views/              # page renderers
  events/             # actions, filters, navigation
 tests/                # domain unit tests
```

The new implementation and commits were generated with ChatGPT; the original collaborative repository is credited above and remains unchanged.
