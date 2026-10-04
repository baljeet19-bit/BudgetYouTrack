# BudgetYouTrack

A React + Vite expense tracker written in JavaScript, with Tailwind CSS, React Router, Recharts, and Font Awesome. The existing dark glass design uses burgundy primary accents and purple/blue background glows.

## Run and verify

```sh
npm install
npm run dev
npm run test
npm run lint
npm run build
```

The focused tests use Node's built-in test runner, so no testing dependency is required.

## Connected pages

| Route | Behavior |
| --- | --- |
| `/` | Lifetime income, expense, balance, five newest transactions, and category spending |
| `/transaction` | Add, edit, cancel, delete, and filter transactions by type, category, and month |
| `/categories` | Add, rename, and safely delete shared categories |
| `/budgets` | Monthly category budgets with actual spending, remaining amounts, and progress |
| `/reports` | Monthly summaries, category spending, and responsive comparison charts |

`/transactions` redirects to `/transaction`. Budgets and Reports initially select the current local month; existing sample transactions are dated September 2026.

## Sample data and session state

`App.jsx` owns one data object containing `transactions`, `categories`, and `budgets`. Pages receive this data and mutation callbacks through props. Form values, filters, and edit selections stay local to their components. Totals, chart data, and budget progress are derived by the shared helpers in `src/utils/finance.js`; monetary calculations sum integer paise.

Transaction and budget category references remain category names. Renaming a category updates linked transactions and budgets atomically. Deleting a category is blocked while either collection references it. Budgets are unique by category and calendar month. Usage below 70% is normal, 70–100% warns, and above 100% is exceeded; the progress bar caps at 100% while showing actual usage and negative remaining amounts.

Every fresh load starts with four sample transactions, seven categories, and no budgets, created by `src/data/defaultData.js`. Add, edit, and delete work in shared React state during the session. Navigating between pages keeps these changes; refreshing resets all three collections to the defaults. The app does not read or write localStorage or save data to a server.

## Browser acceptance checks

Verify category creation appears in both forms, transaction changes update Dashboard/Budgets/Reports, category renames update linked records, and category deletion is blocked by transactions or budgets. Check budget duplication and warning/exceeded states, combined transaction filters, edit cancellation, report month changes, and reset to sample data after refresh. Test every route, mobile menu, active links, keyboard focus, and chart/layout sizing at 320px, tablet, and desktop widths.

## Implementation file inventory

Updated:

- `src/App.jsx`
- `src/pages/Transaction.jsx`, `src/pages/Categories.jsx`, `src/pages/Budgets.jsx`, `src/pages/Reports.jsx`
- `src/components/AddTransaction.jsx`, `src/components/TransactionList.jsx`, `src/components/ExpanseChart.jsx`, `src/components/ExpanseOverview.jsx`
- `src/components/layout/Dashboard.jsx`, `src/components/layout/Navbar.jsx`, `src/components/layout/SummaryCard.jsx`
- `src/index.css`, `index.html`, `package.json`, `README.md`

Added:

- `src/components/BudgetCard.jsx`, `src/components/BudgetForm.jsx`, `src/components/IncomeExpenseChart.jsx`, `src/components/EmptyState.jsx`, `src/components/FieldError.jsx`
- `src/data/categories.js`, `src/data/defaultData.js`, `src/utils/finance.js`
- `tests/finance.test.js`

Removed files: `src/App.css`, `src/script.js`, and the superseded localStorage helper and tests.
