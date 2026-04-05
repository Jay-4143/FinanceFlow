import { useRef } from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { formatCurrency } from '../../utils/helpers';
import { exportChartAsPNG } from '../../utils/helpers';
import { Download } from 'lucide-react';
import useStore from '../../store/useStore';

function CustomTooltip({ active, payload }) {
  if (!active || !payload || !payload.length) return null;
  const data = payload[0];
  return (
    <div className="chart-tooltip">
      <div className="chart-tooltip-row">
        <span className="chart-tooltip-dot" style={{ background: data.payload.color }} />
        <span>{data.name}</span>
      </div>
      <strong>{formatCurrency(data.value)}</strong>
    </div>
  );
}

function CustomLegend({ payload }) {
  return (
    <div className="donut-legend">
      {payload.map((entry, i) => (
        <div key={i} className="donut-legend-item">
          <span className="donut-legend-dot" style={{ background: entry.color }} />
          <span className="donut-legend-label">{entry.value}</span>
        </div>
      ))}
    </div>
  );
}

const RADIAN = Math.PI / 180;
function renderCenterLabel({ cx, cy, data }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <g>
      <text x={cx} y={cy - 8} textAnchor="middle" fill="var(--text-secondary)" fontSize="12">
        Total Spent
      </text>
      <text x={cx} y={cy + 16} textAnchor="middle" fill="var(--text-primary)" fontSize="18" fontWeight="700">
        {formatCurrency(total)}
      </text>
    </g>
  );
}

export default function SpendingChart({ data }) {
  const chartRef = useRef(null);
  const role = useStore(s => s.role);

  if (!data || data.length === 0) return null;

  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="chart-card animate-fade-in-up" style={{ animationDelay: '250ms' }}>
      <div className="chart-card-header">
        <div>
          <h3>Spending Breakdown</h3>
          <p className="text-sm text-secondary">This month by category</p>
        </div>
        {role === 'admin' && (
          <button
            className="chart-export-btn"
            onClick={() => exportChartAsPNG(chartRef, 'spending-breakdown.png')}
            title="Download as PNG"
          >
            <Download size={16} />
          </button>
        )}
      </div>
      <div className="chart-wrapper donut-chart-wrapper" ref={chartRef}>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={110}
              paddingAngle={3}
              dataKey="value"
              nameKey="name"
              animationBegin={200}
              animationDuration={1200}
              animationEasing="ease-out"
            >
              {data.map((entry, i) => (
                <Cell key={i} fill={entry.color} stroke="none" />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
            <Legend content={<CustomLegend />} />
            <text x="50%" y="46%" textAnchor="middle" fill="var(--text-secondary)" fontSize="12">
              Total Spent
            </text>
            <text x="50%" y="56%" textAnchor="middle" fill="var(--text-primary)" fontSize="17" fontWeight="700">
              {formatCurrency(total)}
            </text>
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
