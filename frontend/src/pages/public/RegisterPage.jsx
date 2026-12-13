import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { accentBtn, errorText, fieldClass, ghostBtn, labelClass, primaryBtn } from '../../utils/styles';

export default function RegisterPage() {
  usePageTitle('Create account');
  const { register, loginAsUser, loginAsAdmin } = useAuth();
  const { loadAuthenticatedData } = useData();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setServerError('');
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.password.length < 8) next.password = 'Use at least 8 characters.';
    if (form.confirm !== form.password) next.confirm = 'Passwords do not match.';
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    const result = await register({ name: form.name, email: form.email, password: form.password });
    setSubmitting(false);
    if (!result.ok) {
      setServerError(result.message);
      return;
    }
    await loadAuthenticatedData();
    navigate('/dashboard', { replace: true });
  };

  return (
    <div className="mx-auto max-w-md">
      <PageHeader
        eyebrow="Account"
        title="Create an account"
        description="New accounts start with 500 Bid Points in MySQL."
      />
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5" noValidate>
        {serverError && <StatusAlert tone="error">{serverError}</StatusAlert>}
        <label className="block">
          <span className={labelClass}>Name</span>
          <input className={fieldClass} value={form.name} onChange={set('name')} autoComplete="name" />
          {errors.name && <span className={errorText}>{errors.name}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input className={fieldClass} type="email" value={form.email} onChange={set('email')} autoComplete="email" />
          {errors.email && <span className={errorText}>{errors.email}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Password</span>
          <input className={fieldClass} type="password" value={form.password} onChange={set('password')} autoComplete="new-password" />
          {errors.password && <span className={errorText}>{errors.password}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Confirm password</span>
          <input className={fieldClass} type="password" value={form.confirm} onChange={set('confirm')} autoComplete="new-password" />
          {errors.confirm && <span className={errorText}>{errors.confirm}</span>}
        </label>
        <button type="submit" disabled={submitting} className={`${primaryBtn} w-full`}>
          {submitting ? 'Creating account...' : 'Create account'}
        </button>
        <div className="grid gap-2 sm:grid-cols-2">
          <button type="button" className={accentBtn} onClick={async () => { const r = await loginAsUser(); if (r.ok) { await loadAuthenticatedData(); navigate('/dashboard'); } }}>Demo User</button>
          <button type="button" className={ghostBtn} onClick={async () => { const r = await loginAsAdmin(); if (r.ok) { await loadAuthenticatedData(); navigate('/admin'); } }}>Demo Admin</button>
        </div>
        <p className="text-sm text-slate-600">
          Already registered? <Link to="/login" className="font-semibold text-emerald-700">Log in</Link>
        </p>
      </form>
    </div>
  );
}