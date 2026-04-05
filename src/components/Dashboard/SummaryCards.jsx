import { useState, useEffect, useRef } from 'react';
import { TrendingUp, TrendingDown, DollarSign, ArrowUpRight, ArrowDownRight, PiggyBank, Wallet } from 'lucide-react';
import { formatCurrency } from '../../utils/helpers';

function AnimatedCounter({ value, duration = 1500, prefix = '₹' }) {
  const [display, setDisplay] = useState(0);
  const ref = useRef(null);
  const startRef = useRef(null);

  useEffect(() => {
    const target = value;
    startRef.current = performance.now();

    function animate(now) {
      const elapsed = now - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      setDisplay(Math.floor(eased * target));
      if (progress < 1) ref.current = requestAnimationFrame(animate);
    }

    ref.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(ref.current);
  }, [value, duration]);

  return (
    <span>
      {prefix}
      {display.toLocaleString('en-IN')}
    </span>
  );
}

const CARD_CONFIG = [
  {
    key: 'balance',
    label: 'Total Balance',
    icon: Wallet,
    gradient: 'var(--gradient-primary)',
    iconBg: 'var(--primary-100)',
    iconColor: 'var(--primary-600)',
  },
  {
    key: 'income',
    label: 'Monthly Income',
    icon: TrendingUp,
    gradient: 'var(--gradient-success)',
    iconBg: 'var(--success-100)',
    iconColor: 'var(--success-600)',
  },
  {
    key: 'expenses',
    label: 'Monthly Expenses',
    icon: TrendingDown,
    gradient: 'var(--gradient-danger)',
    iconBg: 'var(--danger-100)',
    iconColor: 'var(--danger-600)',
  },
  {
    key: 'savings',
    label: 'Savings Rate',
    icon: PiggyBank,
    gradient: 'var(--gradient-primary)',
    iconBg: 'var(--primary-100)',
    iconColor: 'var(--primary-600)',
  },
];

export default function SummaryCards({ monthlyData, quickStats }) {
  if (!monthlyData || !quickStats) return null;

  const currentMonth = monthlyData[monthlyData.length - 1] || {};
  const totalBalance = currentMonth.totalBalance || 0;
  const income = quickStats.currentMonth.income;
  const expenses = quickStats.currentMonth.expenses;
  const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;

  const values = {
    balance: totalBalance,
    income: income,
    expenses: expenses,
    savings: Math.max(0, savingsRate),
  };

  const changes = {
    balance: null,
    income: quickStats.changes.income,
    expenses: quickStats.changes.expenses,
    savings: quickStats.changes.savings,
  };

  return (
    <div className="summary-cards">
      {CARD_CONFIG.map((card, i) => {
        const val = values[card.key];
        const change = changes[card.key];
        const isSavings = card.key === 'savings';

        return (
          <div
            className="summary-card animate-fade-in-up"
            key={card.key}
            style={{ animationDelay: `${i * 80}ms` }}
          >
            <div className="summary-card-top">
              <div className="summary-card-info">
                <span className="summary-card-label">{card.label}</span>
                <span className="summary-card-value">
                  {isSavings ? (
                    <>{val.toFixed(1)}%</>
                  ) : (
                    <AnimatedCounter value={val} />
                  )}
                </span>
              </div>
              <div className="summary-card-icon" style={{ background: card.iconBg }}>
                <card.icon size={22} style={{ color: card.iconColor }} />
              </div>
            </div>

            {change !== null && (
              <div className="summary-card-trend">
                {change >= 0 ? (
                  <span className={`trend-badge ${card.key === 'expenses' ? 'trend-danger' : 'trend-success'}`}>
                    <ArrowUpRight size={14} /> {Math.abs(change).toFixed(1)}%
                  </span>
                ) : (
                  <span className={`trend-badge ${card.key === 'expenses' ? 'trend-success' : 'trend-danger'}`}>
                    <ArrowDownRight size={14} /> {Math.abs(change).toFixed(1)}%
                  </span>
                )}
                <span className="trend-text">vs last month</span>
              </div>
            )}

            {isSavings && (
              <div className="savings-progress">
                <div className="savings-progress-bar">
                  <div
                    className="savings-progress-fill"
                    style={{
                      width: `${Math.min(val, 100)}%`,
                      background: val >= 20 ? 'var(--success-500)' : val >= 10 ? 'var(--warning-500)' : 'var(--danger-500)',
                      animation: 'progressFill 1.2s ease-out',
                    }}
                  />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
