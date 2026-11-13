# BudgetYouTrack

A React + Vite expense tracker written in JavaScript, with Tailwind CSS, React Router, Recharts, and Font Awesome.

- `frontend/` contains the React app, static assets, build configuration, and tests.
- `backend/` is reserved for the server. The app currently saves data in the browser.

## Run and verify

```sh
cd frontend
npm ci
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
| `/data` | Download a backup, restore a backup, or load sample records |

`/transactions` redirects to `/transaction`. Budgets and Reports initially select the current local month; existing sample transactions are dated September 2026.

## Browser storage and backups

`frontend/src/App.jsx` owns one data object containing `transactions`, `categories`, and `budgets`. Pages receive this data and mutation callbacks through props. Form values, filters, and edit selections stay local to their components. The shared helpers in `frontend/src/utils/finance.js` derive totals, chart data, and budget progress. Monetary calculations sum integer paise.

Transaction and budget category references remain category names. Renaming a category updates linked transactions and budgets atomically. Deleting a category is blocked while either collection references it. Budgets are unique by category and calendar month. Usage below 70% is normal, 70–100% warns, and above 100% is exceeded; the progress bar caps at 100% while showing actual usage and negative remaining amounts.

New users start with seven categories and empty transactions and budgets. Changes save together to this browser's localStorage under `budgetyoutrack:data` and survive a refresh or reopening. If the browser cannot save, the app keeps the working records in memory and offers **Retry** and **Download backup**. Unreadable saved data stays intact until explicitly replaced. When another tab changes the saved data, choose **Use saved version** or **Download backup and keep this version** before automatic saving resumes.

Use **Data → Download backup** to save a versioned JSON file with all three collections. Keep it somewhere you trust because it contains your financial data. **Restore backup** checks the whole file and shows its record counts before you confirm replacement. Save a backup before clearing browser data or moving to another device.

**Try sample data** on an empty Dashboard or the Data page offers to replace your records with four sample transactions. Back up your current records first if you want to keep them. Select September 2026 in Reports to view the samples.

After deleting a transaction or budget, **Undo** restores the most recent deletion. The notice follows you between pages and remains until you dismiss it, change the data again, or refresh.

## Browser acceptance checks

- Add a ₹450 Food expense and a budget for the same month. Verify both records and their calculated totals after refresh and reopening. Export from Data, then restore into a fresh browser profile and verify the counts and totals again.
- Try an invalid or unsupported backup, then cancel a valid restore. Confirm both leave the existing records intact. Confirm sample replacement and select September 2026 in Reports.
- Check storage failures, unreadable saved data, and edits from two tabs. Verify unsaved records remain available to export and the app preserves the saved copy until you choose a version.
- Rename a category used by a transaction and a budget. Verify both references update and category deletion is blocked. Delete a transaction or budget, navigate, and undo. Check both the deletion and restoration survive refresh.
- Test duplicate budgets, warning and exceeded states, combined transaction filters, edit cancellation, and report month changes. Check every route, keyboard focus, the mobile menu, and layouts at 320px, tablet, and desktop widths.
