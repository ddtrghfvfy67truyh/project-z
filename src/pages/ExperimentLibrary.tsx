import { useState, useMemo, type FC } from 'react';
import { Search, Clock, AlertTriangle, Cpu, Wifi, Map, Activity, Globe, HardDrive, MemoryStick, Zap } from 'lucide-react';
import { EXPERIMENT_TEMPLATES } from '../data/experimentTemplates';
import type { ExperimentTemplate, FailureCategory } from '../types';
import { useNavigate } from 'react-router-dom';
import { useChaosStore } from '../store/useChaosStore';

const ICON_MAP: Record<string, FC<{ size?: number }>> = {
  network: Wifi,
  resource: Cpu,
  infrastructure: Map,
  latency: Clock,
  packetLoss: AlertTriangle,
  cpu: Cpu,
  memory: MemoryStick,
  disk: HardDrive,
  process: Activity,
  dns: Globe,
  power: Zap,
};

function TemplateCard({ template, onSelect }: { template: ExperimentTemplate; onSelect: (t: ExperimentTemplate) => void }) {
  const Icon = ICON_MAP[template.icon] ?? Activity;
  const cat = template.category;

  return (
    <div className="template-card" onClick={() => onSelect(template)}>
      <div className="flex items-start gap-12">
        <div className={`template-icon ${cat}`}>
          <Icon size={20} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="flex items-center gap-8 mb-6">
            <span className={`badge badge-${cat}`}>{cat}</span>
            <span className={`text-xs font-semibold severity-${template.severity}`} style={{ marginLeft: 'auto' }}>
              {template.severity.toUpperCase()}
            </span>
          </div>
          <h3 style={{ fontSize: '0.92rem', marginBottom: 4 }}>{template.name}</h3>
          <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
            {template.description}
          </p>
        </div>
      </div>

      <hr className="divider" />

      {/* Parameters preview */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {template.parameters.slice(0, 3).map((p) => (
          <div key={p.key} className="flex items-center gap-6" style={{ fontSize: '0.73rem' }}>
            <span className="color-muted">{p.label}:</span>
            <span className="font-mono color-secondary">
              {String(p.defaultValue)}{p.unit ? ` ${p.unit}` : ''}
            </span>
          </div>
        ))}
      </div>

      {/* Tags + duration */}
      <div className="flex items-center gap-6" style={{ flexWrap: 'wrap', marginTop: 4 }}>
        {template.tags.slice(0, 3).map((tag) => (
          <span key={tag} className="tag">{tag}</span>
        ))}
        <span className="ml-auto text-xs color-muted flex items-center gap-4">
          <Clock size={11} />
          {template.defaultDuration}s
        </span>
      </div>

      <button
        className="btn btn-primary btn-sm"
        style={{ width: '100%', marginTop: 4 }}
        onClick={(e) => { e.stopPropagation(); onSelect(template); }}
      >
        Use Template →
      </button>
    </div>
  );
}

const CATEGORIES: { value: FailureCategory | 'all'; label: string }[] = [
  { value: 'all', label: 'All Categories' },
  { value: 'network', label: 'Network' },
  { value: 'resource', label: 'Resource' },
  { value: 'infrastructure', label: 'Infrastructure' },
];

const SEVERITIES = ['all', 'low', 'medium', 'high', 'critical'] as const;

export default function ExperimentLibrary() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<FailureCategory | 'all'>('all');
  const [severity, setSeverity] = useState<string>('all');
  const navigate = useNavigate();
  const { selectTemplate, setDraftConfig } = useChaosStore();

  const filtered = useMemo(() => {
    return EXPERIMENT_TEMPLATES.filter((t) => {
      const matchSearch =
        !search ||
        t.name.toLowerCase().includes(search.toLowerCase()) ||
        t.description.toLowerCase().includes(search.toLowerCase()) ||
        t.tags.some((tag) => tag.includes(search.toLowerCase()));
      const matchCat = category === 'all' || t.category === category;
      const matchSev = severity === 'all' || t.severity === severity;
      return matchSearch && matchCat && matchSev;
    });
  }, [search, category, severity]);

  const handleSelect = (template: ExperimentTemplate) => {
    selectTemplate(template.id);
    const defaults: Record<string, string | number | boolean> = {};
    template.parameters.forEach((p) => { defaults[p.key] = p.defaultValue; });
    setDraftConfig({
      templateId: template.id,
      name: template.name,
      description: template.description,
      blastRadius: 25,
      duration: template.defaultDuration,
      rollbackOnFailure: true,
      parameters: defaults,
    });
    navigate('/designer');
  };

  const byCat = useMemo(() => {
    const map: Record<string, number> = { network: 0, resource: 0, infrastructure: 0 };
    EXPERIMENT_TEMPLATES.forEach((t) => { map[t.category] = (map[t.category] || 0) + 1; });
    return map;
  }, []);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Experiment Library</h1>
          <p className="page-subtitle">{EXPERIMENT_TEMPLATES.length} pre-built failure mode templates across 3 categories</p>
        </div>
      </div>

      {/* Category stat cards */}
      <div className="grid-3 mb-24">
        {(Object.entries(byCat) as [FailureCategory, number][]).map(([cat, count]) => (
          <div
            key={cat}
            className={`card ${category === cat ? 'selected' : ''}`}
            style={{ cursor: 'pointer', borderColor: category === cat ? 'var(--accent-blue)' : undefined }}
            onClick={() => setCategory(cat === category ? 'all' : cat)}
          >
            <div className="flex items-center gap-12">
              <div className={`template-icon ${cat}`} style={{ width: 36, height: 36, borderRadius: 8 }}>
                {cat === 'network' ? <Wifi size={18} /> : cat === 'resource' ? <Cpu size={18} /> : <Map size={18} />}
              </div>
              <div>
                <div className="font-semibold" style={{ textTransform: 'capitalize' }}>{cat}</div>
                <div className="text-xs color-muted">{count} templates</div>
              </div>
              <span className={`ml-auto badge badge-${cat}`}>{cat}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-12 mb-24" style={{ flexWrap: 'wrap' }}>
        {/* Search */}
        <div style={{ position: 'relative', flex: '0 0 260px' }}>
          <Search size={14} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Search experiments…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filter-bar">
          {CATEGORIES.map(({ value, label }) => (
            <button key={value} className={`filter-chip ${category === value ? 'active' : ''}`} onClick={() => setCategory(value)}>
              {label}
            </button>
          ))}
        </div>

        <div className="filter-bar" style={{ marginLeft: 'auto' }}>
          {SEVERITIES.map((s) => (
            <button key={s} className={`filter-chip ${severity === s ? 'active' : ''}`} onClick={() => setSeverity(s)}
              style={{ textTransform: 'capitalize' }}>
              {s === 'all' ? 'All Severities' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="text-sm color-muted mb-16">
        Showing {filtered.length} of {EXPERIMENT_TEMPLATES.length} templates
      </div>

      {/* Grid */}
      {filtered.length > 0 ? (
        <div className="grid-auto">
          {filtered.map((t) => (
            <TemplateCard key={t.id} template={t} onSelect={handleSelect} />
          ))}
        </div>
      ) : (
        <div style={{ textAlign: 'center', padding: '64px 0', color: 'var(--text-muted)' }}>
          <Search size={40} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
          <p>No templates match your filters.</p>
          <button className="btn btn-ghost btn-sm mt-12" onClick={() => { setSearch(''); setCategory('all'); setSeverity('all'); }}>
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
}
