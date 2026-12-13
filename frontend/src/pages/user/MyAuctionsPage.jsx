import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { displayPrice, effectiveStatus } from '../../utils/auction';
import { formatMoney } from '../../utils/format';
import { accentBtn, dangerBtn, ghostBtn } from '../../utils/styles';

const tabs = [
  { id: 'ALL', label: 'All' },
  { id: 'ACTIVE', label: 'Live' },
  { id: 'UPCOMING', label: 'Upcoming' },
  { id: 'ENDED', label: 'Ended' },
  { id: 'CANCELLED', label: 'Cancelled' },
];

export default function MyAuctionsPage() {
  usePageTitle('My auctions');
  const { user } = useAuth();
  const { auctions, cancelAuction } = useData();
  const [tab, setTab] = useState('ALL');
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState('');
  const mine = auctions.filter((auction) => auction.seller?.id === user.id);
  const rows = mine.filter((auction) => tab === 'ALL' || effectiveStatus(auction) === tab);

  const confirm = () => {
    const result = cancelAuction(pending.id);
    setNotice(result.ok ? `${pending.title} was cancelled.` : result.message);
    setPending(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Selling"
        title="My auctions"
        description="Listings you created. Price and increment lock after the first bid."
        actions={<Link to="/sell" className={accentBtn}>New listing</Link>}
      />
      {notice && <div className="mb-4"><StatusAlert tone="info" onDismiss={() => setNotice('')}>{notice}</StatusAlert></div>}
      <div role="tablist" aria-label="Listing status" className="mb-4 flex gap-2 overflow-x-auto">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold ${tab === item.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-700 ring-1 ring-slate-200'}`}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      {rows.length === 0 ? (
        <EmptyState title="No listings in this tab" message="Create a lot or choose another status." />
      ) : (
        <ul className="space-y-3">
          {rows.map((auction) => {
            const status = effectiveStatus(auction);
            const editable = status === 'ACTIVE' || status === 'UPCOMING';
            return (
              <li key={auction.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/auctions/${auction.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{auction.title}</Link>
                    <StatusBadge auction={auction} />
                  </div>
                  <p className="mt-1 text-sm text-slate-600">
                    {formatMoney(displayPrice(auction))} · {auction.bids.length} bid{auction.bids.length === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="flex gap-2">
                  {editable && <Link to={`/my-auctions/${auction.id}/edit`} className={ghostBtn}>Edit</Link>}
                  {status !== 'ENDED' && status !== 'CANCELLED' && (
                    <button type="button" className={dangerBtn} onClick={() => setPending(auction)}>Cancel</button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title="Cancel this listing?"
        message={pending ? `${pending.title} will stop accepting bids. The record stays in your catalog.` : ''}
        confirmLabel="Cancel listing"
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </div>
  );
}
