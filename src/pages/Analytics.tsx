import { useState, useMemo } from 'react';
import { AlertTriangle, CheckCircle, Activity, Layers } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar,
} from 'recharts';
import { useChaosStore, selectCompletedRuns, useShallow } from '../store/useChaosStore';
import { HISTORICAL_RUNS } from '../data/mockData';
import type { HistoricalRun, ExperimentRun } from '../types';
import StatusBadge from '../components/common/StatusBadge';

// ─── State Comparison Table ───────────────────────────────────────────────────

const MOCK_COMPARISONS = [
  { metric: 'P99 Latency', expected: 85, actual: 482, unit: 'ms', deviation: 467, status: 'critical' as const },
  { metric: 'Error Rate', expected: 0.1, actual: 12.4, unit: '%', deviation: 12300, status: 'critical' as const },
  { metric: 'Throughput', expected: 1200, actual: 820, unit: 'rps', deviation: -31.7, status: 'warning' as const },
  { metric: 'CPU Usage', expected: 35, actual: 88, unit: '%', deviation: 151, status: 'critical' as const },
  { metric: 'Memory Usage', expected: 42, actual: 76, unit: '%', deviation: 81, status: 'warning' as const },
  { metric: 'Availability', expected: 99.9, actual: 94.2, unit: '%', deviation: -5.7, status: 'warning' as const },
];

