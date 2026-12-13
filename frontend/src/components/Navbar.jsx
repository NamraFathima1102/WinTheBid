import { useEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut, Menu, Search, X } from 'lucide-react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { formatPoints, formatRelative } from '../utils/format';
import { cx } from '../utils/styles';
import BrandLogo from './BrandLogo';

const links = [
  { to: '/auctions', label: 'Auctions' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const { user, role, bidPoints, logout } = useAuth();
  const { notifications } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const bellRef = useRef(null);
  const profileRef = useRef(null);

  const mine = notifications.filter((item) => item.userId === user?.id);
  const unread = mine.filter((item) => !item.read).length;

  useEffect(() => {
    setMenuOpen(false);
    setBellOpen(false);
    setProfileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onPointer = (event) => {
      if (bellRef.current && !bellRef.current.contains(event.target)) setBellOpen(false);
      if (profileRef.current && !profileRef.current.contains(event.target)) setProfileOpen(false);
    };
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setBellOpen(false);
        setProfileOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const search = (event) => {
    event.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    navigate(`/auctions${params.toString() ? `?${params}` : ''}`);
  };

  const linkClass = ({ isActive }) =>
    cx('rounded-full px-3 py-2 text-sm font-medium', isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-600 hover:text-slate-900');

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <BrandLogo />
        <form onSubmit={search} className="hidden min-w-0 flex-1 md:block" role="search">
          <label className="relative block">
            <span className="sr-only">Search auctions</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search auctions"
              className="w-full rounded-full border border-slate-200 bg-slate-50 py-2 pl-9 pr-3 text-sm outline-none focus:border-emerald-600 focus:bg-white"
            />
          </label>
        </form>
        <nav className="hidden items-center lg:flex" aria-label="Primary">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClass}>{link.label}</NavLink>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          {role !== 'GUEST' && (
            <div className="relative" ref={bellRef}>
              <button
                type="button"
                className="relative rounded-full p-2 text-slate-700 hover:bg-slate-100"
                aria-expanded={bellOpen}
                aria-haspopup="true"
                aria-label={unread ? `Notifications, ${unread} unread` : 'Notifications'}
                onClick={() => { setBellOpen((open) => !open); setProfileOpen(false); }}
              >
                <Bell className="h-5 w-5" aria-hidden="true" />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-600 px-1 text-[10px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
              {bellOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  <p className="px-2 py-1 text-xs font-semibold uppercase tracking-wide text-slate-500">Notifications</p>
                  {mine.length === 0 && <p className="px-2 py-3 text-sm text-slate-500">Nothing new.</p>}
                  <ul>
                    {mine.slice(0, 4).map((item) => (
                      <li key={item.id} className="rounded-xl px-2 py-2 hover:bg-slate-50">
                        <p className="text-sm font-medium text-slate-900">{item.title}</p>
                        <p className="text-xs text-slate-500">{formatRelative(item.time)}</p>
                      </li>
                    ))}
                  </ul>
                  {role === 'USER' && (
                    <Link to="/notifications" className="mt-1 block rounded-xl px-2 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-50">
                      View all
                    </Link>
                  )}
                </div>
              )}
            </div>
          )}
          {role === 'GUEST' ? (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="rounded-full px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100">Log in</Link>
              <Link to="/register" className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white hover:bg-slate-800">Sign up</Link>
            </div>
          ) : (
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                className="inline-flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                onClick={() => { setProfileOpen((open) => !open); setBellOpen(false); }}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs text-white">
                  {user.name.slice(0, 1)}
                </span>
                <span className="hidden sm:inline">{user.name.split(' ')[0]}</span>
                <ChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
              </button>
              {profileOpen && (
                <div role="menu" className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl">
                  {role === 'USER' && (
                    <p className="px-2 py-1 text-xs font-semibold text-amber-700">{formatPoints(bidPoints)} Bid Points</p>
                  )}
                  {role === 'USER' && (
                    <>
                      <MenuLink to="/dashboard">Dashboard</MenuLink>
                      <MenuLink to="/profile">Profile</MenuLink>
                      <MenuLink to="/my-bids">My bids</MenuLink>
                    </>
                  )}
                  {role === 'ADMIN' && <MenuLink to="/admin">Admin console</MenuLink>}
                  <button
                    type="button"
                    role="menuitem"
                    className="flex w-full items-center gap-2 rounded-xl px-2 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                    onClick={() => { logout(); navigate('/'); }}
                  >
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Log out
                  </button>
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            className="rounded-full p-2 text-slate-700 hover:bg-slate-100 lg:hidden"
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {menuOpen && (
        <div className="border-t border-slate-100 px-4 py-3 lg:hidden">
          <form onSubmit={search} className="mb-3 md:hidden" role="search">
            <label className="sr-only" htmlFor="mobile-search">Search auctions</label>
            <input
              id="mobile-search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search auctions"
              className="w-full rounded-full border border-slate-200 px-3 py-2 text-sm"
            />
          </form>
          <nav className="flex flex-col" aria-label="Mobile">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className="rounded-xl px-2 py-2 text-sm font-medium text-slate-700">
                {link.label}
              </NavLink>
            ))}
            {role === 'GUEST' && (
              <div className="mt-2 flex gap-2">
                <Link to="/login" className="rounded-full border border-slate-200 px-3 py-2 text-sm font-semibold">Log in</Link>
                <Link to="/register" className="rounded-full bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Sign up</Link>
              </div>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}

function MenuLink({ to, children }) {
  return (
    <Link role="menuitem" to={to} className="block rounded-xl px-2 py-2 text-sm text-slate-700 hover:bg-slate-50">
      {children}
    </Link>
  );
}
