import { useMemo, useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { formatPoints } from '../../utils/format';
import { fieldClass, ghostBtn } from '../../utils/styles';

export default function UserManagementPage() {
  usePageTitle('Users');
  const { users, setUserStatus } = useData();
  const [query, setQuery] = useState('');
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState('');

  const rows = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return users.filter((person) => {
      if (!needle) return true;
      return [person.name, person.email, person.role].join(' ').toLowerCase().includes(needle);
    });
  }, [users, query]);

  const confirm = () => {
    const next = pending.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    const result = setUserStatus(pending.id, next);
    setNotice(result.ok ? `${pending.name} is now ${next.toLowerCase()}.` : result.message);
    setPending(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Users"
        description="Search accounts and suspend or activate buyers and sellers. Administrator accounts stay active."
      />
      {notice && <div className="mb-4"><StatusAlert tone={notice.includes('stay active') ? 'warning' : 'success'} onDismiss={() => setNotice('')}>{notice}</StatusAlert></div>}
      <label className="mb-4 block max-w-md">
        <span className="sr-only">Search users</span>
        <input className={fieldClass} value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search name or email" type="search" />
      </label>
      {rows.length === 0 ? (
        <EmptyState title="No accounts match" message="Try another name or email." />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Name</th>
                <th className="px-4 py-3 font-semibold">Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Points</th>
                <th className="px-4 py-3 font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((person) => (
                <tr key={person.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{person.name}</td>
                  <td className="px-4 py-3 text-slate-600">{person.email}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ${person.role === 'ADMIN' ? 'bg-slate-900 text-white' : 'bg-emerald-50 text-emerald-800'}`}>
                      {person.role}
                    </span>
                  </td>
                  <td className="px-4 py-3">{person.status === 'SUSPENDED' ? 'Suspended' : 'Active'}</td>
                  <td className="px-4 py-3 text-amber-700">{formatPoints(person.bidPoints)}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className={ghostBtn}
                      onClick={() => setPending(person)}
                    >
                      {person.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.status === 'SUSPENDED' ? 'Activate this account?' : 'Suspend this account?'}
        message={
          pending
            ? pending.status === 'SUSPENDED'
              ? `${pending.name} will be able to bid and list again.`
              : `${pending.name} will be blocked from bidding until you activate the account.`
            : ''
        }
        confirmLabel={pending?.status === 'SUSPENDED' ? 'Activate' : 'Suspend'}
        tone={pending?.status === 'SUSPENDED' ? 'neutral' : 'danger'}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </div>
  );
}
