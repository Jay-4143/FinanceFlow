import { Shield, Eye, Download, Moon, Sun, Database, BarChart2, ArrowLeftRight, Lightbulb, Layout } from 'lucide-react';

export default function Documentation() {
  return (
    <div className="page-container docs-page">
      <div className="page-header">
        <h1>Documentation</h1>
        <p className="text-secondary">Guide to using FinanceFlow Dashboard</p>
      </div>

      <div className="docs-grid">
        <DocSection
          icon={<Layout size={22} />}
          title="Feature Overview"
          content={
            <>
              <p>FinanceFlow is a comprehensive finance dashboard featuring:</p>
              <ul>
                <li><strong>Dashboard:</strong> Summary cards with animated counters, balance trend chart, and spending breakdown donut chart.</li>
                <li><strong>Transactions:</strong> Full transaction management with search, filters, sorting, grouping, and pagination.</li>
                <li><strong>Insights:</strong> Analytics including top spending categories, monthly comparisons, budget tracking, and predictive insights.</li>
                <li><strong>Role-Based Access:</strong> Admin and Viewer roles with appropriate permissions.</li>
                <li><strong>Dark Mode:</strong> Beautiful theme switching with persistence.</li>
                <li><strong>Data Persistence:</strong> All data saved to localStorage.</li>
              </ul>
            </>
          }
        />

        <DocSection
          icon={<Shield size={22} />}
          title="Role-Based Access Control"
          content={
            <>
              <p>Switch roles using the dropdown in the header:</p>
              <ul>
                <li><strong>Admin:</strong> Full access — add, edit, delete transactions, bulk actions, export data, manage categories and budgets.</li>
                <li><strong>Viewer:</strong> Read-only access — view all data, charts, and transactions but cannot modify anything.</li>
              </ul>
              <p>The current role is displayed as a colored badge. When a viewer tries restricted actions, appropriate indicators will be shown.</p>
            </>
          }
        />

        <DocSection
          icon={<ArrowLeftRight size={22} />}
          title="Managing Transactions"
          content={
            <>
              <p><strong>Adding:</strong> Click "Add Transaction" button (Admin only). Fill in the form with type, description, amount, date, and category.</p>
              <p><strong>Editing:</strong> Click the edit icon on any transaction row (Admin only).</p>
              <p><strong>Deleting:</strong> Click delete icon on a single transaction, or select multiple and use bulk delete (Admin only).</p>
              <p><strong>Recurring:</strong> Mark transactions as recurring when adding/editing.</p>
            </>
          }
        />

        <DocSection
          icon={<BarChart2 size={22} />}
          title="Filters & Search"
          content={
            <>
              <p><strong>Search:</strong> Type in the search bar to filter transactions by description, category, ID, or amount in real-time.</p>
              <p><strong>Filters:</strong> Click "Filters" button to reveal advanced filters:</p>
              <ul>
                <li>Filter by transaction type (Income/Expense/All)</li>
                <li>Filter by date range</li>
                <li>Filter by amount range (min-max)</li>
                <li>Filter by one or more categories</li>
              </ul>
              <p><strong>Sorting:</strong> Click column headers to sort by description, category, or amount.</p>
              <p><strong>Grouping:</strong> Use the grouping dropdown to organize transactions by day, week, or month.</p>
            </>
          }
        />

        <DocSection
          icon={<Download size={22} />}
          title="Export Functionality"
          content={
            <>
              <p>Export your transaction data in multiple formats:</p>
              <ul>
                <li><strong>CSV:</strong> Exports all filtered/searched transactions as a comma-separated file.</li>
                <li><strong>JSON:</strong> Exports data as a structured JSON file.</li>
                <li><strong>Chart PNG:</strong> On chart cards (Admin), click the download icon to save charts as images.</li>
              </ul>
              <p>Exports always respect your current filters and search, so you can export just the data you need.</p>
            </>
          }
        />

        <DocSection
          icon={<Moon size={22} />}
          title="Dark Mode"
          content={
            <>
              <p>Toggle dark mode using the sun/moon icon in the top-right corner of the header. The theme preference is automatically saved to localStorage and will persist across sessions.</p>
              <p>All charts, cards, and UI elements are fully themed for both light and dark modes.</p>
            </>
          }
        />

        <DocSection
          icon={<Database size={22} />}
          title="Data & Persistence"
          content={
            <>
              <p>FinanceFlow uses localStorage for data persistence:</p>
              <ul>
                <li>All transactions are saved automatically</li>
                <li>Filter preferences, sort settings, and selected role are persisted</li>
                <li>Theme preference is saved</li>
                <li>Budget settings are preserved</li>
              </ul>
              <p>Use the <strong>"Reset"</strong> button in the header to clear all data and return to the default mock dataset (120 transactions across 12 categories and 12 months).</p>
            </>
          }
        />

        <DocSection
          icon={<Lightbulb size={22} />}
          title="Mock Data Structure"
          content={
            <>
              <p>The dashboard comes pre-loaded with realistic mock data:</p>
              <ul>
                <li><strong>120+ transactions</strong> spanning 12 months</li>
                <li><strong>12 categories:</strong> Food, Transport, Entertainment, Shopping, Bills, Healthcare, Education, Salary, Freelance, Investment, Rent, Subscriptions</li>
                <li><strong>25% income / 75% expense</strong> split ratio</li>
                <li>Amounts range from ₹100 to ₹85,000</li>
                <li>Includes recurring transaction markers</li>
                <li>Realistic Indian descriptions and INR formatting</li>
              </ul>
            </>
          }
        />
      </div>
    </div>
  );
}

function DocSection({ icon, title, content }) {
  return (
    <div className="doc-section animate-fade-in-up">
      <div className="doc-section-header">
        <div className="doc-section-icon">{icon}</div>
        <h3>{title}</h3>
      </div>
      <div className="doc-section-content">{content}</div>
    </div>
  );
}
