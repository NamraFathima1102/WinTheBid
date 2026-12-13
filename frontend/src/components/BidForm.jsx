import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useData } from '../context/DataContext';
import { useAuctionStatus } from '../hooks/useCountdown';
import { nextMinimum } from '../utils/auction';
import { formatMoney } from '../utils/format';
import { accentBtn, errorText, fieldClass, ghostBtn, labelClass } from '../utils/styles';
import LoadingSpinner from './LoadingSpinner';
import StatusAlert from './StatusAlert';

export default function BidForm({ auction }) {
  const { user, role, adjustBidPoints } = useAuth();
  const { users, placeBid } = useData();
  const location = useLocation();
  const status = useAuctionStatus(auction);
  const minimum = nextMinimum(auction);
  const [amount, setAmount] = useState(String(minimum));
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const account = users.find((person) => person.id === user?.id);
  const ownListing = user && auction.seller?.id === user.id;
  const suspended = account?.status === 'SUSPENDED';

  useEffect(() => {
    setAmount(String(minimum));
  }, [minimum, auction.id]);

  if (role === 'GUEST' || !user) {
    return (
      <StatusAlert tone="info" title="Log in to bid">
        <p>Guests can browse the catalog. Bidding is tied to an account so the standing bidder is named.</p>
        <Link to="/login" state={{ from: location }} className={`${accentBtn} mt-3`}>
          Log in
        </Link>
      </StatusAlert>
    );
  }

  if (ownListing) {
    return (
      <StatusAlert tone="warning" title="This is your listing">
        Sellers cannot bid on their own lots. Share the page, or edit the listing while it is still open.
      </StatusAlert>
    );
  }

  if (suspended) {
    return (
      <StatusAlert tone="warning" title="Account suspended">
        Bidding stays closed until an administrator activates this account.
      </StatusAlert>
    );
  }

  if (status !== 'ACTIVE') {
    const copy = status === 'UPCOMING'
      ? 'The bid box opens when the start time arrives.'
      : 'This lot is no longer accepting bids.';
    return <StatusAlert tone="info" title={status === 'UPCOMING' ? 'Not open yet' : 'Bidding closed'}>{copy}</StatusAlert>;
  }

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    const value = Number(amount);
    if (!Number.isFinite(value)) {
      setError('Enter a bid amount.');
      return;
    }
    if (value < minimum) {
      setError(`The minimum bid is ${formatMoney(minimum)}.`);
      return;
    }
    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 280));
    const result = placeBid(auction.id, { id: user.id, name: user.name }, value);
    setSubmitting(false);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    if (result.pointsAwarded) adjustBidPoints(result.pointsAwarded);
    setSuccess(result.message);
  };

  return (
    <form onSubmit={submit} className="space-y-3" noValidate>
      <div>
        <label htmlFor="bid-amount" className={labelClass}>
          Your bid · minimum {formatMoney(minimum)}
        </label>
        <input
          id="bid-amount"
          className={fieldClass}
          type="number"
          min={minimum}
          step={auction.minIncrement}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
          inputMode="decimal"
        />
        <p className="mt-1 text-xs text-slate-500">
          Increment {formatMoney(auction.minIncrement)}. A successful bid adds 5 Bid Points in this preview.
        </p>
        {error && <p className={errorText}>{error}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        {[0, 1, 2].map((steps) => {
          const quick = minimum + steps * Number(auction.minIncrement);
          return (
            <button
              key={steps}
              type="button"
              className={ghostBtn}
              onClick={() => setAmount(String(quick))}
            >
              {steps === 0 ? `Min ${formatMoney(quick)}` : `+${steps} · ${formatMoney(quick)}`}
            </button>
          );
        })}
      </div>
      {success && <StatusAlert tone="success">{success} +5 Bid Points.</StatusAlert>}
      <button type="submit" className={`${accentBtn} w-full`} disabled={submitting}>
        {submitting ? <LoadingSpinner label="Placing bid" className="text-white" /> : 'Place bid'}
      </button>
    </form>
  );
}
