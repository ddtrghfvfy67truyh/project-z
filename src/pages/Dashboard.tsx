import { useEffect, useState } from 'react';
import { Activity, Shield, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useChaosStore, selectActiveRuns, useShallow } from '../store/useChaosStore';
import { BLAST_RADIUS_NODES } from '../data/mockData';
import type { BlastRadiusNode, GlobalMetrics } from '../types';
import MetricCard from '../components/common/MetricCard';
import StatusBadge from '../components/common/StatusBadge';

// ─── Resilience Ring ──────────────────────────────────────────────────────────

function ResilienceRing({ score }: { score: number }) {
  const r = 72;
  const circ = 2 * Math.PI * r;
  const offset = circ - (score / 100) * circ;
  const color = score >= 85 ? '#10b981' : score >= 65 ? '#f59e0b' : '#ef4444';

  return (
    <div className="resilience-ring" style={{ width: 200, height: 200 }}>
      <svg width={200} height={200} style={{ position: 'absolute' }}>
        <circle cx={100} cy={100} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={10} />
        <circle
          cx={100} cy={100} r={r}
          fill="none"
          stroke={color}
          strokeWidth={10}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1.2s ease, stroke 0.6s ease', filter: `drop-shadow(0 0 8px ${color})` }}
        />
      </svg>
      <div style={{ position: 'relative', textAlign: 'center' }}>
        <div style={{ fontSize: '2.6rem', fontWeight: 800, letterSpacing: '-0.04em', color, lineHeight: 1 }}>
          {score}
        </div>
        <div style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4 }}>
          Resilience Score
        </div>
      </div>
    </div>
  );
}

// ─── Blast Radius Visualisation ────────────────────────────────────────────────

