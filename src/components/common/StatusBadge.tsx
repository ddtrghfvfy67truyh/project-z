import type { HealthStatus, ExperimentStatus } from '../../types';

interface StatusBadgeProps {
  status: HealthStatus | ExperimentStatus;
  size?: 'sm' | 'md';
  dot?: boolean;
}

const STATUS_LABELS: Record<string, string> = {
  healthy: 'Healthy', warning: 'Warning', critical: 'Critical', unknown: 'Unknown',
  idle: 'Idle', pending: 'Pending', running: 'Running', paused: 'Paused',
  completed: 'Completed', failed: 'Failed', aborted: 'Aborted',
};

export default function StatusBadge({ status, size = 'md', dot = true }: StatusBadgeProps) {
  return (
    <span className={`badge badge-${status} ${size === 'sm' ? 'text-xs' : ''}`}>
      {dot && (
        <span
          style={{
            width: 6, height: 6, borderRadius: '50%',
            background: 'currentColor',
            display: 'inline-block',
            flexShrink: 0,
            ...(status === 'running' || status === 'healthy'
              ? { animation: 'pulse 2s infinite' }
              : status === 'critical'
              ? { animation: 'pulseDanger 1.2s infinite' }
              : {}),
          }}
        />
      )}
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
