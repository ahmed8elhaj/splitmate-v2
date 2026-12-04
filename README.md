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

## Structure
- `index.html`: responsive shell using Tailwind classes.
- `js/model.js`: data and accounting functions.
- `js/app.js`: rendering, dialogs and event handlers.
- `tests/model.test.js`: unit tests.

The new implementation and commits were generated with ChatGPT; the original collaborative repository is credited above and remains unchanged.
