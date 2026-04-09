import type {
  Target,
  ExperimentRun,
  GlobalMetrics,
  BlastRadiusNode,
  HistoricalRun,
  TargetGroup,
} from '../types';
import { EXPERIMENT_TEMPLATES } from './experimentTemplates';

// ─── Targets ──────────────────────────────────────────────────────────────────

export const MOCK_TARGETS: Target[] = [
  {
    id: 'tgt-k8s-prod-us',
    name: 'prod-us-cluster',
    type: 'kubernetes',
    cluster: 'prod-us-cluster',
    region: 'us-east-1',
    namespace: 'production',
    tags: { env: 'production', team: 'platform' },
    health: 'healthy',
    podCount: 142,
    nodeCount: 12,
  },
  {
    id: 'tgt-k8s-prod-eu',
    name: 'prod-eu-cluster',
    type: 'kubernetes',
    cluster: 'prod-eu-cluster',
    region: 'eu-west-1',
    namespace: 'production',
    tags: { env: 'production', team: 'platform' },
    health: 'warning',
    podCount: 98,
    nodeCount: 8,
  },
  {
    id: 'tgt-k8s-staging',
    name: 'staging-cluster',
    type: 'kubernetes',
    cluster: 'staging-cluster',
    region: 'us-east-1',
    namespace: 'staging',
    tags: { env: 'staging', team: 'platform' },
    health: 'healthy',
    podCount: 55,
    nodeCount: 6,
  },
  {
    id: 'tgt-aws-us-east-1',
    name: 'us-east-1',
    type: 'aws',
    region: 'us-east-1',
    availabilityZone: 'us-east-1a,us-east-1b,us-east-1c',
    tags: { provider: 'aws', criticality: 'high' },
    health: 'healthy',
  },
  {
    id: 'tgt-aws-eu-west-1',
    name: 'eu-west-1',
    type: 'aws',
    region: 'eu-west-1',
    availabilityZone: 'eu-west-1a,eu-west-1b',
    tags: { provider: 'aws', criticality: 'high' },
    health: 'healthy',
  },
  {
    id: 'tgt-svc-payment',
    name: 'payment-service',
    type: 'microservice',
    cluster: 'prod-us-cluster',
    namespace: 'production',
    service: 'payment-service',
    tags: { tier: 'critical', domain: 'payments' },
    health: 'healthy',
    podCount: 12,
  },
  {
    id: 'tgt-svc-auth',
    name: 'auth-service',
    type: 'microservice',
    cluster: 'prod-us-cluster',
    namespace: 'production',
    service: 'auth-service',
    tags: { tier: 'critical', domain: 'identity' },
    health: 'healthy',
    podCount: 8,
  },
  {
    id: 'tgt-svc-catalog',
    name: 'catalog-service',
    type: 'microservice',
    cluster: 'prod-us-cluster',
    namespace: 'production',
    service: 'catalog-service',
    tags: { tier: 'standard', domain: 'commerce' },
    health: 'warning',
    podCount: 6,
  },
  {
    id: 'tgt-svc-notification',
    name: 'notification-service',
    type: 'microservice',
    cluster: 'prod-eu-cluster',
    namespace: 'production',
    service: 'notification-service',
    tags: { tier: 'standard', domain: 'messaging' },
    health: 'critical',
    podCount: 3,
  },
  {
    id: 'tgt-svc-api-gateway',
    name: 'api-gateway',
    type: 'microservice',
    cluster: 'prod-us-cluster',
    namespace: 'production',
    service: 'api-gateway',
    tags: { tier: 'critical', domain: 'routing' },
    health: 'healthy',
    podCount: 10,
  },
];

