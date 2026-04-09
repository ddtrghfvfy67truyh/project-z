import type { ExperimentTemplate } from '../types';

export const EXPERIMENT_TEMPLATES: ExperimentTemplate[] = [
  // ─── Network ─────────────────────────────────────────────────────────────
  {
    id: 'net-latency-inject',
    name: 'Network Latency Injection',
    description:
      'Introduces artificial delay into network packets between services, simulating degraded connectivity, cross-region latency, or congested links.',
    category: 'network',
    icon: 'Clock',
    defaultDuration: 300,
    severity: 'medium',
    parameters: [
      {
        key: 'latencyMs',
        label: 'Latency (ms)',
        type: 'number',
        defaultValue: 200,
        unit: 'ms',
        min: 10,
        max: 5000,
      },
      {
        key: 'jitterMs',
        label: 'Jitter (ms)',
        type: 'number',
        defaultValue: 50,
        unit: 'ms',
        min: 0,
        max: 1000,
      },
      {
        key: 'direction',
        label: 'Direction',
        type: 'select',
        defaultValue: 'ingress',
        options: ['ingress', 'egress', 'both'],
      },
    ],
    tags: ['network', 'latency', 'performance'],
  },
  {
    id: 'net-packet-loss',
    name: 'Packet Loss',
    description:
      'Randomly drops network packets to simulate unreliable network conditions, testing service resilience to partial connectivity failures.',
    category: 'network',
    icon: 'Wifi',
    defaultDuration: 300,
    severity: 'high',
    parameters: [
      {
        key: 'lossPercent',
        label: 'Loss Rate (%)',
        type: 'number',
        defaultValue: 10,
        unit: '%',
        min: 1,
        max: 100,
      },
      {
        key: 'correlationPercent',
        label: 'Correlation (%)',
        type: 'number',
        defaultValue: 25,
        unit: '%',
        min: 0,
        max: 100,
      },
    ],
    tags: ['network', 'packet-loss', 'reliability'],
  },
  {
    id: 'net-bandwidth-throttle',
    name: 'Bandwidth Throttle',
    description:
      'Limits available network bandwidth to simulate constrained network environments or CDN failures.',
    category: 'network',
    icon: 'Activity',
    defaultDuration: 600,
    severity: 'medium',
    parameters: [
      {
        key: 'bandwidthKbps',
        label: 'Bandwidth (Kbps)',
        type: 'number',
        defaultValue: 1000,
        unit: 'Kbps',
        min: 100,
        max: 100000,
      },
      {
        key: 'burstKbps',
        label: 'Burst (Kbps)',
        type: 'number',
        defaultValue: 2000,
        unit: 'Kbps',
        min: 100,
        max: 200000,
      },
    ],
    tags: ['network', 'bandwidth', 'throttle'],
  },
  {
    id: 'net-dns-failure',
    name: 'DNS Resolution Failure',
    description:
      'Blocks DNS resolution for specified domains or all external hosts to test service behaviour during DNS outages.',
    category: 'network',
    icon: 'Globe',
    defaultDuration: 120,
    severity: 'critical',
    parameters: [
      {
        key: 'targetDomains',
        label: 'Target Domains (comma-separated)',
        type: 'string',
        defaultValue: '*',
      },
      {
        key: 'returnNXDOMAIN',
        label: 'Return NXDOMAIN',
        type: 'boolean',
        defaultValue: true,
      },
    ],
    tags: ['network', 'dns', 'outage'],
  },

  // ─── Resource ────────────────────────────────────────────────────────────
  {
    id: 'res-cpu-starvation',
    name: 'CPU Starvation',
    description:
      'Consumes CPU cycles to stress-test application behaviour under high load conditions and validate autoscaling policies.',
    category: 'resource',
    icon: 'Cpu',
    defaultDuration: 300,
    severity: 'high',
    parameters: [
      {
        key: 'loadPercent',
        label: 'CPU Load (%)',
        type: 'number',
        defaultValue: 80,
        unit: '%',
        min: 10,
        max: 100,
      },
      {
        key: 'workerCount',
        label: 'Worker Threads',
        type: 'number',
        defaultValue: 4,
        min: 1,
        max: 64,
      },
    ],
    tags: ['resource', 'cpu', 'performance'],
  },
  {
    id: 'res-memory-leak',
    name: 'Memory Leak Simulation',
    description:
      'Gradually allocates memory over time to simulate memory leaks, validating OOM kill behaviour and restart policies.',
    category: 'resource',
    icon: 'MemoryStick',
    defaultDuration: 600,
    severity: 'high',
    parameters: [
      {
        key: 'allocationMb',
        label: 'Allocation Rate (MB/s)',
        type: 'number',
        defaultValue: 10,
        unit: 'MB/s',
        min: 1,
        max: 500,
      },
      {
        key: 'maxMb',
        label: 'Max Memory (MB)',
        type: 'number',
        defaultValue: 512,
        unit: 'MB',
        min: 64,
        max: 65536,
      },
    ],
    tags: ['resource', 'memory', 'oom'],
  },
  {
    id: 'res-disk-io-stress',
    name: 'Disk I/O Stress',
    description:
      'Saturates disk I/O operations to test application performance under storage bottlenecks.',
    category: 'resource',
    icon: 'HardDrive',
    defaultDuration: 300,
    severity: 'medium',
    parameters: [
      {
        key: 'readMbps',
        label: 'Read Rate (MB/s)',
        type: 'number',
        defaultValue: 100,
        unit: 'MB/s',
        min: 1,
        max: 10000,
      },
      {
        key: 'writeMbps',
        label: 'Write Rate (MB/s)',
        type: 'number',
        defaultValue: 100,
        unit: 'MB/s',
        min: 1,
        max: 10000,
      },
    ],
    tags: ['resource', 'disk', 'io'],
  },

  // ─── Infrastructure ───────────────────────────────────────────────────────
  {
    id: 'infra-regional-failure',
    name: 'Regional Service Failure',
    description:
      'Simulates a complete regional outage by blocking all traffic to and from the specified AWS region, testing cross-region failover.',
    category: 'infrastructure',
    icon: 'Map',
    defaultDuration: 300,
    severity: 'critical',
    parameters: [
      {
        key: 'region',
        label: 'AWS Region',
        type: 'select',
        defaultValue: 'us-east-1',
        options: [
          'us-east-1',
          'us-west-2',
          'eu-west-1',
          'ap-southeast-1',
          'ap-northeast-1',
        ],
      },
      {
        key: 'failureMode',
        label: 'Failure Mode',
        type: 'select',
        defaultValue: 'full',
        options: ['full', 'partial', 'intermittent'],
      },
    ],
    tags: ['infrastructure', 'region', 'failover'],
  },
  {
    id: 'infra-instance-terminate',
    name: 'Instance Termination',
    description:
      'Terminates random EC2 instances or Kubernetes pods to validate high-availability and self-healing mechanisms.',
    category: 'infrastructure',
    icon: 'Zap',
    defaultDuration: 60,
    severity: 'critical',
    parameters: [
      {
        key: 'terminationPercent',
        label: 'Termination % of Targets',
        type: 'number',
        defaultValue: 25,
        unit: '%',
        min: 1,
        max: 100,
      },
      {
        key: 'graceful',
        label: 'Graceful Shutdown',
        type: 'boolean',
        defaultValue: false,
      },
    ],
    tags: ['infrastructure', 'pod-kill', 'resilience'],
  },
  {
    id: 'infra-az-blackout',
    name: 'Availability Zone Blackout',
    description:
      'Simulates loss of an entire Availability Zone, testing multi-AZ deployment strategies and load balancer failover.',
    category: 'infrastructure',
    icon: 'AlertTriangle',
    defaultDuration: 180,
    severity: 'critical',
    parameters: [
      {
        key: 'az',
        label: 'Availability Zone',
        type: 'select',
        defaultValue: 'us-east-1a',
        options: [
          'us-east-1a',
          'us-east-1b',
          'us-east-1c',
          'us-west-2a',
          'us-west-2b',
        ],
      },
    ],
    tags: ['infrastructure', 'az', 'high-availability'],
  },
];

export const TEMPLATE_BY_ID = new Map(
  EXPERIMENT_TEMPLATES.map((t) => [t.id, t])
);
