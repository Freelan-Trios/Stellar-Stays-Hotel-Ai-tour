import { NavLink, useLocation } from 'react-router-dom';
import { useTheme } from '../lib/theme';
import { Logo } from './Logo';
import { onHelp } from '../tour/help';

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/rooms', label: 'Rooms' },
  { to: '/bookings', label: 'Bookings' },
  { to: '/settings/tour-studio', label: 'Settings' },
];

export function Navbar() {
  const { theme, toggle } = useTheme();
  const { pathname } = useLocation();
  return (
    <nav className="glass sticky top-3.5 z-[50] mx-auto mt-3.5 flex h-[62px] w-[min(1240px,calc(100%-28px))] items-center gap-5 rounded-[20px] pl-[18px] pr-3.5">
      <NavLink to="/" aria-label="Stellar Stays home"><Logo /></NavLink>
      <div className="ml-2 hidden gap-1 md:flex">
        {LINKS.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              `rounded-xl border px-3.5 py-2 text-sm font-medium transition-colors ${
                isActive || (l.to.startsWith('/settings') && pathname.startsWith('/settings'))
                  ? 'border-[var(--glass-b)] bg-[var(--glass)] text-[var(--text)]'
                  : 'border-transparent text-[var(--muted)] hover:text-[var(--text)]'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
      </div>
      <div className="flex-1" />
      <button
        type="button"
        onClick={toggle}
        aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
        className="glass grid h-10 w-10 place-items-center rounded-xl text-base"
      >
        {theme === 'dark' ? '☾' : '☀'}
      </button>
      <button
        type="button"
        data-tour-help
        onClick={() => onHelp(pathname)}
        className="grad-btn flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold"
      >
        <span aria-hidden>✦</span> Help
      </button>
    </nav>
  );
}
