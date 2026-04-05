import { useRef } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { formatCompact } from '../../utils/helpers';
import { Download } from 'lucide-react';
import { exportChartAsPNG } from '../../utils/helpers';
import useStore from '../../store/useStore';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      <p className="chart-tooltip-label">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="chart-tooltip-row">
          <span className="chart-tooltip-dot" style={{ background: p.color }} />
          <span>{p.name}: </span>
          <strong>₹{p.value?.toLocaleString('en-IN')}</strong>
        </div>
      ))}
    </div>
  );
}

export default function BalanceChart({ data }) {
  const chartRef = useRef(null);
  const role = useStore(s => s.role);

  if (!data || data.length === 0) return null;

  return (
    <div className="chart-card animate-fade-in-up" style={{ animationDelay: '150ms' }}>
      <div className="chart-card-header">
        <div>
          <h3>Balance Trend</h3>
          <p className="text-sm text-secondary">Last 12 months overview</p>
        </div>
        {role === 'admin' && (
          <button
            className="chart-export-btn"
            onClick={() => exportChartAsPNG(chartRef, 'balance-trend.png')}
            title="Download as PNG"
          >
            <Download size={16} />
          </button>
        )}
      </div>
      <div className="chart-wrapper" ref={chartRef}>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="balanceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="incomeGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-secondary)" vertical={false} />
            <XAxis
              dataKey="shortMonth"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'var(--text-tertiary)', fontSize: 12 }}
              tickFormatter={formatCompact}
              width={55}
            />
            <Tooltip content={<CustomTooltip />} />
            <Area
              type="monotone"
              dataKey="totalBalance"
              name="Balance"
              stroke="#6366f1"
              fill="url(#balanceGrad)"
              strokeWidth={2.5}
              dot={false}
              activeDot={{ r: 5, fill: '#6366f1', stroke: '#fff', strokeWidth: 2 }}
              animationDuration={1500}
              animationEasing="ease-out"
            />
            <Area
              type="monotone"
              dataKey="income"
              name="Income"
              stroke="#10b981"
              fill="url(#incomeGrad)"
              strokeWidth={2}
              dot={false}
              activeDot={{ r: 4, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }}
              animationDuration={1500}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
