import { BarChart3, Gavel, LayoutDashboard, Tags, Users } from 'lucide-react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import BrandLogo from '../components/BrandLogo';
import SkipLink from '../components/SkipLink';
import { useAuth } from '../context/AuthContext';
import { cx } from '../utils/styles';

const links = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/auctions', label: 'Auctions', icon: Gavel },
  { to: '/admin/categories', label: 'Categories', icon: Tags },
  { to: '/admin/statistics', label: 'Statistics', icon: BarChart3 },
];

function Item({ to, label, icon: Icon, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cx(
          'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium',
          isActive ? 'bg-white text-slate-900' : 'text-slate-300 hover:bg-white/10 hover:text-white',
        )
      }
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      {label}
    </NavLink>
  );
}

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-100 lg:grid lg:grid-cols-[240px_1fr]">
      <SkipLink />
      <aside className="bg-slate-900 text-slate-100 lg:min-h-screen">
        <div className="flex items-center justify-between px-4 py-4">
          <BrandLogo tone="light" to="/admin" />
        </div>
        <nav aria-label="Admin" className="flex gap-2 overflow-x-auto px-3 pb-4 lg:flex-col lg:overflow-visible">
          {links.map((link) => (
            <Item key={link.to} {...link} />
          ))}
        </nav>
      </aside>
      <div className="min-w-0">
        <header className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 sm:px-6">
          <p className="text-sm text-slate-600">
            Signed in as <span className="font-semibold text-slate-900">{user?.name}</span>
          </p>
          <button
            type="button"
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-slate-700 hover:bg-slate-100"
            onClick={() => {
              logout();
              navigate('/');
            }}
          >
            Log out
          </button>
        </header>
        <main id="main" className="px-4 py-8 sm:px-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
