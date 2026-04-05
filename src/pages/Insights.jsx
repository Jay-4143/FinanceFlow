import { useState, useEffect, useRef } from 'react';
import useStore from '../store/useStore';
import { getMonthlyData, getCategorySpending, getQuickStats, EXPENSE_CATEGORIES } from '../data/mockData';
import { fetchWithDelay } from '../services/api';
import { formatCurrency, formatCompact } from '../utils/helpers';
import { SkeletonChart } from '../components/ui/Skeleton';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import {
  TrendingUp, TrendingDown, AlertTriangle, Target, Calendar, Zap, DollarSign
} from 'lucide-react';
import { startOfMonth, subMonths, endOfMonth, format, parseISO, subDays } from 'date-fns';

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="chart-tooltip-row">
          <span className="chart-tooltip-dot" style={{ background: p.color || p.fill }} />
          <span>{p.name}: </span>
          <strong>{formatCurrency(p.value)}</strong>
        </div>
      ))}
    </div>
  );
}

export default function Insights() {
  const transactions = useStore(s => s.transactions);
  const budgets = useStore(s => s.budgets);
  const { setLoading, loading, setError, errors, addToast } = useStore();

  const [monthlyData, setMonthlyData] = useState(null);
  const [categorySpending, setCategorySpending] = useState(null);
  const [quickStats, setQuickStats] = useState(null);

  const loadData = async () => {
    setLoading('insights', true);
    setError('insights', null);
    try {
      const [monthly, spending, stats] = await Promise.all([
        fetchWithDelay(() => getMonthlyData(transactions), 'insights'),
        fetchWithDelay(() => getCategorySpending(transactions), 'spending'),
        fetchWithDelay(() => getQuickStats(transactions), 'stats'),
      ]);
      setMonthlyData(monthly);
      setCategorySpending(spending);
      setQuickStats(stats);
    } catch (err) {
      setError('insights', err.message);
      addToast({ type: 'error', message: err.message });
    } finally {
      setLoading('insights', false);
    }
  };

  useEffect(() => { loadData(); }, [transactions]);

  if (errors.insights) {
    return (
      <div className="page-container">
        <div className="error-state">
          <h3>Failed to load insights</h3>
          <p>{errors.insights}</p>
          <button className="btn btn-primary btn-md" onClick={loadData}>Retry</button>
        </div>
      </div>
    );
  }

  const isLoading = loading.insights;

  // Spending trends
  const now = new Date();
  const curMonthTxns = transactions.filter(t => {
    const d = new Date(t.date);
    return d >= startOfMonth(now) && t.type === 'expense';
  });

  const dailySpend = {};
  curMonthTxns.forEach(t => {
    dailySpend[t.date] = (dailySpend[t.date] || 0) + t.amount;
  });
  const dailyValues = Object.values(dailySpend);
  const avgDailySpend = dailyValues.length > 0 ? dailyValues.reduce((a, b) => a + b, 0) / dailyValues.length : 0;
  const highestDay = Object.entries(dailySpend).sort((a, b) => b[1] - a[1])[0];

  // Budget alerts
  const budgetAlerts = (categorySpending || []).map(cat => {
    const budget = budgets[cat.id] || 0;
    if (budget <= 0) return null;
    const pct = (cat.value / budget) * 100;
    return { ...cat, budget, percentage: pct, exceeded: pct >= 100 };
  }).filter(Boolean);

  // Predictive insight
  const curIncome = quickStats?.currentMonth?.income || 0;
  const curExpense = quickStats?.currentMonth?.expenses || 0;
  const dayOfMonth = now.getDate();
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const projectedExpense = dayOfMonth > 0 ? (curExpense / dayOfMonth) * daysInMonth : 0;
  const projectedSavings = curIncome - projectedExpense;

  // Monthly comparison data (last 6 months)
  const comparisonData = (monthlyData || []).slice(-6).map(m => ({
    month: m.shortMonth,
    Income: m.income,
    Expenses: m.expenses,
  }));

  // Top 5 spending
  const top5 = (categorySpending || []).slice(0, 5);

  // Income vs Expense Ratio
  const incomeTotal = quickStats?.currentMonth?.income || 0;
  const expenseTotal = quickStats?.currentMonth?.expenses || 0;
  const maxVal = Math.max(incomeTotal, expenseTotal, 1);

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Insights & Analytics</h1>
        <p className="text-secondary">Deep dive into your financial patterns</p>
      </div>

      {isLoading ? (
        <div className="insights-grid">
          {[1, 2, 3, 4].map(i => <SkeletonChart key={i} />)}
        </div>
      ) : (
        <>
          {/* Top Spending Categories */}
          <div className="insights-grid">
            <div className="chart-card animate-fade-in-up">
              <div className="chart-card-header">
                <div>
                  <h3>Top Spending Categories</h3>
                  <p className="text-sm text-secondary">This month</p>
                </div>
              </div>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={top5} layout="vertical" margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-secondary)" horizontal={false} />
                    <XAxis type="number" tickFormatter={formatCompact} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis type="category" dataKey="name" width={120} tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="value" name="Spending" radius={[0, 6, 6, 0]} animationDuration={1200}>
                      {top5.map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Comparison */}
            <div className="chart-card animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <div className="chart-card-header">
                <div>
                  <h3>Monthly Comparison</h3>
                  <p className="text-sm text-secondary">Income vs Expenses (last 6 months)</p>
                </div>
              </div>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={comparisonData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-secondary)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={formatCompact} tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }} axisLine={false} tickLine={false} width={55} />
                    <Tooltip content={<ChartTooltip />} />
                    <Bar dataKey="Income" fill="#10b981" radius={[4, 4, 0, 0]} animationDuration={1200} />
                    <Bar dataKey="Expenses" fill="#ef4444" radius={[4, 4, 0, 0]} animationDuration={1200} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Spending Trends + Income vs Expense */}
          <div className="insights-grid">
            <div className="chart-card animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              <div className="chart-card-header">
                <div>
                  <h3>Spending Trends</h3>
                  <p className="text-sm text-secondary">Key patterns this month</p>
                </div>
                <Zap size={20} style={{ color: 'var(--warning-500)' }} />
              </div>
              <div className="insight-stats">
                <div className="insight-stat-item">
                  <Calendar size={18} className="text-tertiary" />
                  <div>
                    <span className="insight-stat-label">Highest Spending Day</span>
                    <span className="insight-stat-value">
                      {highestDay ? `${format(parseISO(highestDay[0]), 'dd MMM')} — ${formatCurrency(highestDay[1])}` : 'N/A'}
                    </span>
                  </div>
                </div>
                <div className="insight-stat-item">
                  <DollarSign size={18} className="text-tertiary" />
                  <div>
                    <span className="insight-stat-label">Average Daily Spend</span>
                    <span className="insight-stat-value">{formatCurrency(avgDailySpend)}</span>
                  </div>
                </div>
                <div className="insight-stat-item">
                  <TrendingDown size={18} className="text-tertiary" />
                  <div>
                    <span className="insight-stat-label">Total Transactions (This Month)</span>
                    <span className="insight-stat-value">{curMonthTxns.length} expense transactions</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Income vs Expense Ratio */}
            <div className="chart-card animate-fade-in-up" style={{ animationDelay: '300ms' }}>
              <div className="chart-card-header">
                <div>
                  <h3>Income vs Expense</h3>
                  <p className="text-sm text-secondary">This month's ratio</p>
                </div>
              </div>
              <div className="ratio-bars">
                <div className="ratio-bar-item">
                  <div className="ratio-bar-label">
                    <span>Income</span>
                    <strong>{formatCurrency(incomeTotal)}</strong>
                  </div>
                  <div className="ratio-bar-track">
                    <div
                      className="ratio-bar-fill ratio-bar-income"
                      style={{ width: `${(incomeTotal / maxVal) * 100}%`, animation: 'progressFill 1s ease-out' }}
                    />
                  </div>
                </div>
                <div className="ratio-bar-item">
                  <div className="ratio-bar-label">
                    <span>Expenses</span>
                    <strong>{formatCurrency(expenseTotal)}</strong>
                  </div>
                  <div className="ratio-bar-track">
                    <div
                      className="ratio-bar-fill ratio-bar-expense"
                      style={{ width: `${(expenseTotal / maxVal) * 100}%`, animation: 'progressFill 1.2s ease-out' }}
                    />
                  </div>
                </div>
                <div className="ratio-summary">
                  <span className={incomeTotal >= expenseTotal ? 'text-success' : 'text-danger'}>
                    {incomeTotal >= expenseTotal ? 'You\'re saving money! 🎉' : 'Spending exceeds income ⚠️'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Budget Alerts */}
          <div className="chart-card animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <div className="chart-card-header">
              <div>
                <h3>Budget Tracking</h3>
                <p className="text-sm text-secondary">Monthly budget progress by category</p>
              </div>
              <Target size={20} style={{ color: 'var(--primary-500)' }} />
            </div>
            <div className="budget-grid">
              {budgetAlerts.map(alert => (
                <div key={alert.id} className={`budget-item ${alert.exceeded ? 'budget-exceeded' : ''}`}>
                  <div className="budget-item-header">
                    <span>{alert.icon} {alert.name}</span>
                    <span className={`budget-pct ${alert.exceeded ? 'text-danger' : alert.percentage >= 80 ? 'text-warning' : 'text-success'}`}>
                      {alert.percentage.toFixed(0)}%
                    </span>
                  </div>
                  <div className="budget-bar-track">
                    <div
                      className="budget-bar-fill"
                      style={{
                        width: `${Math.min(alert.percentage, 100)}%`,
                        background: alert.exceeded ? 'var(--danger-500)' : alert.percentage >= 80 ? 'var(--warning-500)' : 'var(--success-500)',
                        animation: 'progressFill 1s ease-out',
                      }}
                    />
                  </div>
                  <div className="budget-item-footer text-xs text-tertiary">
                    {formatCurrency(alert.value)} of {formatCurrency(alert.budget)}
                    {alert.exceeded && (
                      <span className="budget-alert-badge">
                        <AlertTriangle size={12} /> Over budget!
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Predictive Insight */}
          <div className="chart-card animate-fade-in-up prediction-card" style={{ animationDelay: '500ms' }}>
            <div className="prediction-content">
              <div className="prediction-icon">
                <TrendingUp size={32} />
              </div>
              <div className="prediction-text">
                <h3>Predictive Insight</h3>
                <p>
                  Based on your spending pattern ({dayOfMonth} days into the month), your projected expenses are{' '}
                  <strong>{formatCurrency(projectedExpense)}</strong>.{' '}
                  {projectedSavings >= 0 ? (
                    <>At this rate, you'll save approximately <strong className="text-success">{formatCurrency(projectedSavings)}</strong> by end of month.</>
                  ) : (
                    <>You may overspend by <strong className="text-danger">{formatCurrency(Math.abs(projectedSavings))}</strong> this month.</>
                  )}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
