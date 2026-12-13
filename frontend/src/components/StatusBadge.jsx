import { useAuctionStatus } from '../hooks/useCountdown';
import { cx } from '../utils/styles';

const styles = {
  ACTIVE: 'bg-emerald-600 text-white',
  UPCOMING: 'bg-white text-slate-800 ring-1 ring-slate-200',
  ENDED: 'bg-slate-800 text-white',
  CANCELLED: 'bg-amber-100 text-amber-900',
};

const labels = {
  ACTIVE: 'Live',
  UPCOMING: 'Upcoming',
  ENDED: 'Ended',
  CANCELLED: 'Cancelled',
};

export default function StatusBadge({ auction, status }) {
  const live = useAuctionStatus(auction);
  const value = status || live || 'ENDED';
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide', styles[value] || styles.ENDED)}>
      {labels[value] || value}
    </span>
  );
}

const bidStyles = {
  WINNING: 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200',
  OUTBID: 'bg-amber-50 text-amber-900 ring-1 ring-amber-200',
  WON: 'bg-emerald-600 text-white',
  LOST: 'bg-slate-100 text-slate-700',
  CLOSED: 'bg-slate-100 text-slate-600',
  SCHEDULED: 'bg-white text-slate-700 ring-1 ring-slate-200',
};

const bidLabels = {
  WINNING: 'Winning',
  OUTBID: 'Outbid',
  WON: 'Won',
  LOST: 'Lost',
  CLOSED: 'Closed',
  SCHEDULED: 'Scheduled',
};

export function BidStateBadge({ state }) {
  if (!state) return null;
  return (
    <span className={cx('inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide', bidStyles[state])}>
      {bidLabels[state] || state}
    </span>
  );
}
