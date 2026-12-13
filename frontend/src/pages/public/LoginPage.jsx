import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { accentBtn, errorText, fieldClass, ghostBtn, labelClass, primaryBtn } from '../../utils/styles';

function destination(role, from) {
  if (from && from !== '/login' && from !== '/register') return from;
  return role === 'ADMIN' ? '/admin' : '/dashboard';
}

export default function LoginPage() {
  usePageTitle('Log in');
  const { login, loginAsUser, loginAsAdmin } = useAuth();
  const { loadAuthenticatedData } = useData();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const enterDemo = async (role) => {
    setServerError('');
    setSubmitting(true);
    const result = role === 'ADMIN' ? await loginAsAdmin() : await loginAsUser();
    setSubmitting(false);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    await loadAuthenticatedData();
    navigate(destination(result.user.role, from), { replace: true });
  };

  const submit = async (event) => {
    event.preventDefault();
    setServerError('');
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Enter a valid email address.';
    if (!password) next.password = 'Enter your password.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    const result = await login(email, password);
    setSubmitting(false);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    await loadAuthenticatedData();
    navigate(destination(result.user.role, from), { replace: true });
  };

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        eyebrow="Account"
        title="Log in"
        description="Sign in with your WinTheBid account or use a seeded demo account below."
      />
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5" noValidate>
        {serverError && <StatusAlert tone="error">{serverError}</StatusAlert>}
        <label className="block">
          <span className={labelClass}>Email</span>
          <input className={fieldClass} type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} />
          {errors.email && <span className={errorText}>{errors.email}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Password</span>
          <input className={fieldClass} type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} />
          {errors.password && <span className={errorText}>{errors.password}</span>}
        </label>
        <button type="submit" disabled={submitting} className={`${primaryBtn} w-full`}>
          {submitting ? 'Signing in...' : 'Log in'}
        </button>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" disabled={submitting} className={accentBtn} onClick={() => enterDemo('USER')}>Demo User</button>
          <button type="button" disabled={submitting} className={ghostBtn} onClick={() => enterDemo('ADMIN')}>Demo Admin</button>
        </div>
        <p className="text-sm text-slate-600">
          New here? <Link to="/register" className="font-semibold text-emerald-700">Create an account</Link>
        </p>
      </form>
    </div>
  );
}