import { create } from 'zustand';
import type {
  ExperimentRun,
  ExperimentConfig,
  GlobalMetrics,
  Target,
  TargetGroup,
} from '../types';
import {
  MOCK_RUNS,
  INITIAL_GLOBAL_METRICS,
  MOCK_TARGETS,
  MOCK_TARGET_GROUPS,
} from '../data/mockData';
import { TEMPLATE_BY_ID } from '../data/experimentTemplates';

// ─── State Shape ──────────────────────────────────────────────────────────────

interface ChaosStore {
  // Global
  globalMetrics: GlobalMetrics;
  killSwitchActive: boolean;

  // Experiments
  runs: ExperimentRun[];
  activeRunId: string | null;
  selectedTemplateId: string | null;
  draftConfig: Partial<ExperimentConfig>;

  // Targets
  targets: Target[];
  targetGroups: TargetGroup[];
  selectedTargetIds: string[];

  // UI
  notification: { message: string; type: 'success' | 'error' | 'warning' | 'info' } | null;

  // Actions
  triggerKillSwitch: () => void;
  resetKillSwitch: () => void;
  createRun: (config: ExperimentConfig) => string;
  pauseRun: (id: string) => void;
  resumeRun: (id: string) => void;
  abortRun: (id: string) => void;
  completeRun: (id: string) => void;
  setActiveRun: (id: string | null) => void;
  selectTemplate: (id: string | null) => void;
  setDraftConfig: (patch: Partial<ExperimentConfig>) => void;
  resetDraftConfig: () => void;
  toggleTargetSelection: (id: string) => void;
  setSelectedTargets: (ids: string[]) => void;
  saveTargetGroup: (name: string) => void;
  deleteTargetGroup: (id: string) => void;
  updateGlobalMetrics: (patch: Partial<GlobalMetrics>) => void;
  showNotification: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void;
  clearNotification: () => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useChaosStore = create<ChaosStore>()((set, get) => ({
    globalMetrics: INITIAL_GLOBAL_METRICS,
    killSwitchActive: false,
    runs: MOCK_RUNS,
    activeRunId: null,
    selectedTemplateId: null,
    draftConfig: {},
    targets: MOCK_TARGETS,
    targetGroups: MOCK_TARGET_GROUPS,
    selectedTargetIds: [],
    notification: null,

    // ── Kill Switch ──────────────────────────────────────────────────────────
    triggerKillSwitch: () => {
      set((state) => ({
        killSwitchActive: true,
        runs: state.runs.map((r) =>
          r.status === 'running' || r.status === 'paused' || r.status === 'pending'
            ? { ...r, status: 'aborted', completedAt: new Date().toISOString() }
            : r
        ),
        globalMetrics: {
          ...state.globalMetrics,
          activeExperiments: 0,
        },
        notification: { message: '🚨 Kill Switch Activated — All experiments terminated.', type: 'error' },
      }));
    },

    resetKillSwitch: () => set({ killSwitchActive: false }),

    // ── Experiment Lifecycle ─────────────────────────────────────────────────
    createRun: (config: ExperimentConfig) => {
      const template = TEMPLATE_BY_ID.get(config.templateId);
      if (!template) throw new Error(`Template "${config.templateId}" not found`);

      const id = `run-${Date.now()}`;
      const now = new Date().toISOString();
      const newRun: ExperimentRun = {
        id,
        config,
        template,
        status: 'pending',
        startedAt: null,
        completedAt: null,
        createdAt: now,
        metrics: [],
        affectedTargets: config.targetIds,
        resilienceScoreBefore: get().globalMetrics.resilienceScore,
        resilienceScoreAfter: null,
        weaknesses: [],
        logs: [
          {
            timestamp: now,
            level: 'info',
            message: `Experiment "${config.name}" queued for execution`,
            source: 'chaos-controller',
          },
        ],
      };

      set((state) => ({
        runs: [newRun, ...state.runs],
        globalMetrics: {
          ...state.globalMetrics,
          activeExperiments: state.globalMetrics.activeExperiments + 1,
        },
        notification: { message: `Experiment "${config.name}" created successfully`, type: 'success' },
      }));

      // Simulate run starting after 800ms
      setTimeout(() => {
        set((state) => ({
          runs: state.runs.map((r) =>
            r.id === id
              ? { ...r, status: 'running', startedAt: new Date().toISOString() }
              : r
          ),
        }));
      }, 800);

      return id;
    },

    pauseRun: (id) =>
      set((state) => ({
        runs: state.runs.map((r) =>
          r.id === id && r.status === 'running' ? { ...r, status: 'paused' } : r
        ),
        notification: { message: 'Experiment paused', type: 'warning' },
      })),

    resumeRun: (id) =>
      set((state) => ({
        runs: state.runs.map((r) =>
          r.id === id && r.status === 'paused' ? { ...r, status: 'running' } : r
        ),
        notification: { message: 'Experiment resumed', type: 'info' },
      })),

    abortRun: (id) =>
      set((state) => ({
        runs: state.runs.map((r) =>
          r.id === id && (r.status === 'running' || r.status === 'paused' || r.status === 'pending')
            ? { ...r, status: 'aborted', completedAt: new Date().toISOString() }
            : r
        ),
        globalMetrics: {
          ...state.globalMetrics,
          activeExperiments: Math.max(0, state.globalMetrics.activeExperiments - 1),
        },
        notification: { message: 'Experiment aborted', type: 'warning' },
      })),

    completeRun: (id) =>
      set((state) => ({
        runs: state.runs.map((r) =>
          r.id === id
            ? {
                ...r,
                status: 'completed',
                completedAt: new Date().toISOString(),
                resilienceScoreAfter: r.resilienceScoreBefore - Math.floor(Math.random() * 8),
              }
            : r
        ),
        globalMetrics: {
          ...state.globalMetrics,
          activeExperiments: Math.max(0, state.globalMetrics.activeExperiments - 1),
        },
      })),

    setActiveRun: (id) => set({ activeRunId: id }),

    // ── Template / Config ────────────────────────────────────────────────────
    selectTemplate: (id) => set({ selectedTemplateId: id }),

    setDraftConfig: (patch) =>
      set((state) => ({ draftConfig: { ...state.draftConfig, ...patch } })),

    resetDraftConfig: () => set({ draftConfig: {}, selectedTemplateId: null, selectedTargetIds: [] }),

    // ── Target Selection ─────────────────────────────────────────────────────
    toggleTargetSelection: (id) =>
      set((state) => ({
        selectedTargetIds: state.selectedTargetIds.includes(id)
          ? state.selectedTargetIds.filter((t) => t !== id)
          : [...state.selectedTargetIds, id],
      })),

    setSelectedTargets: (ids) => set({ selectedTargetIds: ids }),

    saveTargetGroup: (name) => {
      const { selectedTargetIds } = get();
      if (selectedTargetIds.length === 0) return;
      const group: TargetGroup = {
        id: `grp-${Date.now()}`,
        name,
        targets: selectedTargetIds,
        createdAt: new Date().toISOString(),
      };
      set((state) => ({
        targetGroups: [...state.targetGroups, group],
        notification: { message: `Target group "${name}" saved`, type: 'success' },
      }));
    },

    deleteTargetGroup: (id) =>
      set((state) => ({
        targetGroups: state.targetGroups.filter((g) => g.id !== id),
      })),

    // ── Metrics ──────────────────────────────────────────────────────────────
    updateGlobalMetrics: (patch) =>
      set((state) => ({ globalMetrics: { ...state.globalMetrics, ...patch } })),

    // ── Notifications ─────────────────────────────────────────────────────────
    showNotification: (message, type = 'info') =>
      set({ notification: { message, type } }),

    clearNotification: () => set({ notification: null }),
}));

// ─── Selectors ────────────────────────────────────────────────────────────────

export const selectActiveRuns = (state: ChaosStore) =>
  state.runs.filter((r) => r.status === 'running' || r.status === 'paused' || r.status === 'pending');

export const selectCompletedRuns = (state: ChaosStore) =>
  state.runs.filter((r) => r.status === 'completed' || r.status === 'aborted' || r.status === 'failed');

export { useShallow } from 'zustand/shallow';
