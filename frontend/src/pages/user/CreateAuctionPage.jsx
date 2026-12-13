import { useNavigate } from 'react-router-dom';
import AuctionForm from '../../components/AuctionForm';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';

export default function CreateAuctionPage() {
  usePageTitle('Create auction');
  const { user } = useAuth();
  const { categories, createAuction } = useData();
  const navigate = useNavigate();

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        eyebrow="Selling"
        title="Create an auction"
        description="Add a title, category, schedule, prices, and at least one image. Listings at $10,000 or more are flagged for review."
      />
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <AuctionForm
          categories={categories}
          submitLabel="Publish listing"
          onSubmit={async (payload) => {
            const auction = createAuction(payload, {
              id: user.id,
              name: user.name,
              rating: 5,
              location: user.location,
              memberSince: user.memberSince,
            });
            navigate(`/auctions/${auction.id}`);
          }}
        />
      </div>
    </div>
  );
}
