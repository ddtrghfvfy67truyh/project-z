import { useState, useMemo } from 'react';
import {
  Target, Search, Plus, Trash2, Check, Server, Cloud, Zap,
  RefreshCw, Tag, ChevronDown, ChevronUp, Filter,
} from 'lucide-react';
import { useChaosStore } from '../store/useChaosStore';
import type { Target as TargetType, TargetType as TType } from '../types';

// ─── Target Detail Panel ──────────────────────────────────────────────────────

function TargetDetail({ target }: { target: TargetType }) {
  const healthColor =
    target.health === 'healthy' ? 'var(--color-healthy)'
    : target.health === 'warning' ? 'var(--color-warning)'
    : 'var(--color-critical)';

  return (
    <div style={{ padding: '14px 0', borderTop: '1px solid var(--border-primary)', marginTop: 10 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px', fontSize: '0.75rem' }}>
        {target.region && <><span className="color-muted">Region</span><span>{target.region}</span></>}
        {target.cluster && <><span className="color-muted">Cluster</span><span className="font-mono">{target.cluster}</span></>}
        {target.namespace && <><span className="color-muted">Namespace</span><span className="font-mono">{target.namespace}</span></>}
        {target.service && <><span className="color-muted">Service</span><span className="font-mono">{target.service}</span></>}
        {target.podCount !== undefined && <><span className="color-muted">Pods</span><span>{target.podCount}</span></>}
        {target.nodeCount !== undefined && <><span className="color-muted">Nodes</span><span>{target.nodeCount}</span></>}
        {target.availabilityZone && <><span className="color-muted">AZs</span><span className="font-mono" style={{ fontSize: '0.68rem' }}>{target.availabilityZone}</span></>}
        <span className="color-muted">Health</span>
        <span style={{ color: healthColor, fontWeight: 600, textTransform: 'capitalize' }}>{target.health}</span>
      </div>
      {Object.keys(target.tags).length > 0 && (
        <div style={{ marginTop: 10, display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {Object.entries(target.tags).map(([k, v]) => (
            <span key={k} className="tag" style={{ fontSize: '0.68rem' }}>
              <Tag size={9} />{k}:{v}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Target Card ──────────────────────────────────────────────────────────────

function TargetCard({
  target, selected, onToggle,
}: { target: TargetType; selected: boolean; onToggle: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const TypeIcon = target.type === 'kubernetes' ? Server : target.type === 'aws' ? Cloud : Zap;

  return (
    <div
      className={`target-card ${selected ? 'selected' : ''}`}
      style={{ cursor: 'auto' }}
    >
      {/* Header row */}
      <div className="flex items-center gap-10">
        <div
          style={{
            width: 36, height: 36, borderRadius: 8, flexShrink: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: selected ? 'rgba(59,130,246,0.2)' : 'rgba(255,255,255,0.05)',
            color: selected ? 'var(--accent-blue)' : 'var(--text-muted)',
            transition: 'all 0.2s ease',
          }}
        >
          <TypeIcon size={18} strokeWidth={1.8} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="font-semibold truncate" style={{ fontSize: '0.88rem' }}>{target.name}</div>
          <div className="text-xs color-muted" style={{ textTransform: 'capitalize' }}>{target.type}</div>
        </div>
        <span className={`badge badge-${target.health}`}>{target.health}</span>
        <button
          className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-ghost'}`}
          onClick={onToggle}
          style={{ flexShrink: 0, minWidth: 80 }}
        >
          {selected ? <><Check size={12} /> Selected</> : 'Select'}
        </button>
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => setExpanded((e) => !e)}
          style={{ flexShrink: 0 }}
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
        </button>
      </div>

      {expanded && <TargetDetail target={target} />}
    </div>
  );
}

// ─── Saved Target Groups Panel ────────────────────────────────────────────────

function TargetGroupsPanel() {
  const { targetGroups, targets, selectedTargetIds, setSelectedTargets, deleteTargetGroup, saveTargetGroup } = useChaosStore();
  const [newGroupName, setNewGroupName] = useState('');
  const [showInput, setShowInput] = useState(false);

  const handleSave = () => {
    if (!newGroupName.trim()) return;
    saveTargetGroup(newGroupName.trim());
    setNewGroupName('');
    setShowInput(false);
  };

  return (
    <div className="card" style={{ height: 'fit-content' }}>
      <div className="card-header">
        <span className="card-title">Saved Target Groups</span>
        <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setShowInput((v) => !v)} title="Save current selection as group">
          <Plus size={14} />
        </button>
      </div>

      {showInput && (
        <div style={{ marginBottom: 12, display: 'flex', gap: 8 }}>
          <input
            className="input"
            placeholder="Group name…"
            value={newGroupName}
            onChange={(e) => setNewGroupName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            autoFocus
          />
          <button className="btn btn-success btn-sm" onClick={handleSave} disabled={!newGroupName.trim() || selectedTargetIds.length === 0}>
            Save
          </button>
        </div>
      )}

      {targetGroups.length === 0 ? (
        <div className="text-sm color-muted" style={{ textAlign: 'center', padding: '20px 0' }}>No saved groups</div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {targetGroups.map((g) => {
            const groupTargets = targets.filter((t) => g.targets.includes(t.id));
            return (
              <div key={g.id} style={{ padding: '10px 12px', background: 'var(--bg-tertiary)', borderRadius: 8, border: '1px solid var(--border-primary)' }}>
                <div className="flex items-center gap-8 mb-6">
                  <span className="font-semibold text-sm">{g.name}</span>
                  <button
                    className="btn btn-ghost btn-icon"
                    style={{ marginLeft: 'auto', padding: 4 }}
                    onClick={() => deleteTargetGroup(g.id)}
                  >
                    <Trash2 size={11} className="color-red" />
                  </button>
                </div>
                <div className="text-xs color-muted mb-8">
                  {g.targets.length} target{g.targets.length !== 1 ? 's' : ''}
                  {' · '}{new Date(g.createdAt).toLocaleDateString()}
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                  {groupTargets.slice(0, 4).map((t) => (
                    <span key={t.id} className="tag" style={{ fontSize: '0.65rem' }}>{t.name}</span>
                  ))}
                  {groupTargets.length > 4 && <span className="tag">+{groupTargets.length - 4}</span>}
                </div>
                <button
                  className="btn btn-ghost btn-sm"
                  style={{ width: '100%', fontSize: '0.72rem' }}
                  onClick={() => setSelectedTargets(g.targets)}
                >
                  Load Group →
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Selection summary */}
      {selectedTargetIds.length > 0 && (
        <div style={{ marginTop: 16, padding: '12px 14px', background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.25)', borderRadius: 8 }}>
          <div className="flex items-center gap-8 mb-6">
            <Check size={13} className="color-blue" />
            <span className="text-sm font-semibold color-blue">{selectedTargetIds.length} selected</span>
          </div>
          {selectedTargetIds.length > 0 && !showInput && (
            <button className="btn btn-ghost btn-sm" style={{ width: '100%', fontSize: '0.72rem' }} onClick={() => setShowInput(true)}>
              <Plus size={11} /> Save as Group
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

const TYPE_FILTERS: { value: TType | 'all'; label: string; icon: React.FC<any> }[] = [
  { value: 'all',          label: 'All Types',    icon: Filter },
  { value: 'kubernetes',   label: 'Kubernetes',   icon: Server },
  { value: 'aws',          label: 'AWS Regions',  icon: Cloud },
  { value: 'microservice', label: 'Microservices',icon: Zap },
];

const HEALTH_FILTERS = ['all', 'healthy', 'warning', 'critical'] as const;

export default function TargetSelection() {
  const { targets, selectedTargetIds, toggleTargetSelection, setSelectedTargets } = useChaosStore();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<TType | 'all'>('all');
  const [healthFilter, setHealthFilter] = useState<string>('all');
  const [isDiscovering, setIsDiscovering] = useState(false);

  const filtered = useMemo(() =>
    targets.filter((t) => {
      const matchSearch = !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.type.includes(search.toLowerCase()) ||
        (t.region ?? '').includes(search.toLowerCase()) ||
        Object.values(t.tags).some((v) => v.includes(search.toLowerCase()));
      const matchType = typeFilter === 'all' || t.type === typeFilter;
      const matchHealth = healthFilter === 'all' || t.health === healthFilter;
      return matchSearch && matchType && matchHealth;
    }),
    [targets, search, typeFilter, healthFilter]
  );

  const handleSimulateDiscovery = () => {
    setIsDiscovering(true);
    setTimeout(() => setIsDiscovering(false), 2000);
  };

  const healthCounts = useMemo(() => ({
    healthy: targets.filter((t) => t.health === 'healthy').length,
    warning: targets.filter((t) => t.health === 'warning').length,
    critical: targets.filter((t) => t.health === 'critical').length,
  }), [targets]);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Target Selection</h1>
          <p className="page-subtitle">
            {targets.length} targets discovered across Kubernetes, AWS, and microservices
          </p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-ghost"
            onClick={handleSimulateDiscovery}
            disabled={isDiscovering}
          >
            <RefreshCw size={14} className={isDiscovering ? 'animate-spin' : ''} />
            {isDiscovering ? 'Discovering…' : 'Re-discover'}
          </button>
          {selectedTargetIds.length > 0 && (
            <button className="btn btn-ghost" onClick={() => setSelectedTargets([])}>
              Clear ({selectedTargetIds.length})
            </button>
          )}
        </div>
      </div>

      {/* Health summary strip */}
      <div className="grid-3 mb-24">
        {([
          { label: 'Healthy', count: healthCounts.healthy, color: 'green', cls: 'color-green' },
          { label: 'Degraded', count: healthCounts.warning, color: 'amber', cls: 'color-amber' },
          { label: 'Critical', count: healthCounts.critical, color: 'red', cls: 'color-red' },
        ] as const).map(({ label, count, color, cls }) => (
          <div key={label} className={`metric-card ${color}`}>
            <span className="metric-label">{label} Targets</span>
            <span className={`metric-value ${cls}`}>{count}</span>
            <span className="metric-sub">{((count / targets.length) * 100).toFixed(0)}% of total</span>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 280px', gap: 20 }}>
        {/* Left: target list */}
        <div>
          {/* Filters */}
          <div className="flex items-center gap-10 mb-16" style={{ flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', flex: '0 0 220px' }}>
              <Search size={13} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="input" style={{ paddingLeft: 30 }}
                placeholder="Search targets…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="filter-bar">
              {TYPE_FILTERS.map(({ value, label }) => (
                <button key={value} className={`filter-chip ${typeFilter === value ? 'active' : ''}`} onClick={() => setTypeFilter(value)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="filter-bar">
              {HEALTH_FILTERS.map((h) => (
                <button key={h} className={`filter-chip ${healthFilter === h ? 'active' : ''}`} onClick={() => setHealthFilter(h)}
                  style={{ textTransform: 'capitalize' }}>
                  {h === 'all' ? 'All Health' : h}
                </button>
              ))}
            </div>
          </div>

          {/* Select all bar */}
          <div className="flex items-center gap-10 mb-12">
            <span className="text-sm color-muted">{filtered.length} targets</span>
            <button
              className="btn btn-ghost btn-sm ml-auto"
              onClick={() => setSelectedTargets(filtered.map((t) => t.id))}
            >
              Select All Visible
            </button>
          </div>

          {/* Target Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--text-muted)' }}>
                <Target size={36} style={{ margin: '0 auto 12px', opacity: 0.3 }} />
                <p className="text-sm">No targets match your filters</p>
              </div>
            ) : (
              filtered.map((target) => (
                <TargetCard
                  key={target.id}
                  target={target}
                  selected={selectedTargetIds.includes(target.id)}
                  onToggle={() => toggleTargetSelection(target.id)}
                />
              ))
            )}
          </div>
        </div>

        {/* Right: groups panel */}
        <TargetGroupsPanel />
      </div>
    </div>
  );
}