function BlastRadiusViz() {
  const [nodes] = useState<BlastRadiusNode[]>(BLAST_RADIUS_NODES);

  const nodeColor = (health: string) =>
    health === 'healthy' ? '#10b981' : health === 'warning' ? '#f59e0b' : '#ef4444';

  return (
    <svg
      viewBox="0 0 100 100"
      style={{ width: '100%', height: '100%', overflow: 'visible' }}
      preserveAspectRatio="xMidYMid meet"
    >
      {/* Connection lines */}
      {nodes.map((node) =>
        node.connections.map((targetId) => {
          const target = nodes.find((n) => n.id === targetId);
          if (!target) return null;
          const isAffected = node.affected && target.affected;
          return (
            <line
              key={`${node.id}-${targetId}`}
              x1={node.x} y1={node.y}
              x2={target.x} y2={target.y}
              stroke={isAffected ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.07)'}
              strokeWidth={isAffected ? 0.6 : 0.3}
              strokeDasharray={isAffected ? '2 1' : undefined}
            />
          );
        })
      )}

      {/* Nodes */}
      {nodes.map((node) => {
        const color = nodeColor(node.health);
        const size = node.type === 'region' ? 5 : node.type === 'cluster' ? 4 : 3;
        return (
          <g key={node.id}>
            {/* Pulse ring for affected */}
            {node.affected && (
              <circle
                cx={node.x} cy={node.y} r={size + 3}
                fill="none"
                stroke="rgba(239,68,68,0.3)"
                strokeWidth={0.5}
                style={{ animation: 'pulse 2s infinite' }}
              />
            )}
            <circle
              cx={node.x} cy={node.y} r={size}
              fill={`${color}22`}
              stroke={color}
              strokeWidth={0.6}
              style={{ filter: `drop-shadow(0 0 3px ${color})` }}
            />
            {node.affected && (
              <circle
                cx={node.x} cy={node.y} r={size - 1.5}
                fill="rgba(239,68,68,0.6)"
              />
            )}
            {/* Label */}
            <text
              x={node.x} y={node.y + size + 4}
              textAnchor="middle"
              fontSize={2.8}
              fill="rgba(255,255,255,0.6)"
              fontFamily="JetBrains Mono, monospace"
            >
              {node.name.length > 16 ? node.name.slice(0, 14) + '…' : node.name}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

// ─── Active Experiments List ───────────────────────────────────────────────────

function ActiveExperimentsList() {
  const activeRuns = useChaosStore(useShallow(selectActiveRuns));
  const { pauseRun, resumeRun, abortRun } = useChaosStore();

  if (activeRuns.length === 0) {
    return (
      <div style={{ padding: '32px 0', textAlign: 'center', color: 'var(--text-muted)' }}>
        <Shield size={32} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
        <p style={{ fontSize: '0.85rem' }}>No active experiments</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {activeRuns.map((run) => {
        const elapsed = run.startedAt
          ? Math.floor((Date.now() - new Date(run.startedAt).getTime()) / 1000)
          : 0;
        const progress = run.config.duration > 0 ? Math.min(100, (elapsed / run.config.duration) * 100) : 0;

        return (
          <div key={run.id} className="card" style={{ padding: 14, gap: 0 }}>
            <div className="flex items-center gap-10 mb-8">
              <div style={{ flex: 1 }}>
                <div className="flex items-center gap-8 mb-4">
                  <StatusBadge status={run.status} size="sm" />
                  <span className={`badge badge-${run.template.category}`}>{run.template.category}</span>
                </div>
                <div className="font-semibold" style={{ fontSize: '0.85rem', marginBottom: 2 }}>{run.config.name}</div>
                <div className="color-muted text-xs">
                  {run.affectedTargets.length} target{run.affectedTargets.length !== 1 ? 's' : ''} · Blast radius {run.config.blastRadius}%
                </div>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {run.status === 'running' && (
                  <button className="btn btn-ghost btn-sm" onClick={() => pauseRun(run.id)}>Pause</button>
                )}
                {run.status === 'paused' && (
                  <button className="btn btn-success btn-sm" onClick={() => resumeRun(run.id)}>Resume</button>
                )}
                <button className="btn btn-danger btn-sm" onClick={() => abortRun(run.id)}>Abort</button>
              </div>
            </div>
            <div className="progress-bar">
              <div
                className={`progress-fill ${run.status === 'running' ? 'blue' : 'amber'}`}
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex justify-between mt-4">
              <span className="text-xs color-muted">{elapsed}s elapsed</span>
              <span className="text-xs color-muted">{run.config.duration}s total</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Live Latency Feed ─────────────────────────────────────────────────────────

function LiveMetricsFeed() {
  const runs = useChaosStore((s) => s.runs);
  const activeRun = runs.find((r) => r.status === 'running');

  const data = activeRun?.metrics.slice(-12).map((m, i) => ({
    i,
    latency: +m.latencyP99.toFixed(0),
    error: +m.errorRate.toFixed(2),
    throughput: +m.throughput.toFixed(0),
  })) ?? [];

  if (data.length === 0) {
    return (
      <div style={{ height: 120, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
        No active experiment data
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={120}>
      <AreaChart data={data} margin={{ top: 5, right: 5, bottom: 0, left: -20 }}>
        <defs>
          <linearGradient id="latencyGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
            <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis dataKey="i" hide />
        <YAxis />
        <Tooltip
          contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-primary)', borderRadius: 6, fontSize: 11 }}
          formatter={(v: number) => [`${v}ms`, 'P99 Latency']}
          labelFormatter={() => ''}
        />
        <Area type="monotone" dataKey="latency" stroke="#ef4444" strokeWidth={2} fill="url(#latencyGrad)" dot={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Dashboard Page ────────────────────────────────────────────────────────────

export default function Dashboard() {
  const { globalMetrics } = useChaosStore();
  const activeRuns = useChaosStore(useShallow(selectActiveRuns));

  const [metrics, setMetrics] = useState<GlobalMetrics>(globalMetrics);

  // Simulate real-time metric drift
  useEffect(() => {
    const id = setInterval(() => {
      setMetrics((prev) => ({
        ...prev,
        resilienceScore: Math.max(55, Math.min(99, prev.resilienceScore + (Math.random() - 0.5) * 0.8)),
        uptime: Math.max(99.5, Math.min(99.999, prev.uptime + (Math.random() - 0.5) * 0.01)),
      }));
    }, 3000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Operations Dashboard</h1>
          <p className="page-subtitle">Real-time resilience monitoring across all infrastructure</p>
        </div>
        <div className="flex items-center gap-8">
          <div className="badge badge-running">
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'currentColor', display: 'inline-block', animation: 'pulse 2s infinite' }} />
            Live
          </div>
          {activeRuns.length > 0 && (
            <div className="badge badge-warning">{activeRuns.length} Active Experiment{activeRuns.length !== 1 ? 's' : ''}</div>
          )}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid-4 mb-24">
        <MetricCard
          label="Resilience Score"
          value={`${metrics.resilienceScore.toFixed(0)}%`}
          sub="Global aggregate"
          color={metrics.resilienceScore >= 85 ? 'green' : metrics.resilienceScore >= 65 ? 'amber' : 'red'}
          icon={<Shield size={18} />}
          trend={{ value: 2.1, positive: true }}
        />
        <MetricCard
          label="System Uptime"
          value={`${metrics.uptime.toFixed(3)}%`}
          sub="Last 30 days"
          color="cyan"
          icon={<Activity size={18} />}
        />
        <MetricCard
          label="MTTR"
          value={`${metrics.mttr}m`}
          sub="Mean time to recovery"
          color="purple"
          icon={<Clock size={18} />}
          trend={{ value: 0.3, positive: false }}
        />
        <MetricCard
          label="Active Experiments"
          value={activeRuns.length}
          sub={`${metrics.totalTargets} targets monitored`}
          color={activeRuns.length > 0 ? 'amber' : 'blue'}
          icon={<TrendingUp size={18} />}
        />
      </div>

      {/* Main section */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, marginBottom: 20 }}>
        {/* Blast Radius */}
        <div className="card" style={{ minHeight: 420 }}>
          <div className="card-header">
            <span className="card-title">Blast Radius — Live Topology</span>
            <div className="flex items-center gap-8">
              <span className="flex items-center gap-4 text-xs color-red"><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-critical)', display: 'inline-block' }} />Affected</span>
              <span className="flex items-center gap-4 text-xs color-secondary"><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-healthy)', display: 'inline-block' }} />Healthy</span>
              <span className="flex items-center gap-4 text-xs color-amber"><span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--color-warning)', display: 'inline-block' }} />Degraded</span>
            </div>
          </div>
          <div style={{ flex: 1, height: 360, padding: '10px 0' }}>
            <BlastRadiusViz />
          </div>
        </div>

        {/* Resilience Score + Active Runs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: 24 }}>
            <div className="card-title mb-16" style={{ alignSelf: 'flex-start' }}>Global Resilience</div>
            <ResilienceRing score={Math.round(metrics.resilienceScore)} />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 20, width: '100%' }}>
              {[
                { label: 'Healthy', value: metrics.healthyTargets, color: 'var(--color-healthy)' },
                { label: 'Warning', value: metrics.warningTargets, color: 'var(--color-warning)' },
                { label: 'Critical', value: metrics.criticalTargets, color: 'var(--color-critical)' },
              ].map(({ label, value, color }) => (
                <div key={label} style={{ textAlign: 'center', padding: '8px 4px', background: 'var(--bg-tertiary)', borderRadius: 8 }}>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color }}>{value}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="card" style={{ flex: 1 }}>
            <div className="card-header">
              <span className="card-title">Live P99 Latency</span>
              <Activity size={14} className="color-muted" />
            </div>
            <LiveMetricsFeed />
          </div>
        </div>
      </div>

      {/* Active Experiments */}
      <div className="card">
        <div className="card-header">
          <span className="card-title">Active Experiments ({activeRuns.length})</span>
          <AlertTriangle size={14} className={activeRuns.length > 0 ? 'color-amber' : 'color-muted'} />
        </div>
        <ActiveExperimentsList />
      </div>
    </div>
  );
}