export const MOCK_TARGET_GROUPS: TargetGroup[] = [
  {
    id: 'grp-production-k8s',
    name: 'All Production K8s',
    targets: ['tgt-k8s-prod-us', 'tgt-k8s-prod-eu'],
    createdAt: '2026-04-01T10:00:00Z',
  },
  {
    id: 'grp-critical-services',
    name: 'Critical Microservices',
    targets: ['tgt-svc-payment', 'tgt-svc-auth', 'tgt-svc-api-gateway'],
    createdAt: '2026-04-05T14:30:00Z',
  },
  {
    id: 'grp-us-east-full',
    name: 'US-East Full Stack',
    targets: ['tgt-k8s-prod-us', 'tgt-aws-us-east-1', 'tgt-svc-payment'],
    createdAt: '2026-04-07T09:00:00Z',
  },
];

// ─── Experiment Runs ──────────────────────────────────────────────────────────

const generateMetrics = (count: number, degraded = false) =>
  Array.from({ length: count }, (_, i) => {
    const t = new Date(Date.now() - (count - i) * 30000);
    const noise = () => (Math.random() - 0.5) * 10;
    return {
      timestamp: t.toISOString(),
      latencyP99: degraded ? 480 + noise() * 4 : 85 + noise(),
      errorRate: degraded ? 12 + Math.random() * 3 : 0.2 + Math.random() * 0.3,
      throughput: degraded ? 820 - noise() * 20 : 1200 + noise() * 30,
      cpuUsage: degraded ? 88 + noise() * 2 : 35 + noise() * 5,
      memoryUsage: degraded ? 76 + noise() : 42 + noise() * 3,
      availability: degraded ? 94 + Math.random() * 2 : 99.9,
    };
  });

export const MOCK_RUNS: ExperimentRun[] = [
  {
    id: 'run-001',
    config: {
      templateId: 'net-latency-inject',
      name: 'Payment Latency Stress Test',
      description: 'Validate payment service under high-latency conditions',
      blastRadius: 30,
      duration: 300,
      rollbackOnFailure: true,
      parameters: { latencyMs: 250, jitterMs: 80, direction: 'egress' },
      targetIds: ['tgt-svc-payment'],
    },
    template: EXPERIMENT_TEMPLATES[0],
    status: 'running',
    startedAt: new Date(Date.now() - 120000).toISOString(),
    completedAt: null,
    createdAt: new Date(Date.now() - 180000).toISOString(),
    metrics: generateMetrics(8, true),
    affectedTargets: ['tgt-svc-payment'],
    resilienceScoreBefore: 84,
    resilienceScoreAfter: null,
    weaknesses: [],
    logs: [
      { timestamp: new Date(Date.now() - 120000).toISOString(), level: 'info', message: 'Experiment started: latency injection activated', source: 'chaos-controller' },
      { timestamp: new Date(Date.now() - 90000).toISOString(), level: 'warn', message: 'P99 latency exceeded SLO threshold (250ms)', source: 'metrics-collector' },
      { timestamp: new Date(Date.now() - 60000).toISOString(), level: 'error', message: 'Downstream timeout in checkout-service after 350ms', source: 'checkout-service' },
    ],
  },
  {
    id: 'run-002',
    config: {
      templateId: 'res-cpu-starvation',
      name: 'Auth Service CPU Stress',
      description: 'CPU saturation test for auth service under load',
      blastRadius: 20,
      duration: 300,
      rollbackOnFailure: true,
      parameters: { loadPercent: 85, workerCount: 4 },
      targetIds: ['tgt-svc-auth'],
    },
    template: EXPERIMENT_TEMPLATES[4],
    status: 'paused',
    startedAt: new Date(Date.now() - 300000).toISOString(),
    completedAt: null,
    createdAt: new Date(Date.now() - 360000).toISOString(),
    metrics: generateMetrics(10),
    affectedTargets: ['tgt-svc-auth'],
    resilienceScoreBefore: 87,
    resilienceScoreAfter: null,
    weaknesses: [],
    logs: [
      { timestamp: new Date(Date.now() - 300000).toISOString(), level: 'info', message: 'CPU stress worker initialized on 4 threads', source: 'chaos-controller' },
      { timestamp: new Date(Date.now() - 240000).toISOString(), level: 'warn', message: 'Experiment paused by operator', source: 'chaos-controller' },
    ],
  },
];

