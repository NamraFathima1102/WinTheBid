import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api, extractApiError, TOKEN_STORAGE_KEY } from '../services/api';

const AuthContext = createContext(null);

function normalizeUser(raw) {
  if (!raw) return null;
  return {
    ...raw,
    id: String(raw.id),
    name: raw.fullName || raw.name || 'Member',
    fullName: raw.fullName || raw.name || 'Member',
    role: raw.role || 'USER',
    status: raw.active === false ? 'SUSPENDED' : 'ACTIVE',
    bidPoints: Number(raw.bidPoints ?? 0),
    memberSince: raw.createdAt ? String(raw.createdAt).slice(0, 10) : new Date().toISOString().slice(0, 10),
    location: raw.location || 'Verified Member',
  };
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState({ user: null, role: 'GUEST', bidPoints: 0 });
  const [loading, setLoading] = useState(true);

  const applyUser = (rawUser) => {
    const user = normalizeUser(rawUser);
    if (!user) {
      setSession({ user: null, role: 'GUEST', bidPoints: 0 });
      return null;
    }
    setSession({ user, role: user.role, bidPoints: user.bidPoints });
    return user;
  };

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    if (!token) {
      setLoading(false);
      return;
    }
    api
      .get('/users/me')
      .then((res) => applyUser(res.data))
      .catch(() => {
        localStorage.removeItem(TOKEN_STORAGE_KEY);
        applyUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const value = useMemo(() => {
    const login = async (email, password) => {
      try {
        const res = await api.post('/auth/login', { email: email.trim(), password });
        localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
        const user = applyUser(res.data.user);
        return { ok: true, user };
      } catch (err) {
        return { ok: false, message: extractApiError(err, 'Invalid email or password.') };
      }
    };

    const register = async ({ name, email, password, phone }) => {
      try {
        const res = await api.post('/auth/register', {
          fullName: name.trim(),
          email: email.trim(),
          password,
          phone: phone?.trim() || null,
        });
        localStorage.setItem(TOKEN_STORAGE_KEY, res.data.token);
        const user = applyUser(res.data.user);
        return { ok: true, user };
      } catch (err) {
        return { ok: false, message: extractApiError(err, 'Registration failed.') };
      }
    };

    const loginAsUser = () => login('user@winthebid.com', 'User@123');
    const loginAsAdmin = () => login('admin@winthebid.com', 'Admin@123');

    const logout = () => {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      setSession({ user: null, role: 'GUEST', bidPoints: 0 });
    };

    const refreshUser = async () => {
      try {
        const res = await api.get('/users/me');
        return applyUser(res.data);
      } catch {
        return null;
      }
    };

    const updateProfile = async (partial) => {
      try {
        const current = session.user || {};
        const res = await api.put('/users/me', {
          fullName: (partial.fullName || partial.name || current.fullName || '').trim(),
          phone: partial.phone ?? current.phone ?? null,
          bio: partial.bio ?? current.bio ?? null,
          avatarUrl: partial.avatarUrl ?? current.avatarUrl ?? null,
        });
        const user = applyUser(res.data);
        return { ok: true, user };
      } catch (err) {
        return { ok: false, message: extractApiError(err, 'Could not update profile.') };
      }
    };

    const adjustBidPoints = (delta) => {
      setSession((current) => {
        if (!current.user) return current;
        const bidPoints = Math.max(0, Number(current.bidPoints) + Number(delta));
        return {
          ...current,
          bidPoints,
          user: { ...current.user, bidPoints },
        };
      });
    };

    return {
      user: session.user,
      role: session.role,
      bidPoints: session.bidPoints,
      loading,
      login,
      register,
      loginAsUser,
      loginAsAdmin,
      logout,
      refreshUser,
      updateProfile,
      adjustBidPoints,
    };
  }, [session, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}

export function DemoRoleSwitcher() {
  const { role, loginAsUser, loginAsAdmin, logout } = useAuth();

  const choose = async (next) => {
    if (next === 'GUEST') {
      logout();
      return;
    }
    if (next === 'ADMIN') {
      await loginAsAdmin();
      return;
    }
    await loginAsUser();
  };

  return (
    <div className="fixed bottom-4 right-4 z-40 max-w-[calc(100vw-2rem)]">
      <div
        role="radiogroup"
        aria-label="Quick account switcher"
        className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/95 p-1 shadow-lg backdrop-blur"
      >
        <span className="px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-500">
          Quick Login
        </span>
        {[
          ['GUEST', 'Guest'],
          ['USER', 'User'],
          ['ADMIN', 'Admin'],
        ].map(([value, label]) => {
          const selected = role === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => choose(value)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                selected ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}