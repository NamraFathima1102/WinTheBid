import { useState } from 'react';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { formatRelative } from '../../utils/format';
import { ghostBtn } from '../../utils/styles';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'bid', label: 'Bids' },
  { id: 'account', label: 'Account' },
];

export default function NotificationsPage() {
  usePageTitle('Notifications');
  const { user } = useAuth();
  const { notifications, markNotificationRead, markAllNotificationsRead } = useData();
  const [filter, setFilter] = useState('all');
  const mine = notifications.filter((item) => item.userId === user.id);
  const rows = mine.filter((item) => {
    if (filter === 'unread') return !item.read;
    if (filter === 'bid' || filter === 'account') return item.kind === filter;
    return true;
  });

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Notifications"
        description="Bid updates and account notes for this session."
        actions={
          <button type="button" className={ghostBtn} onClick={() => markAllNotificationsRead(user.id)} disabled={!mine.some((item) => !item.read)}>
            Mark all as read
          </button>
        }
      />
      <div className="mb-4 flex gap-2">
        {filters.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${filter === item.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}
            onClick={() => setFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState title="Nothing in this filter" message="New bids and account notes will land here." />
      ) : (
        <ul className="space-y-3">
          {rows.map((item) => (
            <li key={item.id} className={`rounded-2xl border bg-white p-4 ${item.read ? 'border-slate-200' : 'border-amber-200'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-slate-900">{item.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{item.body}</p>
                  <p className="mt-2 text-xs text-slate-500">{formatRelative(item.time)} · {item.read ? 'Read' : 'Unread'}</p>
                </div>
                {!item.read && (
                  <button type="button" className={ghostBtn} onClick={() => markNotificationRead(item.id)}>
                    Mark read
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
