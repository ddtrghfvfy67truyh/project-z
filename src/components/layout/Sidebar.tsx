import { NavLink, useLocation } from 'react-router-dom';
import {
  Activity, BookOpen, FlaskConical, Target, BarChart3,
  Zap, Shield, AlertTriangle, Server,
} from 'lucide-react';
import { useChaosStore, selectActiveRuns, useShallow } from '../../store/useChaosStore';

const NAV_ITEMS = [
  { to: '/', icon: Activity, label: 'Dashboard' },
  { to: '/library', icon: BookOpen, label: 'Experiment Library' },
  { to: '/designer', icon: FlaskConical, label: 'Experiment Designer' },
  { to: '/targets', icon: Target, label: 'Target Selection' },
  { to: '/analytics', icon: BarChart3, label: 'Analytics' },
];

export default function Sidebar() {
  const { globalMetrics } = useChaosStore();
  const activeRuns = useChaosStore(useShallow(selectActiveRuns));
  const location = useLocation();

  const health =
    globalMetrics.resilienceScore >= 85 ? 'healthy'
    : globalMetrics.resilienceScore >= 65 ? 'warning'
    : 'critical';

  return (
    <aside className="sidebar">
      {/* Logo */}
      <div className="sidebar-logo">
        <div className="sidebar-logo-icon">
          <Zap size={20} strokeWidth={2.5} />
        </div>
        <div>
          <div className="sidebar-logo-text">ChaosOps</div>
          <div className="sidebar-logo-sub">Resilience Platform</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Navigation</div>
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => {
          const active =
            to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);
          const isBadge = to === '/designer' && activeRuns.length > 0;
          return (
            <NavLink
              key={to}
              to={to}
              className={`nav-item ${active ? 'active' : ''}`}
              end={to === '/'}
            >
              <Icon size={16} strokeWidth={1.8} />
              {label}
              {isBadge && (
                <span className="nav-item-badge">{activeRuns.length}</span>
              )}
            </NavLink>
          );
        })}

        <div className="sidebar-section-label" style={{ marginTop: 8 }}>Infrastructure</div>
        <div className="nav-item" style={{ cursor: 'default' }}>
          <Server size={16} strokeWidth={1.8} />
          <span>Targets: {globalMetrics.totalTargets}</span>
          <span className="ml-auto" style={{ display: 'flex', gap: 4 }}>
            <span className="color-green font-bold text-xs">{globalMetrics.healthyTargets}</span>
            <span className="color-muted text-xs">/</span>
            <span className="color-amber font-bold text-xs">{globalMetrics.warningTargets}</span>
            <span className="color-muted text-xs">/</span>
            <span className="color-red font-bold text-xs">{globalMetrics.criticalTargets}</span>
          </span>
        </div>
        <div className="nav-item" style={{ cursor: 'default' }}>
          <Shield size={16} strokeWidth={1.8} />
          <span>Resilience</span>
          <span
            className={`ml-auto font-bold text-sm ${
              health === 'healthy' ? 'color-green' : health === 'warning' ? 'color-amber' : 'color-red'
            }`}
          >
            {globalMetrics.resilienceScore}%
          </span>
        </div>
        <div className="nav-item" style={{ cursor: 'default' }}>
          <AlertTriangle size={16} strokeWidth={1.8} />
          <span>Active Runs</span>
          <span className={`ml-auto font-bold text-sm ${activeRuns.length > 0 ? 'color-amber' : 'color-muted'}`}>
            {activeRuns.length}
          </span>
        </div>
      </nav>

      {/* Footer status */}
      <div className="sidebar-footer">
        <div className="system-status">
          <div className={`status-dot ${health}`} />
          <span>
            System{' '}
            {health === 'healthy' ? 'Operational' : health === 'warning' ? 'Degraded' : 'Critical'}
          </span>
          <span className="ml-auto font-mono text-xs">{globalMetrics.uptime}%</span>
        </div>
      </div>
    </aside>
  );
}
