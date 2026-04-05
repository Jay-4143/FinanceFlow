# FinanceFlow Dashboard

A production-quality, beautiful, and fully-functional finance dashboard demonstrating excellent frontend development skills, modern design principles, and thoughtful UX. Built with **Vite**, **React 18**, **Zustand**, and **Recharts**.

## 📸 Screenshots

### 1. Dashboard Overview
![Dashboard Overview](public/screenshots/dashboard.png)

### 2. Transactions Manager
![Transactions Manager](public/screenshots/transactions.png)

### 3. Insights & Analytics
![Insights & Analytics](public/screenshots/insights.png)

### 4. Comprehensive Documentation
![Project Documentation](public/screenshots/docs.png)

---

## 🚀 Key Features

### Dashboard Overview
- **Metrics**: 4 animated summary cards (Balance, Income, Expenses, Savings Rate) with counting animations.
- **Charts**: Interactive Area chart for 12-month balance/income trends and a Donut chart for spending category breakdown.
- **Quick Stats**: Month-over-month percentage changes and comparisons.

### Transaction Management
- **Full CRUD**: Add, edit, and delete transactions (in Admin mode) utilizing an animated modal.
- **Advanced Filtering**: Filter by keyword (real-time search), exact date ranges, categories, amount ranges, and income/expense type.
- **Organization**: Sort entries across different headers, group by Day/Week/Month, and pagination support.
- **Bulk Actions**: Select multiple transactions for bulk deletion.

### Insights & Analytics
- **Spending Trends**: Horizontal bar charts displaying the top 5 expense categories.
- **Comparisons**: Visual grouped bar charts for income vs. expense over 6 months.
- **Budget Tracking**: Configurable category budgets with dynamic progress bars warning when approaching or exceeding limits.
- **Predictions**: Predictive insight algorithms generating end-of-month savings estimates based on average daily spending patterns.

### Advanced App Features
- **Local Storage Persistence**: All state (Transactions, themes, roles, budgets) hydrates perfectly on refresh via Zustand `subscribe`.
- **Role-Based Access (Admin/Viewer)**: Viewer acts as a read-only configuration, hiding all mutating UI elements (edit, delete, add).
- **Dark Mode**: Fully implemented design system gracefully supporting bright environments and dark environments using CSS custom properties.
- **Mock Data & API delay**: Realistically populated with 120+ transactions across 12 distinct categories with accurate descriptions. A faux API layer simulates 500-1000ms latency.
- **Exporting**: Download CSV/JSON summaries from custom filtered datasets or export rendered charts directly as PNGs.

## 🛠️ Tech Stack
- **Framework**: Vite + React 18
- **State Management**: Zustand
- **Visualizations**: Recharts
- **Icons**: Lucide React
- **Date Formatting**: `date-fns` & `Intl.NumberFormat`
- **Styling**: Vanilla CSS utilizing CSS Custom Properties for highly flexible theming

## 📦 Getting Started

### Installation
Clone the repository, verify Node.js is installed, and run the following execution commands:

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

### Reset Data
If you modify the transactions significantly and wish to revert to the initial 120 mock transactions dataset, click the **"Reset"** button located within the top-right header.

## 🧑‍💻 Architecture Highlights
- Uses a centralized **Zustand store** to cleanly separate state logic from UI rendering.
- Reusable UI wrapper components (`Card`, `Button`, `Modal`, `Badge`, `Skeleton`) build a consistent design language.
- Intersection Observers utilized within `Cards` and lists to cascade fade-up animations exclusively when scrolling into view.
- Comprehensive `helpers.js` utility separating pure computation functions out of complex React components.
