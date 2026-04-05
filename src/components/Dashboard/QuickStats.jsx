import { ArrowUpRight, ArrowDownRight, TrendingUp, TrendingDown, Wallet, Activity } from 'lucide-react';
import { formatCurrency, formatPercentage } from '../../utils/helpers';

export default function QuickStats({ quickStats }) {
  if (!quickStats) return null;

  const { currentMonth, previousMonth, changes } = quickStats;

  const stats = [
    {
      label: 'Income Change',
      current: currentMonth.income,
      previous: previousMonth.income,
      change: changes.income,
      icon: TrendingUp,
      positiveIsGood: true,
    },
    {
      label: 'Expense Change',
      current: currentMonth.expenses,
      previous: previousMonth.expenses,
      change: changes.expenses,
      icon: TrendingDown,
      positiveIsGood: false,
    },
    {
      label: 'Net Savings',
      current: currentMonth.savings,
      previous: previousMonth.savings,
      change: changes.savings,
      icon: Wallet,
      positiveIsGood: true,
    },
    {
      label: 'Transactions',
      current: currentMonth.txnCount,
      previous: previousMonth.txnCount,
      change: previousMonth.txnCount > 0
        ? ((currentMonth.txnCount - previousMonth.txnCount) / previousMonth.txnCount) * 100
        : 0,
      icon: Activity,
      positiveIsGood: null,
      isCurrency: false,
    },
  ];

  return (
    <div className="quick-stats animate-fade-in-up" style={{ animationDelay: '350ms' }}>
      <h3>This Month vs Last Month</h3>
      <div className="quick-stats-grid">
        {stats.map((stat, i) => {
          const isPositive = stat.change >= 0;
          const isGood = stat.positiveIsGood === null ? null : (isPositive === stat.positiveIsGood);

          return (
            <div className="quick-stat-item" key={i}>
              <div className="quick-stat-icon">
                <stat.icon size={18} />
              </div>
              <div className="quick-stat-info">
                <span className="quick-stat-label">{stat.label}</span>
                <span className="quick-stat-value">
                  {stat.isCurrency === false ? stat.current : formatCurrency(stat.current)}
                </span>
                <div className="quick-stat-change">
                  <span className={`trend-badge ${isGood === true ? 'trend-success' : isGood === false ? 'trend-danger' : 'trend-neutral'}`}>
                    {isPositive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {Math.abs(stat.change).toFixed(1)}%
                  </span>
                  <span className="quick-stat-prev">
                    was {stat.isCurrency === false ? stat.previous : formatCurrency(stat.previous)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
