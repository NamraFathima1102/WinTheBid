import { Link } from 'react-router-dom';
import { BidStateBadge } from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { displayPrice, effectiveStatus, userBidState, userHighBid } from '../../utils/auction';
import { formatMoney } from '../../utils/format';

export default function MyBidsPage() {
  usePageTitle('My bids');
  const { user } = useAuth();
  const { auctions } = useData();
  const rows = auctions
    .filter((auction) => userHighBid(auction, user.id))
    .sort((a, b) => {
      const rank = { ACTIVE: 0, UPCOMING: 1, ENDED: 2, CANCELLED: 3 };
      return (rank[effectiveStatus(a)] ?? 9) - (rank[effectiveStatus(b)] ?? 9);
    });

  return (
    <div>
      <PageHeader
        eyebrow="Buying"
        title="My bids"
        description="Winning means you hold the high bid. Outbid means someone else does."
      />
      {rows.length === 0 ? (
        <EmptyState
          title="No bids yet"
          message="Open a live auction and meet the minimum increment."
          action={<Link to="/auctions?status=ACTIVE" className="text-sm font-semibold text-emerald-700">Browse live auctions</Link>}
        />
      ) : (
        <ul className="space-y-3">
          {rows.map((auction) => {
            const state = userBidState(auction, user.id);
            const mine = userHighBid(auction, user.id);
            return (
              <li key={auction.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
                <div>
                  <Link to={`/auctions/${auction.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{auction.title}</Link>
                  <p className="mt-1 text-sm text-slate-600">
                    Your bid {formatMoney(mine.amount)} · current {formatMoney(displayPrice(auction))}
                  </p>
                </div>
                <BidStateBadge state={state} />
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
