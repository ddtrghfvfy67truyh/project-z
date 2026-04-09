// ─── Enums ────────────────────────────────────────────────────────────────────

export type ExperimentStatus =
  | 'idle'
  | 'pending'
  | 'running'
  | 'paused'
  | 'completed'
  | 'failed'
  | 'aborted';

export type HealthStatus = 'healthy' | 'warning' | 'critical' | 'unknown';

export type FailureCategory = 'network' | 'resource' | 'infrastructure';

export type TargetType = 'kubernetes' | 'aws' | 'microservice';

// ─── Experiment ────────────────────────────────────────────────────────────────

export interface FailureParameter {
  key: string;
  label: string;
  type: 'number' | 'string' | 'boolean' | 'select';
  defaultValue: string | number | boolean;
  options?: string[];
  unit?: string;
  min?: number;
  max?: number;
}

export interface ExperimentTemplate {
  id: string;
  name: string;
  description: string;
  category: FailureCategory;
  icon: string;
  defaultDuration: number; // seconds
  severity: 'low' | 'medium' | 'high' | 'critical';
  parameters: FailureParameter[];
  tags: string[];
}

export interface Target {
  id: string;
  name: string;
  type: TargetType;
  region?: string;
  namespace?: string;
  cluster?: string;
  service?: string;
  tags: Record<string, string>;
  health: HealthStatus;
  podCount?: number;
  nodeCount?: number;
  availabilityZone?: string;
}

export interface TargetGroup {
  id: string;
  name: string;
  targets: string[]; // target IDs
  createdAt: string;
}

export interface ExperimentConfig {
  templateId: string;
  name: string;
  description: string;
  blastRadius: number; // 0–100 percentage
  duration: number; // seconds
  rollbackOnFailure: boolean;
  parameters: Record<string, string | number | boolean>;
  targetIds: string[];
  targetGroupId?: string;
}

export interface ExperimentRun {
  id: string;
  config: ExperimentConfig;
  template: ExperimentTemplate;
  status: ExperimentStatus;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  metrics: MetricSnapshot[];
  affectedTargets: string[];
  resilienceScoreBefore: number;
  resilienceScoreAfter: number | null;
  weaknesses: Weakness[];
  logs: LogEntry[];
}

// ─── Metrics & Analytics ──────────────────────────────────────────────────────

export interface MetricSnapshot {
  timestamp: string;
  latencyP99: number;
  errorRate: number;
  throughput: number;
  cpuUsage: number;
  memoryUsage: number;
  availability: number;
}

export interface StateComparison {
  metric: string;
  expected: number;
  actual: number;
  unit: string;
  deviation: number; // percentage
  status: HealthStatus;
}

export interface Weakness {
  id: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affectedComponents: string[];
  recommendation: string;
}

export interface LogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  source: string;
}

export interface HistoricalRun {
  id: string;
  name: string;
  date: string;
  duration: number;
  resilienceScore: number;
  status: ExperimentStatus;
  weaknessCount: number;
  category: FailureCategory;
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

export interface BlastRadiusNode {
  id: string;
  name: string;
  type: 'cluster' | 'service' | 'region' | 'zone';
  health: HealthStatus;
  affected: boolean;
  x: number;
  y: number;
  connections: string[];
}

export interface GlobalMetrics {
  resilienceScore: number;
  activeExperiments: number;
  totalTargets: number;
  healthyTargets: number;
  warningTargets: number;
  criticalTargets: number;
  mttr: number; // Mean Time To Recovery in minutes
  uptime: number; // percentage
}