// ─── Historical Runs ──────────────────────────────────────────────────────────

export const HISTORICAL_RUNS: HistoricalRun[] = [
  { id: 'h-001', name: 'Regional Failover Drill', date: '2026-04-08', duration: 300, resilienceScore: 71, status: 'completed', weaknessCount: 3, category: 'infrastructure' },
  { id: 'h-002', name: 'Payment Latency Stress Test', date: '2026-04-07', duration: 300, resilienceScore: 78, status: 'completed', weaknessCount: 2, category: 'network' },
  { id: 'h-003', name: 'Auth CPU Saturation', date: '2026-04-06', duration: 180, resilienceScore: 83, status: 'completed', weaknessCount: 1, category: 'resource' },
  { id: 'h-004', name: 'DNS Blackout Test', date: '2026-04-05', duration: 120, resilienceScore: 65, status: 'failed', weaknessCount: 5, category: 'network' },
  { id: 'h-005', name: 'Pod Termination Chaos', date: '2026-04-04', duration: 60, resilienceScore: 81, status: 'completed', weaknessCount: 1, category: 'infrastructure' },
  { id: 'h-006', name: 'Memory Leak Simulation', date: '2026-04-03', duration: 600, resilienceScore: 76, status: 'completed', weaknessCount: 2, category: 'resource' },
  { id: 'h-007', name: 'Packet Loss — EU', date: '2026-04-02', duration: 300, resilienceScore: 88, status: 'completed', weaknessCount: 1, category: 'network' },
  { id: 'h-008', name: 'AZ Blackout us-east-1b', date: '2026-04-01', duration: 180, resilienceScore: 69, status: 'aborted', weaknessCount: 4, category: 'infrastructure' },
];

// ─── Global Metrics ───────────────────────────────────────────────────────────

export const INITIAL_GLOBAL_METRICS: GlobalMetrics = {
  resilienceScore: 82,
  activeExperiments: 2,
  totalTargets: 10,
  healthyTargets: 7,
  warningTargets: 2,
  criticalTargets: 1,
  mttr: 4.2,
  uptime: 99.87,
};

// ─── Blast Radius Nodes ───────────────────────────────────────────────────────

export const BLAST_RADIUS_NODES: BlastRadiusNode[] = [
  { id: 'n-us-east', name: 'us-east-1', type: 'region', health: 'healthy', affected: true, x: 60, y: 45, connections: ['n-prod-us', 'n-gateway'] },
  { id: 'n-eu-west', name: 'eu-west-1', type: 'region', health: 'warning', affected: false, x: 35, y: 25, connections: ['n-prod-eu'] },
  { id: 'n-prod-us', name: 'prod-us-cluster', type: 'cluster', health: 'healthy', affected: true, x: 65, y: 60, connections: ['n-payment', 'n-auth', 'n-catalog', 'n-gateway'] },
  { id: 'n-prod-eu', name: 'prod-eu-cluster', type: 'cluster', health: 'warning', affected: false, x: 30, y: 40, connections: ['n-notification'] },
  { id: 'n-payment', name: 'payment-service', type: 'service', health: 'warning', affected: true, x: 75, y: 72, connections: [] },
  { id: 'n-auth', name: 'auth-service', type: 'service', health: 'healthy', affected: false, x: 55, y: 75, connections: [] },
  { id: 'n-catalog', name: 'catalog-service', type: 'service', health: 'warning', affected: false, x: 80, y: 55, connections: [] },
  { id: 'n-gateway', name: 'api-gateway', type: 'service', health: 'healthy', affected: true, x: 50, y: 52, connections: ['n-payment', 'n-auth', 'n-catalog'] },
  { id: 'n-notification', name: 'notification-svc', type: 'service', health: 'critical', affected: false, x: 22, y: 55, connections: [] },
];
