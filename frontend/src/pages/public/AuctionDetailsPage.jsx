import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import BidForm from '../../components/BidForm';
import CoverImage from '../../components/CoverImage';
import EmptyState from '../../components/EmptyState';
import StatusBadge from '../../components/StatusBadge';
import { AuctionCountdown } from '../../components/CountdownTimer';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { categoryName, displayPrice, leader } from '../../utils/auction';
import { formatDateTime, formatMoney, formatMonthYear } from '../../utils/format';

export default function AuctionDetailsPage() {
  const { id } = useParams();
  const { auctions, categories, fetchAuctionDetail } = useData();
  const auction = auctions.find((item) => item.id === id);
  usePageTitle(auction?.title || 'Auction');
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (id) fetchAuctionDetail(id);
  }, [id, fetchAuctionDetail]);

  if (!auction) {
    return (
      <EmptyState
        title="Listing not found"
        message="This lot is not in the current catalog."
        action={<Link to="/auctions" className="text-sm font-semibold text-emerald-700">Back to auctions</Link>}
      />
    );
  }

  const image = auction.images[Math.min(active, auction.images.length - 1)];
  const high = leader(auction);
  const priceLabel = auction.bids.length ? 'Current bid' : 'Starting price';

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
      <div>
        <div className="overflow-hidden rounded-3xl bg-slate-200">
          <CoverImage src={image} alt={auction.title} className="aspect-[4/3] w-full object-cover" />
        </div>
        {auction.images.length > 1 && (
          <ul className="mt-3 flex gap-2">
            {auction.images.map((src, index) => (
              <li key={src}>
                <button
                  type="button"
                  className={`overflow-hidden rounded-xl ring-2 ${index === active ? 'ring-emerald-600' : 'ring-transparent'}`}
                  onClick={() => setActive(index)}
                  aria-label={`Show image ${index + 1}`}
                >
                  <CoverImage src={src} alt="" className="h-16 w-20 object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-6 flex flex-wrap items-center gap-2">
          <StatusBadge auction={auction} />
          <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 ring-1 ring-slate-200">
            {categoryName(categories, auction.categoryId)}
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{auction.title}</h1>
        <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-slate-700">{auction.description}</p>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-slate-900">Bid history</h2>
          {auction.bids.length === 0 ? (
            <p className="mt-2 text-sm text-slate-600">No bids yet. The opening bid is the starting price.</p>
          ) : (
            <div className="mt-3 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Bidder</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {auction.bids.map((bid) => {
                    const leading = high?.id === bid.id;
                    return (
                      <tr key={bid.id} className={leading ? 'bg-emerald-50' : 'border-t border-slate-100'}>
                        <td className="px-4 py-3 font-medium text-slate-900">
                          {bid.bidderName}
                          {leading && <span className="ml-2 text-xs font-semibold text-emerald-700">High bid</span>}
                        </td>
                        <td className="px-4 py-3">{formatMoney(bid.amount)}</td>
                        <td className="px-4 py-3 text-slate-600">{formatDateTime(bid.time)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{priceLabel}</p>
          <p className="mt-1 text-3xl font-semibold text-slate-900">{formatMoney(displayPrice(auction))}</p>
          <p className="mt-1 text-sm text-slate-500">
            {auction.bids.length} bid{auction.bids.length === 1 ? '' : 's'} · increment {formatMoney(auction.minIncrement)}
          </p>
          <div className="mt-4">
            <AuctionCountdown auction={auction} />
          </div>
          <div className="mt-5">
            <BidForm auction={auction} />
          </div>
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-sm font-semibold text-slate-900">Seller</h2>
          <p className="mt-2 text-base font-semibold text-slate-900">{auction.seller?.name}</p>
          <p className="text-sm text-slate-600">{auction.seller?.location}</p>
          <p className="mt-2 text-sm text-slate-600">
            Member since {formatMonthYear(auction.seller?.memberSince)}
            {auction.seller?.rating ? ` · ${auction.seller.rating} rating` : ''}
          </p>
        </section>
      </aside>
    </div>
  );
}