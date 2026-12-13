import {
  Bell,
  Gavel,
  LayoutDashboard,
  Package,
  Plus,
  Trophy,
  UserRound,
  XCircle,
} from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
import Navbar from '../components/Navbar';
import SkipLink from '../components/SkipLink';
import { useData } from '../context/DataContext';
import { useAuth } from '../context/AuthContext';
import { cx } from '../utils/styles';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/profile', label: 'Profile', icon: UserRound },
  { to: '/my-auctions', label: 'My auctions', icon: Package },
  { to: '/my-bids', label: 'My bids', icon: Gavel },
  { to: '/won', label: 'Won', icon: Trophy },
  { to: '/lost', label: 'Lost', icon: XCircle },
  { to: '/sell', label: 'Create listing', icon: Plus },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

function Item({ to, label, icon: Icon, end, badge }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cx(
          'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium',
          isActive ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100',
        )
      }
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      <span>{label}</span>
      {badge > 0 && (
        <span className="ml-auto rounded-full bg-amber-600 px-1.5 text-[10px] font-bold text-white">{badge}</span>
      )}
    </NavLink>
  );
}

export default function UserLayout() {
  const { user } = useAuth();
  const { notifications } = useData();
  const unread = notifications.filter((item) => item.userId === user?.id && !item.read).length;

  return (
    <div className="min-h-screen bg-slate-50">
      <SkipLink />
      <Navbar />
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row">
        <aside className="lg:w-56 lg:shrink-0">
          <p className="mb-2 hidden text-xs font-semibold uppercase tracking-[0.16em] text-slate-500 lg:block">
            Your account
          </p>
          <nav aria-label="Account" className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
            {links.map((link) => (
              <Item key={link.to} {...link} badge={link.to === '/notifications' ? unread : 0} />
            ))}
          </nav>
        </aside>
        <main id="main" className="min-w-0 flex-1">
          <Outlet />
        </main>
      </div>
      <Footer />
    </div>
  );
}
