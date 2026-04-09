import { useEffect, useState, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Power, Bell, RefreshCw } from 'lucide-react';
import { useChaosStore } from '../../store/useChaosStore';

const ROUTE_LABELS: Record<string, [string, string]> = {
  '/':          ['ChaosOps', 'Dashboard'],
  '/library':   ['ChaosOps', 'Experiment Library'],
  '/designer':  ['ChaosOps', 'Experiment Designer'],
  '/targets':   ['ChaosOps', 'Target Selection'],
  '/analytics': ['ChaosOps', 'Analytics & Reporting'],
};

export default function TopBar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { killSwitchActive, triggerKillSwitch, notification, clearNotification } = useChaosStore();
  const [clock, setClock] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Live clock
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        now.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' }) +
        ' UTC'
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  // Auto-dismiss notifications
  useEffect(() => {
    if (!notification) return;
    const timer = setTimeout(clearNotification, 5000);
    return () => clearTimeout(timer);
  }, [notification, clearNotification]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1200);
  }, []);

  const [parent, current] = ROUTE_LABELS[location.pathname] ?? ['ChaosOps', 'Unknown'];

  return (
    <header className="topbar">
      {/* Breadcrumb */}
      <div className="topbar-breadcrumb">
        <span
          className="color-muted"
          style={{ cursor: 'pointer' }}
          onClick={() => navigate('/')}
        >
          {parent}
        </span>
        <span className="color-muted">/</span>
        <span>{current}</span>
      </div>

      {/* Right actions */}
      <div className="topbar-actions">
        <div className="topbar-clock">{clock}</div>

        <button
          className="btn btn-ghost btn-icon"
          onClick={handleRefresh}
          title="Refresh data"
        >
          <RefreshCw
            size={15}
            className={isRefreshing ? 'animate-spin' : ''}
          />
        </button>

        <button className="btn btn-ghost btn-icon" title="Notifications">
          <Bell size={15} />
        </button>

        {/* Kill Switch (always visible in topbar) */}
        <button
          className={`kill-switch-btn ${killSwitchActive ? 'active' : ''}`}
          onClick={triggerKillSwitch}
          title="Emergency Kill Switch — terminates all active experiments immediately"
        >
          <Power size={14} strokeWidth={2.5} />
          {killSwitchActive ? 'KILLED' : 'KILL SWITCH'}
        </button>
      </div>

      {/* Toast */}
      {notification && (
        <div className="toast-container">
          <div
            className={`toast toast-${notification.type}`}
            onClick={clearNotification}
            role="alert"
          >
            {notification.message}
          </div>
        </div>
      )}
    </header>
  );
}
