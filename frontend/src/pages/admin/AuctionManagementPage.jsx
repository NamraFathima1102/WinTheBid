import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import ConfirmDialog from '../../components/ConfirmDialog';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import StatusBadge from '../../components/StatusBadge';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { categoryName, displayPrice, effectiveStatus } from '../../utils/auction';
import { formatMoney } from '../../utils/format';
import { dangerBtn, fieldClass, ghostBtn } from '../../utils/styles';

export default function AuctionManagementPage() {
  usePageTitle('Auction management');
  const { auctions, categories, cancelAuction, removeAuction } = useData();
  const [status, setStatus] = useState('');
  const [pending, setPending] = useState(null);
  const [notice, setNotice] = useState('');

  const rows = useMemo(
    () => auctions.filter((auction) => !status || effectiveStatus(auction) === status),
    [auctions, status],
  );

  const confirm = () => {
    const result = pending.mode === 'remove' ? removeAuction(pending.auction.id) : cancelAuction(pending.auction.id);
    setNotice(result.ok
      ? pending.mode === 'remove'
        ? `${pending.auction.title} was removed.`
        : `${pending.auction.title} was cancelled.`
      : result.message);
    setPending(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Auctions"
        description="Monitor every listing. Cancel stops bidding. Remove deletes the lot from this preview."
      />
      {notice && <div className="mb-4"><StatusAlert tone="info" onDismiss={() => setNotice('')}>{notice}</StatusAlert></div>}
      <label className="mb-4 block max-w-xs">
        <span className="sr-only">Status</span>
        <select className={fieldClass} value={status} onChange={(event) => setStatus(event.target.value)}>
          <option value="">All statuses</option>
          <option value="ACTIVE">Live</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ENDED">Ended</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </label>
      {rows.length === 0 ? (
        <EmptyState title="No auctions in this filter" />
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">Listing</th>
                <th className="px-4 py-3 font-semibold">Seller</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold">Price</th>
                <th className="px-4 py-3 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((auction) => {
                const live = effectiveStatus(auction);
                return (
                  <tr key={auction.id} className="border-t border-slate-100">
                    <td className="px-4 py-3">
                      <Link to={`/auctions/${auction.id}`} className="font-medium text-slate-900 hover:text-emerald-700">{auction.title}</Link>
                      <p className="text-xs text-slate-500">{categoryName(categories, auction.categoryId)}</p>
                    </td>
                    <td className="px-4 py-3">{auction.seller?.name}</td>
                    <td className="px-4 py-3"><StatusBadge auction={auction} /></td>
                    <td className="px-4 py-3">{formatMoney(displayPrice(auction))}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-2">
                        {live !== 'ENDED' && live !== 'CANCELLED' && (
                          <button type="button" className={ghostBtn} onClick={() => setPending({ mode: 'cancel', auction })}>Cancel</button>
                        )}
                        <button type="button" className={dangerBtn} onClick={() => setPending({ mode: 'remove', auction })}>Remove</button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        title={pending?.mode === 'remove' ? 'Remove this listing?' : 'Cancel this listing?'}
        message={
          pending?.mode === 'remove'
            ? `${pending.auction.title} will disappear from the catalog in this session.`
            : pending
              ? `${pending.auction.title} will stop accepting bids.`
              : ''
        }
        confirmLabel={pending?.mode === 'remove' ? 'Remove' : 'Cancel listing'}
        onConfirm={confirm}
        onClose={() => setPending(null)}
      />
    </div>
  );
}
