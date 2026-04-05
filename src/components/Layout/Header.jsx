import { Sun, Moon, Menu, Shield, Eye } from 'lucide-react';
import useStore from '../../store/useStore';
import Badge from '../ui/Badge';

export default function Header() {
  const { theme, toggleTheme, role, setRole, toggleSidebar, resetAll, addToast } = useStore();

  const handleReset = () => {
    if (window.confirm('Reset all data to defaults? This cannot be undone.')) {
      resetAll();
      addToast({ type: 'info', message: 'All data has been reset to defaults.' });
    }
  };

  return (
    <header className="header">
      <div className="header-left">
        <button className="header-menu-btn" onClick={toggleSidebar} aria-label="Toggle menu">
          <Menu size={22} />
        </button>
      </div>

      <div className="header-right">
        <button className="header-btn header-reset-btn" onClick={handleReset} title="Reset all data">
          Reset
        </button>

        <div className="role-selector">
          <select
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              addToast({ type: 'info', message: `Switched to ${e.target.value === 'admin' ? 'Admin' : 'Viewer'} role` });
            }}
            className="role-select"
            aria-label="Select role"
            id="role-selector"
          >
            <option value="admin">Admin</option>
            <option value="viewer">Viewer</option>
          </select>
          <Badge
            color={role === 'admin' ? 'var(--primary-500)' : 'var(--warning-500)'}
            icon={role === 'admin' ? <Shield size={12} /> : <Eye size={12} />}
          >
            {role === 'admin' ? 'Admin' : 'Viewer'}
          </Badge>
        </div>

        <button
          className="header-btn theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          id="theme-toggle"
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>
    </header>
  );
}
