import { useState } from 'react';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { formatDateTime, formatPoints, formatSignedPoints, withRunningBalance } from '../../utils/format';
import { errorText, fieldClass, labelClass, primaryBtn } from '../../utils/styles';

export default function MyProfilePage() {
  usePageTitle('Profile');
  const { user, bidPoints, updateProfile } = useAuth();
  const { ledgers, syncPublicIdentity } = useData();
  const [profile, setProfile] = useState({
    name: user.name,
    phone: user.phone || '',
    location: user.location || '',
    bio: user.bio || '',
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [saved, setSaved] = useState(false);
  const [password, setPassword] = useState({ current: '', next: '', confirm: '' });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [passwordSaved, setPasswordSaved] = useState(false);
  const ledger = withRunningBalance(ledgers[user.id] || []);

  const saveProfile = (event) => {
    event.preventDefault();
    const next = {};
    if (profile.name.trim().length < 2) next.name = 'Enter your name.';
    setProfileErrors(next);
    if (Object.keys(next).length) return;
    const patch = {
      name: profile.name.trim(),
      phone: profile.phone.trim(),
      location: profile.location.trim(),
      bio: profile.bio.trim(),
    };
    updateProfile(patch);
    syncPublicIdentity({ ...user, ...patch });
    setSaved(true);
  };

  const savePassword = (event) => {
    event.preventDefault();
    const next = {};
    if (password.current.length < 8) next.current = 'Enter your current password (8 or more characters).';
    if (password.next.length < 8) next.next = 'Use at least 8 characters.';
    if (password.next && password.next === password.current) next.next = 'Choose a different password.';
    if (password.confirm !== password.next) next.confirm = 'Passwords do not match.';
    setPasswordErrors(next);
    setPasswordSaved(false);
    if (Object.keys(next).length) return;
    setPassword({ current: '', next: '', confirm: '' });
    setPasswordSaved(true);
  };

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Account"
        title="Profile"
        description="Public name and location appear on lots you sell and bids you place."
      />
      <section className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-amber-700">Bid Points</p>
        <p className="mt-1 text-3xl font-semibold text-slate-900">{formatPoints(bidPoints)}</p>
      </section>

      <form onSubmit={saveProfile} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5" noValidate>
        <h2 className="text-lg font-semibold text-slate-900">Details</h2>
        {saved && <StatusAlert tone="success">Profile saved for this session.</StatusAlert>}
        <label className="block">
          <span className={labelClass}>Name</span>
          <input className={fieldClass} value={profile.name} onChange={(event) => setProfile({ ...profile, name: event.target.value })} />
          {profileErrors.name && <span className={errorText}>{profileErrors.name}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input className={fieldClass} value={user.email} disabled />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className={labelClass}>Phone</span>
            <input className={fieldClass} value={profile.phone} onChange={(event) => setProfile({ ...profile, phone: event.target.value })} />
          </label>
          <label className="block">
            <span className={labelClass}>Location</span>
            <input className={fieldClass} value={profile.location} onChange={(event) => setProfile({ ...profile, location: event.target.value })} />
          </label>
        </div>
        <label className="block">
          <span className={labelClass}>Bio</span>
          <textarea className={`${fieldClass} min-h-24`} value={profile.bio} onChange={(event) => setProfile({ ...profile, bio: event.target.value })} />
        </label>
        <button type="submit" className={primaryBtn}>Save profile</button>
      </form>

      <form onSubmit={savePassword} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5" noValidate>
        <h2 className="text-lg font-semibold text-slate-900">Password</h2>
        {passwordSaved && <StatusAlert tone="success">Password updated for this session.</StatusAlert>}
        {[
          ['current', 'Current password', password.current],
          ['next', 'New password', password.next],
          ['confirm', 'Confirm new password', password.confirm],
        ].map(([key, label, value]) => (
          <label key={key} className="block">
            <span className={labelClass}>{label}</span>
            <input
              className={fieldClass}
              type="password"
              autoComplete="new-password"
              value={value}
              onChange={(event) => setPassword((current) => ({ ...current, [key]: event.target.value }))}
            />
            {passwordErrors[key] && <span className={errorText}>{passwordErrors[key]}</span>}
          </label>
        ))}
        <button type="submit" className={primaryBtn}>Update password</button>
      </form>

      <section>
        <h2 className="text-lg font-semibold text-slate-900">Bid Points ledger</h2>
        {ledger.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">No ledger lines yet.</p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">When</th>
                  <th className="px-4 py-3 font-semibold">Description</th>
                  <th className="px-4 py-3 font-semibold">Change</th>
                  <th className="px-4 py-3 font-semibold">Balance</th>
                </tr>
              </thead>
              <tbody>
                {ledger.map((entry) => (
                  <tr key={entry.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 text-slate-600">{formatDateTime(entry.time)}</td>
                    <td className="px-4 py-3">{entry.description}</td>
                    <td className={`px-4 py-3 font-semibold ${entry.amount < 0 ? 'text-amber-700' : 'text-emerald-700'}`}>
                      {formatSignedPoints(entry.amount)}
                    </td>
                    <td className="px-4 py-3">{formatPoints(entry.balance)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
