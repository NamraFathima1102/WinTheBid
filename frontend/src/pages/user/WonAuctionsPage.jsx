import AuctionCard from '../../components/AuctionCard';
import { BidStateBadge } from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { userBidState } from '../../utils/auction';

export default function WonAuctionsPage() {
  usePageTitle('Won auctions');
  const { user } = useAuth();
  const { auctions } = useData();
  const rows = auctions.filter((auction) => userBidState(auction, user.id) === 'WON');

  return (
    <div>
      <PageHeader
        eyebrow="Buying"
        title="Won auctions"
        description="Lots that closed with your bid in the lead."
      />
      {rows.length === 0 ? (
        <EmptyState title="No wins yet" message="Closed lots you led will appear here." />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {rows.map((auction) => (
            <li key={auction.id}>
              <AuctionCard auction={auction} meta={<BidStateBadge state="WON" />} actionLabel="View result" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
