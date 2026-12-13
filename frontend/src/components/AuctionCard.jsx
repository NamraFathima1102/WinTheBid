import { Link } from 'react-router-dom';
import { useData } from '../context/DataContext';
import { useAuctionStatus } from '../hooks/useCountdown';
import { categoryName, displayPrice } from '../utils/auction';
import { formatMoney } from '../utils/format';
import { accentBtn } from '../utils/styles';
import { AuctionCountdown } from './CountdownTimer';
import CoverImage from './CoverImage';
import StatusBadge from './StatusBadge';

const actions = {
  ACTIVE: 'Bid now',
  UPCOMING: 'View lot',
  ENDED: 'View result',
  CANCELLED: 'View listing',
};

export default function AuctionCard({ auction, meta, actionLabel }) {
  const { categories } = useData();
  const status = useAuctionStatus(auction);
  const price = displayPrice(auction);
  const label = auction.bids.length ? 'Current bid' : 'Starting price';
  const href = `/auctions/${auction.id}`;

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <Link to={href} className="relative block aspect-[4/3] overflow-hidden bg-slate-200">
        <CoverImage
          src={auction.images[0]}
          alt=""
          className="h-full w-full object-cover transition duration-300 hover:scale-[1.03]"
        />
        <span className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          <StatusBadge auction={auction} />
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
            {categoryName(categories, auction.categoryId)}
          </span>
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <h2 className="text-base font-semibold tracking-tight text-slate-900">
          <Link to={href} className="hover:text-emerald-700">{auction.title}</Link>
        </h2>
        {meta && <div className="mt-2">{meta}</div>}
        <p className="mt-3 text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
        <p className="text-lg font-semibold text-slate-900">{formatMoney(price)}</p>
        <p className="mt-1 text-sm text-slate-500">{auction.bids.length} bid{auction.bids.length === 1 ? '' : 's'}</p>
        <div className="mt-3">
          <AuctionCountdown auction={auction} />
        </div>
        <Link to={href} className={`${accentBtn} mt-4 w-full`}>
          {actionLabel || actions[status] || 'View listing'}
        </Link>
      </div>
    </article>
  );
}
