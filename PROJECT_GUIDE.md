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
    ├── App.jsx             # Main application state, logic, and UI
    ├── App.css             # Layout and component styling
    └── assets/
        └── react.svg       # Default Vite template asset (currently unused)
```

---

## 3. Application Flow

1. **`index.html`** defines `<div id="root"></div>` and loads `/src/main.jsx` as an ES module.
2. **`src/main.jsx`** imports `index.css` and renders `<App />` inside React's `<StrictMode>`.
3. **`src/App.jsx`** holds all state, calculations, filtering, form handling, and rendering in a single component.

### State in `App.jsx`

| State Variable | Purpose | Initial Value |
| --- | --- | --- |
| `transactions` | List of income/expense records | 8 hardcoded sample transactions |
| `description` | Controlled input for new item description | `""` |
| `amount` | Controlled input for new item amount | `""` |
| `type` | Controlled select (`"income"` or `"expense"`) | `"expense"` |
| `category` | Controlled select from `categories` list | `"food"` |
| `filterType` | Filter transactions by type | `"all"` |
| `filterCategory` | Filter transactions by category | `"all"` |

Available categories (`categories` array):
`food`, `housing`, `utilities`, `transport`, `entertainment`, `salary`, `other`.

### Core Operations in `App.jsx`

- **Summary Totals:** Uses `sumByType` to sum numeric `amount` values for `totalIncome` (`"income"`) and `totalExpenses` (`"expense"`), then computes `balance = totalIncome - totalExpenses`.
- **Filtering:** Applies `filterType` and `filterCategory` sequentially to produce `filteredTransactions`.
- **Adding Transactions (`handleSubmit`):**
  - Prevents full page reload via `e.preventDefault()`.
  - Parses `amount` with `Number(amount)` and ignores submission if `description`, `amount`, or the parsed number (`Number.isNaN`) is invalid.
  - Creates a new transaction with `id: Date.now()`, numeric `amount`, and today's `YYYY-MM-DD` date (`new Date().toISOString().split('T')[0]`).
  - Appends the transaction to `transactions` and resets form fields back to defaults.
- **Persistence:** State lives only in React memory (`useState`), so refreshing the page resets everything back to the 8 initial transactions.

---

## 4. UI Sections

`App.jsx` renders four main blocks styled by `App.css`:

1. **Header:** Title (`Finance Tracker`) and subtitle (`Track your income and expenses`).
2. **Summary Cards (`.summary`):** Three side-by-side cards showing **Income** (green), **Expenses** (red), and **Balance**.
3. **Add Transaction Form (`.add-transaction`):** Inputs for description, amount, type, category, and an `Add` button.
4. **Transactions Table (`.transactions`):** Filter dropdowns (`All Types`, `All Categories`) above a table displaying `Date`, `Description`, `Category`, and signed `Amount` (`+$...` or `-$...`).

---

## 5. Known Quirks & Fixed Issues

As noted in `README.md`, this starter project intentionally included issues meant to be improved:

1. **String Concatenation Bug in Totals (Fixed in `src/App.jsx`):**
   - Previously, `amount` values were stored as strings in initial state and from `<input type="number">`, causing `.reduce((sum, t) => sum + t.amount, 0)` to concatenate strings instead of adding numbers.
   - Now, initial `transactions` entries store numeric `amount` values, `handleSubmit` parses `Number(amount)` before adding to `transactions`, and `sumByType` sums them cleanly (`totalIncome`: `5000`, `totalExpenses`: `2370`, `balance`: `2630`).
2. **Mismatched Sample Data (`src/App.jsx` line 9):**
   - `"Freelance Work"` (`id: 4`, `amount: 800`, `category: "salary"`) has `type: "expense"` instead of `"income"`.
3. **Unused Delete Button Styling (`src/App.css` lines 141–148):**
   - `.delete-btn` is styled in `App.css`, and there are empty lines in the `<table>` markup in `App.jsx`, but no delete button or delete handler is implemented yet.
4. **Monolithic Component:**
   - All data, helpers, and UI sections live inside `App.jsx` rather than separated into components (e.g., `Summary`, `TransactionForm`, `TransactionList`).
