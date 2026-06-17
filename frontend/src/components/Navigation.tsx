import { Link, useLocation } from 'react-router-dom';
import { Settings, Image as ImageIcon, Layers, ArrowRightLeft } from 'lucide-react';

export function Navigation() {
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Analysis', icon: ImageIcon },
    { path: '/compare', label: 'Compare', icon: ArrowRightLeft },
    { path: '/models', label: 'Models', icon: Layers },
    { path: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <nav style={{
      display: 'flex',
      gap: '20px',
      padding: '20px',
      borderBottom: '1px solid var(--border)',
      justifyContent: 'center',
      background: 'var(--bg)',
    }}>
      {navItems.map(({ path, label, icon: Icon }) => (
        <Link
          key={path}
          to={path}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            textDecoration: 'none',
            color: location.pathname === path ? 'var(--accent)' : 'var(--text)',
            fontWeight: location.pathname === path ? 'bold' : 'normal',
            padding: '8px 16px',
            borderRadius: '8px',
            background: location.pathname === path ? 'var(--accent-bg)' : 'transparent',
          }}
        >
          <Icon size={20} />
          {label}
        </Link>
      ))}
    </nav>
  );
}
