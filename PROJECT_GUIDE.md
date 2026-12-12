# Project Guide: Expense Tracker Starter

This guide explains how the **Expense Tracker** (`finance-tracker`) starter project is structured, how data flows through it, and what quirks/bugs currently exist in the codebase.

---

## 1. Tech Stack & Scripts

Configured in `package.json`:

- **Framework:** React `^19.2.0` (`react`, `react-dom`)
- **Build Tool / Dev Server:** Vite `^7.2.4` with `@vitejs/plugin-react`
- **Linter:** ESLint `^9.39.1` (configured in `eslint.config.js`)

Available npm scripts:

| Command | Action |
| --- | --- |
| `npm run dev` | Starts the Vite development server (default: `http://localhost:5173`) |
| `npm run build` | Builds the production bundle with Vite |
| `npm run lint` | Runs ESLint across the project |
| `npm run preview` | Previews the production build locally |

---

## 2. Folder & File Structure

```text
expense-tracker-starter/
├── index.html              # HTML shell with <div id="root"> and entry script
├── package.json            # Dependencies and npm scripts
├── vite.config.js          # Vite configuration with React plugin
├── eslint.config.js        # ESLint rules for JS/JSX and React hooks/refresh
├── public/
│   └── vite.svg            # Favicon referenced in index.html
└── src/
    ├── main.jsx            # React entry point mounting <App /> into #root
    ├── index.css           # Global reset and base body styles
    ├── App.jsx             # Root container holding shared transactions state & composition
    ├── App.css             # Layout and component styling
    ├── components/
    │   ├── Summary.jsx         # Computes and renders Income, Expenses, and Balance cards
    │   ├── TransactionForm.jsx # Local form state, validation, and transaction submission
    │   └── TransactionList.jsx # Local filter state and filtered transactions table
    └── assets/
        └── react.svg       # Default Vite template asset (currently unused)
```

---

## 3. Architecture & Application Flow

1. **`index.html`** defines `<div id="root"></div>` and loads `/src/main.jsx` as an ES module.
2. **`src/main.jsx`** imports `index.css` and renders `<App />` inside React's `<StrictMode>`.
3. **`src/App.jsx`** acts as the top-level state owner and layout shell, delegating calculations, form handling, filtering, and rendering to three focused child components in `src/components/`.

### Component Hierarchy & Data Flow

```text
App (owns `transactions`, `CATEGORIES`, `handleAddTransaction`, `handleDeleteTransaction`)
 ├── Summary            ← props: { transactions }
 ├── TransactionForm    ← props: { categories, onAddTransaction }
 └── TransactionList    ← props: { transactions, categories, onDeleteTransaction }
```

- **State ownership:** Shared transaction data (`transactions`) is lifted to `App.jsx`, while UI-specific state (`description`, `amount`, `type`, `category` in `TransactionForm`; `filterType`, `filterCategory` in `TransactionList`) is colocated inside the child component that uses it.
- **Unidirectional flow:** `App` passes `transactions` down to `Summary` and `TransactionList`, `handleAddTransaction` down to `TransactionForm` to append newly submitted transactions, and `handleDeleteTransaction` down to `TransactionList` to remove transactions by `id`.

### State Across Components

| Component | State Variable | Purpose | Initial Value |
| --- | --- | --- | --- |
| `App.jsx` | `transactions` | List of income/expense records | 8 hardcoded sample transactions |
| `TransactionForm.jsx` | `description` | Controlled input for new item description | `""` |
| `TransactionForm.jsx` | `amount` | Controlled input for new item amount | `""` |
| `TransactionForm.jsx` | `type` | Controlled select (`"income"` or `"expense"`) | `"expense"` |
| `TransactionForm.jsx` | `category` | Controlled select from `categories` prop | `"food"` |
| `TransactionList.jsx` | `filterType` | Filter transactions by type | `"all"` |
| `TransactionList.jsx` | `filterCategory` | Filter transactions by category | `"all"` |

Available categories (`CATEGORIES` constant in `App.jsx`):
`food`, `housing`, `utilities`, `transport`, `entertainment`, `salary`, `other`.

### Core Operations by Component

- **Summary Totals (`src/components/Summary.jsx`):** Uses `sumByType` to sum numeric `amount` values from `transactions` for `totalIncome` (`"income"`) and `totalExpenses` (`"expense"`), then computes `balance = totalIncome - totalExpenses`.
- **Adding Transactions (`src/components/TransactionForm.jsx`):**
  - Prevents full page reload via `e.preventDefault()`.
  - Parses `amount` with `Number(amount)` and ignores submission if `description`, `amount`, or the parsed number (`Number.isNaN`) is invalid.
  - Creates a new transaction with `id: Date.now()`, numeric `amount`, and today's `YYYY-MM-DD` date (`new Date().toISOString().split('T')[0]`).
  - Passes the new transaction to `onAddTransaction` (`handleAddTransaction` in `App.jsx`, which appends to `transactions`) and resets form fields back to defaults.
- **Filtering & Deleting (`src/components/TransactionList.jsx`):** Filters `transactions` against both `filterType` and `filterCategory` to produce `filteredTransactions`, and invokes `onDeleteTransaction(t.id)` (`handleDeleteTransaction` in `App.jsx`) when a row's `Delete` button is clicked.
- **Persistence:** State lives only in React memory (`useState` in `App.jsx`), so refreshing the page resets everything back to the 8 initial transactions.

---

## 4. UI Sections

`App.jsx` renders four main blocks styled by `App.css`:

1. **Header (`App.jsx`):** Title (`Finance Tracker`) and subtitle (`Track your income and expenses`).
2. **Summary Cards (`Summary.jsx`, `.summary`):** Three side-by-side cards showing **Income** (green), **Expenses** (red), and **Balance**.
3. **Add Transaction Form (`TransactionForm.jsx`, `.add-transaction`):** Inputs for description, amount, type, category, and an `Add` button.
4. **Transactions Table (`TransactionList.jsx`, `.transactions`):** Filter dropdowns (`All Types`, `All Categories`) above a table displaying `Date`, `Description`, `Category`, signed `Amount` (`+$...` or `-$...`), and an `Action` column with a `.delete-btn` `Delete` button per row.

---

## 5. Known Quirks & Fixed Issues

As noted in `README.md`, this starter project intentionally included issues meant to be improved:

1. **String Concatenation Bug in Totals (Fixed):**
   - Previously, `amount` values were stored as strings in initial state and from `<input type="number">`, causing `.reduce((sum, t) => sum + t.amount, 0)` to concatenate strings instead of adding numbers.
   - Now, initial `transactions` entries in `src/App.jsx` store numeric `amount` values, `TransactionForm.jsx` parses `Number(amount)` before submitting, and `Summary.jsx` sums them cleanly (`totalIncome`: `5000`, `totalExpenses`: `2370`, `balance`: `2630`).
2. **Monolithic Component (Fixed):**
   - Previously, all data, helpers, and UI sections lived inside `App.jsx`.
   - Now separated into `src/components/Summary.jsx`, `src/components/TransactionForm.jsx`, and `src/components/TransactionList.jsx`, with `App.jsx` managing shared `transactions` state and component composition.
3. **Mismatched Sample Data (`src/App.jsx` line 14):**
   - `"Freelance Work"` (`id: 4`, `amount: 800`, `category: "salary"`) has `type: "expense"` instead of `"income"`.
4. **Delete Button Implementation (Fixed):**
   - `.delete-btn` in `src/App.css` was previously unused with no delete button or handler.
   - Now wired to `handleDeleteTransaction` in `src/App.jsx` and rendered in the `Action` column of `src/components/TransactionList.jsx`.