function StateComparisonTable({ run }: { run: ExperimentRun | null }) {
  if (!run) {
    return (
      <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-muted)' }}>
        <Layers size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
        <p className="text-sm">Select a completed experiment to view state comparison</p>
      </div>
    );
  }

  return (
    <div>
      {/* Header row */}
      <div className="comparison-row" style={{ background: 'var(--bg-secondary)', fontWeight: 700, fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
        <span>Metric</span>
        <span>Expected (Baseline)</span>
        <span>Actual (Under Fault)</span>
        <span>Deviation</span>
        <span>Status</span>
      </div>
      {MOCK_COMPARISONS.map((row) => {
        const isNeg = row.deviation < 0;
        const abs = Math.abs(row.deviation);
        return (
          <div key={row.metric} className="comparison-row">
            <span className="font-semibold text-sm">{row.metric}</span>
            <span className="font-mono text-sm color-green">{row.expected}{row.unit}</span>
            <span className="font-mono text-sm" style={{ color: row.status === 'critical' ? 'var(--color-critical)' : 'var(--color-warning)' }}>
              {row.actual}{row.unit}
            </span>
            <span
              className="font-mono text-sm font-bold"
              style={{ color: row.status === 'critical' ? 'var(--color-critical)' : 'var(--color-warning)' }}
            >
              {isNeg ? '↓' : '↑'}{abs.toFixed(1)}%
            </span>
            <StatusBadge status={row.status} size="sm" />
          </div>
        );
      })}
    </div>
  );
}

// ─── Weakness Cards ───────────────────────────────────────────────────────────

const MOCK_WEAKNESSES = [
  {
    id: 'w1', category: 'No Circuit Breaker', severity: 'critical' as const,
    description: 'payment-service has no circuit breaker configured. Under latency injection, downstream cascading failures propagated to checkout-service.',
    affectedComponents: ['payment-service', 'checkout-service', 'api-gateway'],
    recommendation: 'Implement Hystrix or Resilience4j circuit breaker with a 500ms timeout and 50% failure threshold.',
  },
  {
    id: 'w2', category: 'Missing Retry Budget', severity: 'high' as const,
    description: 'auth-service retries exhausted within 2 seconds under CPU stress, causing token validation failures for 8% of requests.',
    affectedComponents: ['auth-service', 'identity-store'],
    recommendation: 'Implement exponential backoff with jitter and cap retry attempts at 3 with a 2s max budget.',
  },
  {
    id: 'w3', category: 'Single AZ Dependency', severity: 'high' as const,
    description: 'catalog-service database has a single replica in us-east-1b with no automatic failover configured.',
    affectedComponents: ['catalog-service', 'catalog-db'],
    recommendation: 'Enable Multi-AZ RDS and test failover monthly. Configure read replicas in at least 2 AZs.',
  },
];

function WeaknessPanel({ run }: { run: ExperimentRun | null }) {
  const weaknesses = run?.weaknesses.length ? run.weaknesses : MOCK_WEAKNESSES;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      {weaknesses.map((w) => (
        <div
          key={w.id}
          style={{
            padding: '16px 18px',
            background: 'var(--bg-card)',
            border: `1px solid ${w.severity === 'critical' ? 'rgba(252,82,82,0.3)' : w.severity === 'high' ? 'rgba(245,158,11,0.3)' : 'var(--border-primary)'}`,
            borderRadius: 12,
            borderLeft: `4px solid ${w.severity === 'critical' ? 'var(--color-critical)' : w.severity === 'high' ? 'var(--color-warning)' : 'var(--accent-blue)'}`,
          }}
        >
          <div className="flex items-center gap-10 mb-8">
            <AlertTriangle size={15} style={{ color: w.severity === 'critical' ? 'var(--color-critical)' : 'var(--color-warning)', flexShrink: 0 }} />
            <span className="font-semibold" style={{ fontSize: '0.9rem' }}>{w.category}</span>
            <span className={`badge ml-auto severity-${w.severity}`} style={{
              background: w.severity === 'critical' ? 'rgba(252,82,82,0.1)' : 'rgba(245,158,11,0.1)',
              border: `1px solid ${w.severity === 'critical' ? 'rgba(252,82,82,0.3)' : 'rgba(245,158,11,0.3)'}`,
              padding: '3px 10px', borderRadius: 99, fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase',
            }}>
              {w.severity}
            </span>
          </div>
          <p className="text-sm color-secondary" style={{ marginBottom: 10, lineHeight: 1.55 }}>{w.description}</p>
          <div style={{ marginBottom: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {w.affectedComponents.map((c) => (
              <span key={c} className="tag" style={{ fontSize: '0.7rem' }}>{c}</span>
            ))}
          </div>
          <div style={{ padding: '10px 12px', background: 'rgba(59,130,246,0.06)', border: '1px solid rgba(59,130,246,0.2)', borderRadius: 8 }}>
            <div className="flex items-start gap-8">
              <CheckCircle size={13} className="color-blue" style={{ flexShrink: 0, marginTop: 2 }} />
              <span className="text-sm color-secondary">{w.recommendation}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Historical Trend Chart ───────────────────────────────────────────────────

function HistoricalTrendChart({ runs }: { runs: HistoricalRun[] }) {
  const data = [...runs].reverse().map((r) => ({
    date: r.date.slice(5),
    score: r.resilienceScore,
    weaknesses: r.weaknessCount,
    duration: r.duration / 60,
  }));

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
      <div className="card">
        <div className="card-title mb-16">Resilience Score Over Time</div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis domain={[55, 100]} tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 6, fontSize: 11 }}
            />
            <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} fill="url(#resGrad)" dot={{ r: 3, fill: '#10b981' }} name="Score (%)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="card">
        <div className="card-title mb-16">Weaknesses Identified per Run</div>
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={data} barSize={22}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} />
            <Tooltip
              contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 6, fontSize: 11 }}
            />
            <Bar dataKey="weaknesses" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Weaknesses" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

// ─── Radar Chart ─────────────────────────────────────────────────────────────

function ResilienceRadar() {
  const data = [
    { axis: 'Latency', score: 72 },
    { axis: 'Fault Tolerance', score: 65 },
    { axis: 'Recovery', score: 81 },
    { axis: 'Observability', score: 88 },
    { axis: 'Redundancy', score: 70 },
    { axis: 'Blast Isolation', score: 60 },
  ];

  return (
    <div className="card">
      <div className="card-title mb-8">Resilience Dimensions</div>
      <p className="text-xs color-muted mb-16">Cross-domain resilience profile derived from experiment history</p>
      <ResponsiveContainer width="100%" height={240}>
        <RadarChart data={data}>
          <PolarGrid stroke="rgba(255,255,255,0.08)" />
          <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: '#94a3b8' }} />
          <Radar name="score" dataKey="score" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.2} strokeWidth={2} dot={{ r: 3, fill: '#3b82f6' }} />
        </RadarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Log Viewer ───────────────────────────────────────────────────────────────

function LogViewer({ run }: { run: ExperimentRun | null }) {
  const logs = run?.logs ?? [];
  if (logs.length === 0) {
    return <div className="text-sm color-muted" style={{ textAlign: 'center', padding: '20px 0' }}>No logs for this experiment</div>;
  }

  return (
    <div style={{ maxHeight: 240, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 2 }}>
      <div className="log-entry" style={{ fontWeight: 700, fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', background: 'var(--bg-secondary)', borderRadius: 4 }}>
        <span>Timestamp</span><span>Level</span><span>Message</span><span>Source</span>
      </div>
      {logs.map((log, i) => (
        <div key={i} className={`log-entry log-${log.level}`}>
          <span>{new Date(log.timestamp).toLocaleTimeString()}</span>
          <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>{log.level}</span>
          <span style={{ color: 'var(--text-secondary)' }}>{log.message}</span>
          <span style={{ color: 'var(--text-muted)' }}>{log.source}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Main Analytics Page ──────────────────────────────────────────────────────

export default function Analytics() {
  const completedRuns = useChaosStore(useShallow(selectCompletedRuns));
  const allRuns = useChaosStore((s) => s.runs);
  const [selectedRunId, setSelectedRunId] = useState<string | null>(completedRuns[0]?.id ?? null);
  const [activeTab, setActiveTab] = useState<'comparison' | 'weaknesses' | 'logs'>('comparison');

  const selectedRun = useMemo(() =>
    allRuns.find((r) => r.id === selectedRunId) ?? null,
    [allRuns, selectedRunId]
  );

  const combinedHistorical = useMemo(() => {
    const completed = completedRuns.map((r) => ({
      id: r.id,
      name: r.config.name,
      date: r.createdAt.slice(0, 10),
      duration: r.config.duration,
      resilienceScore: r.resilienceScoreAfter ?? r.resilienceScoreBefore,
      status: r.status,
      weaknessCount: r.weaknesses.length || MOCK_WEAKNESSES.length,
      category: r.template.category,
    } as HistoricalRun));
    return [...completed, ...HISTORICAL_RUNS].slice(0, 12);
  }, [completedRuns]);

  const avgScore = useMemo(() =>
    combinedHistorical.length ? Math.round(combinedHistorical.reduce((s, r) => s + r.resilienceScore, 0) / combinedHistorical.length) : 0,
    [combinedHistorical]
  );

  const TABS = [
    { id: 'comparison', label: 'State Comparison' },
    { id: 'weaknesses', label: `Weaknesses (${MOCK_WEAKNESSES.length})` },
    { id: 'logs', label: 'Execution Logs' },
  ] as const;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Analytics & Reporting</h1>
          <p className="page-subtitle">Post-experiment analysis, historical trends, and resilience insights</p>
        </div>
      </div>

      {/* Summary stat strip */}
      <div className="grid-4 mb-24">
        <div className="metric-card cyan">
          <span className="metric-label">Total Experiments</span>
          <span className="metric-value color-cyan">{combinedHistorical.length}</span>
          <span className="metric-sub">All time</span>
        </div>
        <div className="metric-card green">
          <span className="metric-label">Avg Resilience Score</span>
          <span className="metric-value color-green">{avgScore}%</span>
          <span className="metric-sub">Across all runs</span>
        </div>
        <div className="metric-card amber">
          <span className="metric-label">Weaknesses Found</span>
          <span className="metric-value color-amber">
            {combinedHistorical.reduce((s, r) => s + r.weaknessCount, 0)}
          </span>
          <span className="metric-sub">Total identified</span>
        </div>
        <div className="metric-card purple">
          <span className="metric-label">Success Rate</span>
          <span className="metric-value color-purple">
            {Math.round((combinedHistorical.filter((r) => r.status === 'completed').length / combinedHistorical.length) * 100)}%
          </span>
          <span className="metric-sub">Completed without abort</span>
        </div>
      </div>

      {/* Historical trends */}
      <div style={{ marginBottom: 24 }}>
        <h2 className="mb-16">Historical Trends</h2>
        <HistoricalTrendChart runs={combinedHistorical} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Main analysis panel */}
        <div>
          {/* Experiment selector */}
          <div className="card mb-24">
            <div className="card-title mb-12">Select Experiment Run</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 220, overflowY: 'auto' }}>
              {combinedHistorical.map((run) => (
                <div
                  key={run.id}
                  onClick={() => setSelectedRunId(run.id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '10px 14px',
                    background: selectedRunId === run.id ? 'rgba(59,130,246,0.1)' : 'var(--bg-tertiary)',
                    border: `1px solid ${selectedRunId === run.id ? 'rgba(59,130,246,0.4)' : 'var(--border-secondary)'}`,
                    borderRadius: 8,
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                  }}
                >
                  <span className={`badge badge-${run.category}`}>{run.category}</span>
                  <span className="font-semibold text-sm" style={{ flex: 1 }}>{run.name}</span>
                  <span className="text-xs color-muted">{run.date}</span>
                  <span
                    className="font-mono font-bold text-xs"
                    style={{ color: run.resilienceScore >= 80 ? 'var(--color-healthy)' : run.resilienceScore >= 65 ? 'var(--color-warning)' : 'var(--color-critical)' }}
                  >
                    {run.resilienceScore}%
                  </span>
                  <StatusBadge status={run.status} size="sm" dot={false} />
                </div>
              ))}
            </div>
          </div>

          {/* Tabs */}
          <div className="card">
            <div style={{ display: 'flex', gap: 0, borderBottom: '1px solid var(--border-primary)', marginBottom: 20 }}>
              {TABS.map(({ id, label }) => (
                <button
                  key={id}
                  className="btn btn-ghost"
                  style={{
                    borderRadius: '0', borderBottom: `2px solid ${activeTab === id ? 'var(--accent-blue)' : 'transparent'}`,
                    color: activeTab === id ? 'var(--text-primary)' : 'var(--text-secondary)',
                    padding: '8px 16px', fontSize: '0.82rem',
                    marginBottom: -1,
                    background: 'transparent', border: 'none',
                    borderBottom: activeTab === id ? '2px solid var(--accent-blue)' : '2px solid transparent',
                  }}
                  onClick={() => setActiveTab(id)}
                >
                  {label}
                </button>
              ))}
            </div>
            {activeTab === 'comparison' && <StateComparisonTable run={selectedRun} />}
            {activeTab === 'weaknesses' && <WeaknessPanel run={selectedRun} />}
            {activeTab === 'logs' && <LogViewer run={selectedRun} />}
          </div>
        </div>

        {/* Right: radar + run history */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <ResilienceRadar />

          {/* Run history list */}
          <div className="card" style={{ flex: 1 }}>
            <div className="card-title mb-12">Recent Runs</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {combinedHistorical.slice(0, 8).map((run) => (
                <div
                  key={run.id}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8,
                    padding: '8px 10px', borderRadius: 6, background: 'var(--bg-tertiary)',
                    cursor: 'pointer', transition: 'background 0.15s',
                    fontSize: '0.78rem',
                  }}
                  onClick={() => setSelectedRunId(run.id)}
                >
                  <span
                    style={{
                      width: 8, height: 8, borderRadius: '50%', flexShrink: 0,
                      background: run.status === 'completed' ? 'var(--color-healthy)' : run.status === 'aborted' ? 'var(--color-unknown)' : 'var(--color-critical)',
                    }}
                  />
                  <span className="truncate color-secondary" style={{ flex: 1 }}>{run.name}</span>
                  <span
                    className="font-mono font-bold"
                    style={{ color: run.resilienceScore >= 80 ? 'var(--color-healthy)' : run.resilienceScore >= 65 ? 'var(--color-warning)' : 'var(--color-critical)', flexShrink: 0 }}
                  >
                    {run.resilienceScore}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
