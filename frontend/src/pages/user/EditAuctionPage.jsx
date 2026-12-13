import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import AuctionForm from '../../components/AuctionForm';
import EmptyState from '../../components/EmptyState';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';

export default function EditAuctionPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const { auctions, categories, updateAuction } = useData();
  const navigate = useNavigate();
  const auction = auctions.find((item) => item.id === id);
  const [error, setError] = useState('');
  usePageTitle(auction ? `Edit ${auction.title}` : 'Edit auction');

  if (!auction || auction.seller?.id !== user.id) {
    return (
      <EmptyState
        title="Listing unavailable"
        message="This lot is missing or belongs to another seller."
        action={<Link to="/my-auctions" className="text-sm font-semibold text-emerald-700">Back to my auctions</Link>}
      />
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader eyebrow="Selling" title="Edit auction" description={auction.title} />
      {error && <div className="mb-4"><StatusAlert tone="error">{error}</StatusAlert></div>}
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <AuctionForm
          categories={categories}
          initial={auction}
          submitLabel="Save changes"
          onSubmit={async (payload) => {
            const result = updateAuction(auction.id, payload);
            if (!result.ok) {
              setError(result.message);
              return;
            }
            navigate(`/auctions/${auction.id}`);
          }}
        />
      </div>
    </div>
  );
}
