## Personal Finance Dashboard (Frontend Only)

### Overview
A clean, professional personal finance dashboard built with only HTML, CSS, and JavaScript. It is fully client-side and uses localStorage for persistence. No backend or build tools required.

### Key Features
- Overview: total balance, income, expenses, plus a “Spending by Category” donut chart
- Transactions: search, filter by type/category, sort by date/amount, add/edit via modal, delete, colored amounts (income green, expense red)
- Accounts: quick-link cards to real institutions (Chase, Amex, Vanguard)
- Theming: one-click light/dark toggle
- Responsive layout with compact typography and spacing

### Tech Stack
- HTML5, CSS3, vanilla JavaScript (ES6+)
- Icons: Tabler Icons Webfont CDN
- Charts: Chart.js CDN
- Storage: localStorage (`pf_data` key)

### Project Structure
```
PersonalFinance_project/
  index.html    # App shell and routes (Overview, Transactions, Accounts)
  styles.css    # Layout, theme, components, responsive rules
  app.js        # State, rendering, charts, transactions CRUD, routing
  README.md     # Project documentation
```

### How to Run
- Option A: Double-click `index.html` to open in your browser
- Option B (recommended): Use a local server for better caching/CORS behavior
  - VS Code: install Live Server → “Open with Live Server”
  - Python: `python -m http.server` (then open the shown URL)

### Data Model (localStorage)
The app persists a single object at `pf_data`:
```
{
  settings: { currency: "USD", theme: "light" },
  categories: [ { id, name, type: "income"|"expense" }, ... ],
  accounts: [ { id, name, institution, type, balance, url }, ... ],
  transactions: [
    { id, date: "YYYY-MM-DD", type: "income"|"expense", description,
      accountId, categoryId, amount: Number, tag }
  ]
}
```

### UI and Routes
- Overview (`#route-overview`)
  - Three stat cards: Total Balance, Income, Expenses
  - Donut chart: spending grouped by category for the current month
- Transactions (`#route-transactions`)
  - Search: matches description and account name
  - Filters: type (all/income/expense), category
  - Sorting: click Date/Amount table headers to toggle ASC/DESC
  - Add/Edit: modal with validation; persists to localStorage
  - Empty state: shown when filters/search match no rows
- Accounts (`#route-accounts`)
  - Cards linking out to real company websites in a new tab

### Notable UX Details
- Compact line lengths and paddings for better readability
- Focus-visible outlines for keyboard accessibility
- Income/expense coloring for quick scan in the table
- Mobile: collapsible sidebar, single-column stacking for stats and accounts

### Theming
- Toggle with the sun/moon icon in the header
- Respects a light/dark state via `data-theme` on `<html>`

### Charts
- Donut: Category spending in the current month
- Powered by Chart.js (no config/build step needed)

### Common Tasks
- Change default currency: edit `settings.currency` in `app.js` default data
- Add new categories/accounts: edit `DEFAULT_DATA` in `app.js`
- Seed more demo transactions: append to `DEFAULT_DATA.transactions`
- Reset demo data: open DevTools → Console → run:
  ```js
  localStorage.removeItem('pf_data'); location.reload();
  ```

### Code Walkthrough (high level)
- `app.js`
  - Storage helpers: JSON get/set for `pf_data`
  - Routing: shows/hides sections, updates active nav
  - Overview: computes period totals; renders donut chart
  - Transactions: filters, sorts, renders; modal to add/edit; delete
  - Accounts: renders cards with external links
  - Theme: writes `data-theme` attribute; updates toggle icon

### Accessibility
- Keyboard focus styles on interactive controls
- Sufficient color contrast in light and dark themes

### Performance
- Lightweight: no framework, no runtime build
- Chart instances are destroyed/rebuilt on render to prevent leaks

### Future Enhancements (optional)
- CSV export/import for transactions
- Inline editing and bulk actions in the transaction table
- Multiple date ranges and additional charts
- PWA support for offline install

### License
Free for personal or educational use. Replace or remove brand names/links as needed for your context.



