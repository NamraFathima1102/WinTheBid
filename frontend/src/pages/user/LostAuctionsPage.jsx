import AuctionCard from '../../components/AuctionCard';
import { BidStateBadge } from '../../components/StatusBadge';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { userBidState } from '../../utils/auction';

export default function LostAuctionsPage() {
  usePageTitle('Lost auctions');
  const { user } = useAuth();
  const { auctions } = useData();
  const rows = auctions.filter((auction) => userBidState(auction, user.id) === 'LOST');

  return (
    <div>
      <PageHeader
        eyebrow="Buying"
        title="Lost auctions"
        description="Closed lots where another bidder finished ahead."
      />
      {rows.length === 0 ? (
        <EmptyState title="No lost auctions" message="If a lot closes and you are not the high bidder, it will show up here." />
      ) : (
        <ul className="grid gap-5 sm:grid-cols-2">
          {rows.map((auction) => (
            <li key={auction.id}>
              <AuctionCard auction={auction} meta={<BidStateBadge state="LOST" />} actionLabel="View result" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
