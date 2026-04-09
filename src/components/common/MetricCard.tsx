import type { ReactNode } from 'react';

interface MetricCardProps {
  label: string;
  value: string | number;
  sub?: string;
  color?: 'blue' | 'green' | 'amber' | 'red' | 'purple' | 'cyan';
  icon?: ReactNode;
  trend?: { value: number; positive: boolean };
}

export default function MetricCard({ label, value, sub, color = 'blue', icon, trend }: MetricCardProps) {
  return (
    <div className={`metric-card ${color}`}>
      <div className="flex items-center justify-between">
        <span className="metric-label">{label}</span>
        {icon && (
          <span style={{ color: `var(--accent-${color === 'cyan' ? 'cyan' : color})`, opacity: 0.7 }}>
            {icon}
          </span>
        )}
      </div>
      <div className={`metric-value color-${color === 'amber' ? 'amber' : color === 'red' ? 'red' : color === 'green' ? 'green' : color === 'purple' ? 'purple' : color === 'cyan' ? 'cyan' : 'blue'}`}>
        {value}
      </div>
      <div className="flex items-center gap-8">
        {sub && <span className="metric-sub">{sub}</span>}
        {trend && (
          <span
            className="text-xs font-semibold"
            style={{ color: trend.positive ? 'var(--color-healthy)' : 'var(--color-critical)', marginLeft: 'auto' }}
          >
            {trend.positive ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>
    </div>
  );
}
