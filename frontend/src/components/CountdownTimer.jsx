import useCountdown, { useAuctionStatus } from '../hooks/useCountdown';
import { cx } from '../utils/styles';

function pad(value) {
  return String(value).padStart(2, '0');
}

export default function CountdownTimer({ target, label = 'Ends in', expiredLabel = 'Ended', urgent = false }) {
  const time = useCountdown(target);
  const showUrgent = urgent && !time.isExpired && time.totalMs <= 6 * 60 * 60 * 1000;
  const spoken = time.isExpired
    ? expiredLabel
    : `${label} ${time.days} days, ${time.hours} hours, ${time.minutes} minutes, ${time.seconds} seconds`;

  return (
    <div aria-label={spoken}>
      <p className="text-[11px] font-medium uppercase tracking-wide text-slate-500">{time.isExpired ? expiredLabel : label}</p>
      <p
        aria-hidden="true"
        className={cx(
          'mt-1 font-semibold tabular-nums tracking-tight',
          showUrgent ? 'text-amber-600' : 'text-slate-900',
        )}
      >
        {time.isExpired ? '00:00:00' : `${time.days}d ${pad(time.hours)}h ${pad(time.minutes)}m ${pad(time.seconds)}s`}
      </p>
    </div>
  );
}

export function AuctionCountdown({ auction }) {
  const status = useAuctionStatus(auction);
  if (status === 'CANCELLED') {
    return <p className="text-sm font-semibold text-amber-700">Cancelled</p>;
  }
  if (status === 'ENDED') {
    return <CountdownTimer target={auction.endTime} label="Closed" expiredLabel="Auction closed" />;
  }
  if (status === 'UPCOMING') {
    return <CountdownTimer target={auction.startTime} label="Starts in" expiredLabel="Opening" />;
  }
  return <CountdownTimer target={auction.endTime} label="Ends in" expiredLabel="Auction closed" urgent />;
}
