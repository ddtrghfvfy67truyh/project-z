import { useState, useMemo, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronRight, ChevronLeft, Power, AlertTriangle, Check,
  Clock, Activity, Sliders, BookOpen, Target,
} from 'lucide-react';
import { useChaosStore } from '../store/useChaosStore';
import { EXPERIMENT_TEMPLATES, TEMPLATE_BY_ID } from '../data/experimentTemplates';
import type { ExperimentConfig, FailureParameter } from '../types';

// ─── Wizard Steps ─────────────────────────────────────────────────────────────

const STEPS = [
  { id: 1, label: 'Select Template', icon: BookOpen },
  { id: 2, label: 'Configure', icon: Sliders },
  { id: 3, label: 'Targets', icon: Target },
  { id: 4, label: 'Review & Launch', icon: Activity },
];

// ─── Step 1: Template Picker ──────────────────────────────────────────────────

function StepTemplate({ selected, onSelect }: { selected: string | null; onSelect: (id: string) => void }) {
  const cats = ['network', 'resource', 'infrastructure'] as const;
  return (
    <div>
      <h3 style={{ marginBottom: 8 }}>Choose a Failure Template</h3>
      <p className="color-secondary text-sm mb-24">Select the type of failure you want to inject.</p>
      {cats.map((cat) => (
        <div key={cat} style={{ marginBottom: 24 }}>
          <div className="text-xs font-bold color-muted mb-12" style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>{cat}</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10 }}>
            {EXPERIMENT_TEMPLATES.filter((t) => t.category === cat).map((t) => (
              <div
                key={t.id}
                className={`card ${selected === t.id ? 'selected' : ''}`}
                style={{
                  cursor: 'pointer', padding: 14, gap: 6,
                  borderColor: selected === t.id ? 'var(--accent-blue)' : undefined,
                  background: selected === t.id ? 'rgba(59,130,246,0.08)' : undefined,
                }}
                onClick={() => onSelect(t.id)}
              >
                <div className="flex items-center gap-8">
                  <span className={`badge badge-${cat}`}>{cat}</span>
                  <span className={`text-xs severity-${t.severity} ml-auto`}>{t.severity}</span>
                </div>
                <div className="font-semibold" style={{ fontSize: '0.88rem' }}>{t.name}</div>
                <div className="text-xs color-secondary">{t.description.slice(0, 80)}…</div>
                {selected === t.id && (
                  <div className="flex items-center gap-6 color-blue text-xs mt-4">
                    <Check size={12} /> Selected
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Parameter Field ──────────────────────────────────────────────────────────

function ParamField({
  param, value, onChange,
}: { param: FailureParameter; value: string | number | boolean; onChange: (v: string | number | boolean) => void }) {
  if (param.type === 'boolean') {
    return (
      <div className="form-group">
        <label className="form-label">{param.label}</label>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn btn-sm ${value ? 'btn-success' : 'btn-ghost'}`} onClick={() => onChange(true)}>Yes</button>
          <button className={`btn btn-sm ${!value ? 'btn-danger' : 'btn-ghost'}`} onClick={() => onChange(false)}>No</button>
        </div>
      </div>
    );
  }
  if (param.type === 'select') {
    return (
      <div className="form-group">
        <label className="form-label">{param.label}</label>
        <select className="select" value={String(value)} onChange={(e) => onChange(e.target.value)}>
          {param.options?.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
      </div>
    );
  }
  if (param.type === 'number' && param.min !== undefined && param.max !== undefined) {
    return (
      <div className="form-group">
        <label className="form-label flex justify-between">
          <span>{param.label}</span>
          <span className="font-mono color-blue">{value}{param.unit ? ` ${param.unit}` : ''}</span>
        </label>
        <input
          type="range"
          min={param.min} max={param.max}
          value={Number(value)}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, var(--accent-blue) ${((Number(value) - param.min!) / (param.max! - param.min!)) * 100}%, rgba(255,255,255,0.1) 0%)`,
          }}
        />
        <div className="flex justify-between">
          <span className="text-xs color-muted">{param.min}{param.unit}</span>
          <span className="text-xs color-muted">{param.max}{param.unit}</span>
        </div>
      </div>
    );
  }
  return (
    <div className="form-group">
      <label className="form-label">{param.label}</label>
      <input className="input" type={param.type} value={String(value)} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

// ─── Step 2: Configure ────────────────────────────────────────────────────────

function StepConfigure({
  config, templateId, onChange,
}: { config: Partial<ExperimentConfig>; templateId: string | null; onChange: (p: Partial<ExperimentConfig>) => void }) {
  const template = templateId ? TEMPLATE_BY_ID.get(templateId) : null;
  if (!template) return <p className="color-secondary">Go back and select a template first.</p>;

  const blastColor = config.blastRadius! <= 25 ? 'var(--accent-green)' : config.blastRadius! <= 60 ? 'var(--accent-amber)' : 'var(--color-critical)';
  const blastRisk = config.blastRadius! <= 25 ? 'Low Risk' : config.blastRadius! <= 60 ? 'Medium Risk' : 'High Risk';

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      {/* Left: basic config */}
      <div>
        <h3 style={{ marginBottom: 16 }}>Basic Configuration</h3>
        <div className="form-group">
          <label className="form-label">Experiment Name</label>
          <input className="input" value={config.name ?? ''} onChange={(e) => onChange({ name: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label">Description</label>
          <textarea className="textarea" value={config.description ?? ''} onChange={(e) => onChange({ description: e.target.value })} />
        </div>
        <div className="form-group">
          <label className="form-label flex justify-between">
            <span>Duration</span>
            <span className="font-mono color-blue">{config.duration}s ({Math.floor((config.duration ?? 0)/60)}m {(config.duration ?? 0) % 60}s)</span>
          </label>
          <input
            type="range" min={30} max={3600} step={30}
            value={config.duration ?? 300}
            onChange={(e) => onChange({ duration: Number(e.target.value) })}
            style={{ background: `linear-gradient(to right, var(--accent-blue) ${(((config.duration ?? 300) - 30) / (3600 - 30)) * 100}%, rgba(255,255,255,0.1) 0%)` }}
          />
          <div className="flex justify-between"><span className="text-xs color-muted">30s</span><span className="text-xs color-muted">60m</span></div>
        </div>
        <div className="form-group">
          <label className="form-label">Rollback on Failure</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <button className={`btn btn-sm ${config.rollbackOnFailure ? 'btn-success' : 'btn-ghost'}`} onClick={() => onChange({ rollbackOnFailure: true })}>Auto-Rollback</button>
            <button className={`btn btn-sm ${!config.rollbackOnFailure ? 'btn-danger' : 'btn-ghost'}`} onClick={() => onChange({ rollbackOnFailure: false })}>Manual</button>
          </div>
        </div>
      </div>

      {/* Right: blast radius + params */}
      <div>
        {/* Blast Radius */}
        <div className="card" style={{ marginBottom: 20, padding: '18px 20px', borderColor: `${blastColor}44` }}>
          <div className="card-title mb-12">Blast Radius Control</div>
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: '3rem', fontWeight: 800, color: blastColor, letterSpacing: '-0.04em', lineHeight: 1 }}>
              {config.blastRadius}%
            </span>
            <div style={{ fontSize: '0.72rem', fontWeight: 600, color: blastColor, textTransform: 'uppercase', letterSpacing: '0.08em', marginTop: 4 }}>
              {blastRisk}
            </div>
          </div>
          <input
            type="range" min={1} max={100}
            value={config.blastRadius ?? 25}
            onChange={(e) => onChange({ blastRadius: Number(e.target.value) })}
            style={{ background: `linear-gradient(to right, ${blastColor} ${config.blastRadius}%, rgba(255,255,255,0.1) 0%)` }}
          />
          <div className="flex justify-between mt-6">
            <span className="text-xs" style={{ color: 'var(--accent-green)' }}>1% (minimal)</span>
            <span className="text-xs" style={{ color: 'var(--color-critical)' }}>100% (full scope)</span>
          </div>
          {config.blastRadius! > 60 && (
            <div style={{ marginTop: 12, padding: '8px 12px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 6 }}>
              <div className="flex items-center gap-6 color-red text-xs">
                <AlertTriangle size={12} />
                High blast radius — verify target scope before executing
              </div>
            </div>
          )}
        </div>

        {/* Failure Parameters */}
        <h3 style={{ marginBottom: 12, fontSize: '0.92rem' }}>Failure Parameters</h3>
        {template.parameters.map((p) => (
          <ParamField
            key={p.key}
            param={p}
            value={config.parameters?.[p.key] ?? p.defaultValue}
            onChange={(v) => onChange({ parameters: { ...config.parameters, [p.key]: v } })}
          />
        ))}
      </div>
    </div>
  );
}

// ─── Step 3: Targets ──────────────────────────────────────────────────────────

function StepTargets({ selectedIds, onToggle }: { selectedIds: string[]; onToggle: (id: string) => void }) {
  const { targets, targetGroups, setSelectedTargets } = useChaosStore();

  return (
    <div>
      <div className="flex items-center justify-between mb-16">
        <div>
          <h3 style={{ marginBottom: 4 }}>Select Targets</h3>
          <p className="text-sm color-secondary">{selectedIds.length} target{selectedIds.length !== 1 ? 's' : ''} selected</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          {targetGroups.map((g) => (
            <button key={g.id} className="btn btn-ghost btn-sm" onClick={() => setSelectedTargets(g.targets)}>
              📦 {g.name}
            </button>
          ))}
          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedTargets([])}>Clear All</button>
          <button className="btn btn-ghost btn-sm" onClick={() => setSelectedTargets(targets.map((t) => t.id))}>Select All</button>
        </div>
      </div>

      {(['kubernetes', 'aws', 'microservice'] as const).map((type) => {
        const group = targets.filter((t) => t.type === type);
        if (!group.length) return null;
        return (
          <div key={type} style={{ marginBottom: 24 }}>
            <div className="text-xs font-bold color-muted mb-10" style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>
              {type === 'kubernetes' ? '☸ Kubernetes Clusters' : type === 'aws' ? '☁ AWS Regions' : '⚡ Microservices'}
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 10 }}>
              {group.map((target) => {
                const selected = selectedIds.includes(target.id);
                return (
                  <div
                    key={target.id}
                    className={`target-card ${selected ? 'selected' : ''}`}
                    onClick={() => onToggle(target.id)}
                  >
                    <div className={`target-card-check`}>
                      {selected && <Check size={11} style={{ color: 'white' }} />}
                    </div>
                    <div className="font-semibold" style={{ fontSize: '0.87rem', paddingRight: 24 }}>{target.name}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {target.region && <span>📍 {target.region}</span>}
                      {target.namespace && <span>ns: {target.namespace}</span>}
                      {target.podCount && <span>🫛 {target.podCount} pods</span>}
                      {target.nodeCount && <span>🖥 {target.nodeCount} nodes</span>}
                    </div>
                    <div className="flex items-center gap-6">
                      <span className={`badge badge-${target.health}`}>{target.health}</span>
                      {Object.entries(target.tags).slice(0, 2).map(([k, v]) => (
                        <span key={k} className="tag">{k}:{v}</span>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Step 4: Review ───────────────────────────────────────────────────────────

function StepReview({ config, templateId, selectedIds }: { config: Partial<ExperimentConfig>; templateId: string | null; selectedIds: string[] }) {
  const template = templateId ? TEMPLATE_BY_ID.get(templateId) : null;
  const { targets } = useChaosStore();
  const selectedTargets = targets.filter((t) => selectedIds.includes(t.id));

  const rows = [
    ['Template', template?.name ?? '—'],
    ['Experiment Name', config.name ?? '—'],
    ['Duration', `${config.duration}s`],
    ['Blast Radius', `${config.blastRadius}%`],
    ['Rollback', config.rollbackOnFailure ? 'Auto-rollback enabled' : 'Manual rollback'],
    ['Targets', `${selectedIds.length} selected`],
  ];

  const isReady = template && config.name && selectedIds.length > 0;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
      <div>
        <h3 style={{ marginBottom: 16 }}>Experiment Summary</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0, borderRadius: 10, overflow: 'hidden', border: '1px solid var(--border-primary)' }}>
          {rows.map(([k, v], i) => (
            <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '11px 16px', background: i % 2 === 0 ? 'var(--bg-tertiary)' : 'var(--bg-card)' }}>
              <span className="text-sm color-secondary">{k}</span>
              <span className="text-sm font-semibold">{v}</span>
            </div>
          ))}
        </div>

        {config.blastRadius! > 60 && (
          <div style={{ marginTop: 16, padding: '12px 16px', background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 10 }}>
            <div className="flex items-center gap-8 color-red font-semibold text-sm mb-6">
              <AlertTriangle size={14} /> High Blast Radius Warning
            </div>
            <div className="text-xs color-secondary">
              This experiment targets {config.blastRadius}% of the selected infrastructure. Ensure this is intentional and that a runbook is in place.
            </div>
          </div>
        )}

        {!isReady && (
          <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8 }}>
            <div className="text-xs color-amber">Complete all steps before launching.</div>
          </div>
        )}
      </div>

      <div>
        <h3 style={{ marginBottom: 16 }}>Selected Targets ({selectedTargets.length})</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {selectedTargets.map((t) => (
            <div key={t.id} style={{ padding: '10px 14px', background: 'var(--bg-tertiary)', borderRadius: 8, border: '1px solid var(--border-primary)' }}>
              <div className="flex items-center gap-8">
                <span className="font-semibold text-sm">{t.name}</span>
                <span className={`badge badge-${t.health} ml-auto`}>{t.health}</span>
              </div>
              <div className="text-xs color-muted mt-4">{t.type} · {t.region ?? t.cluster ?? t.service ?? ''}</div>
            </div>
          ))}
        </div>

        {/* Parameters recap */}
        {config.parameters && Object.keys(config.parameters).length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h3 style={{ marginBottom: 10, fontSize: '0.88rem' }}>Failure Parameters</h3>
            <div style={{ background: 'var(--bg-tertiary)', borderRadius: 8, padding: '10px 14px', border: '1px solid var(--border-primary)' }}>
              {Object.entries(config.parameters).map(([k, v]) => (
                <div key={k} className="flex justify-between mb-4">
                  <span className="text-xs color-secondary">{k}</span>
                  <span className="font-mono text-xs color-blue">{String(v)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Main Designer Page ───────────────────────────────────────────────────────

export default function ExperimentDesigner() {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLaunching, setIsLaunching] = useState(false);
  const navigate = useNavigate();

  const {
    draftConfig, setDraftConfig, selectedTemplateId, selectTemplate,
    selectedTargetIds, toggleTargetSelection, createRun, resetDraftConfig,
    killSwitchActive, triggerKillSwitch,
  } = useChaosStore();

  const canAdvance = useMemo(() => {
    if (currentStep === 1) return !!selectedTemplateId;
    if (currentStep === 2) return !!draftConfig.name && !!draftConfig.duration;
    if (currentStep === 3) return selectedTargetIds.length > 0;
    return true;
  }, [currentStep, selectedTemplateId, draftConfig, selectedTargetIds]);

  const handleLaunch = useCallback(() => {
    if (!selectedTemplateId || !draftConfig.name || selectedTargetIds.length === 0) return;
    setIsLaunching(true);
    setTimeout(() => {
      const config: ExperimentConfig = {
        templateId: selectedTemplateId,
        name: draftConfig.name!,
        description: draftConfig.description ?? '',
        blastRadius: draftConfig.blastRadius ?? 25,
        duration: draftConfig.duration ?? 300,
        rollbackOnFailure: draftConfig.rollbackOnFailure ?? true,
        parameters: draftConfig.parameters ?? {},
        targetIds: selectedTargetIds,
      };
      createRun(config);
      resetDraftConfig();
      setIsLaunching(false);
      navigate('/');
    }, 800);
  }, [selectedTemplateId, draftConfig, selectedTargetIds, createRun, resetDraftConfig, navigate]);

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <div>
          <h1 className="page-title">Experiment Designer</h1>
          <p className="page-subtitle">Configure and launch a fault injection experiment</p>
        </div>
        {/* Kill Switch Prominent Version */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6 }}>
          <button
            className={`kill-switch-btn ${killSwitchActive ? 'active' : ''}`}
            style={{ padding: '13px 28px', fontSize: '0.88rem' }}
            onClick={triggerKillSwitch}
          >
            <Power size={16} strokeWidth={2.5} />
            {killSwitchActive ? '🔴 ALL EXPERIMENTS KILLED' : '⚡ KILL SWITCH'}
          </button>
          <span className="text-xs color-muted">Immediately terminates all active experiments</span>
        </div>
      </div>

      {/* Wizard Progress */}
      <div className="wizard-steps mb-24" style={{ background: 'var(--bg-card)', borderRadius: 12, padding: '18px 24px', border: '1px solid var(--border-primary)' }}>
        {STEPS.map((step, i) => {
          const done = currentStep > step.id;
          const active = currentStep === step.id;
          return (
            <div key={step.id} className="wizard-step" style={{ flex: 1 }}>
              <div
                className={`wizard-step-dot ${active ? 'active' : done ? 'done' : ''}`}
                style={{ cursor: done ? 'pointer' : 'default' }}
                onClick={() => done && setCurrentStep(step.id)}
              >
                {done ? <Check size={13} /> : step.id}
              </div>
              <div>
                <div className={`wizard-step-label ${active ? 'active' : done ? 'done' : ''}`}>{step.label}</div>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`wizard-step-connector ${done ? 'done' : ''}`} />
              )}
            </div>
          );
        })}
      </div>

      {/* Step Content */}
      <div className="card" style={{ padding: 28, minHeight: 400 }}>
        {currentStep === 1 && (
          <StepTemplate selected={selectedTemplateId} onSelect={(id) => selectTemplate(id)} />
        )}
        {currentStep === 2 && (
          <StepConfigure config={draftConfig} templateId={selectedTemplateId} onChange={setDraftConfig} />
        )}
        {currentStep === 3 && (
          <StepTargets selectedIds={selectedTargetIds} onToggle={toggleTargetSelection} />
        )}
        {currentStep === 4 && (
          <StepReview config={draftConfig} templateId={selectedTemplateId} selectedIds={selectedTargetIds} />
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-20">
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            className="btn btn-ghost"
            onClick={() => setCurrentStep((s) => Math.max(1, s - 1))}
            disabled={currentStep === 1}
          >
            <ChevronLeft size={15} />
            Back
          </button>
          <button className="btn btn-ghost" onClick={() => { resetDraftConfig(); setCurrentStep(1); }}>
            Reset
          </button>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {currentStep < 4 && (
            <button
              className="btn btn-primary"
              onClick={() => setCurrentStep((s) => Math.min(4, s + 1))}
              disabled={!canAdvance}
            >
              Next
              <ChevronRight size={15} />
            </button>
          )}
          {currentStep === 4 && (
            <button
              className="btn btn-success btn-lg"
              onClick={handleLaunch}
              disabled={isLaunching || killSwitchActive || !selectedTemplateId || !draftConfig.name || selectedTargetIds.length === 0}
            >
              {isLaunching ? (
                <>
                  <span className="animate-spin">⟳</span> Launching…
                </>
              ) : killSwitchActive ? (
                'Kill Switch Active'
              ) : (
                <>
                  <Activity size={15} /> Launch Experiment
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
