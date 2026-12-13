import PageHeader from '../../components/PageHeader';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { categoryName, effectiveStatus } from '../../utils/auction';

const statusOrder = ['ACTIVE', 'UPCOMING', 'ENDED', 'CANCELLED'];
const statusLabels = { ACTIVE: 'Live', UPCOMING: 'Upcoming', ENDED: 'Ended', CANCELLED: 'Cancelled' };
const statusTones = {
  ACTIVE: 'bg-emerald-600',
  UPCOMING: 'bg-slate-400',
  ENDED: 'bg-slate-800',
  CANCELLED: 'bg-amber-600',
};

function Bars({ rows, tone }) {
  const max = Math.max(1, ...rows.map((row) => row.value));
  return (
    <ul className="space-y-3">
      {rows.map((row) => (
        <li key={row.label}>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-slate-700">{row.label}</span>
            <span className="font-semibold text-slate-900">{row.value}</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100">
            <div
              className={`h-2.5 rounded-full ${row.tone || tone}`}
              style={{ width: `${Math.max(row.value ? 6 : 0, Math.round((row.value / max) * 100))}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function PlatformStatisticsPage() {
  usePageTitle('Statistics');
  const { auctions, categories } = useData();

  const byCategory = categories.map((category) => ({
    label: category.name,
    value: auctions
      .filter((auction) => auction.categoryId === category.id)
      .reduce((sum, auction) => sum + auction.bids.length, 0),
  }));

  const byStatus = statusOrder.map((status) => ({
    label: statusLabels[status],
    value: auctions.filter((auction) => effectiveStatus(auction) === status).length,
    tone: statusTones[status],
  }));

  const bidderMap = new Map();
  auctions.forEach((auction) => {
    auction.bids.forEach((bid) => {
      const current = bidderMap.get(bid.bidderId) || { label: bid.bidderName, value: 0 };
      current.value += 1;
      bidderMap.set(bid.bidderId, current);
    });
  });
  const topBidders = [...bidderMap.values()].sort((a, b) => b.value - a.value).slice(0, 5);

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Platform statistics"
        description="Bid volume by category, how listings are distributed, and the most active bidders in this session."
      />
      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Bids by category</h2>
          <Bars rows={byCategory} tone="bg-emerald-600" />
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Auction status</h2>
          <Bars rows={byStatus} tone="bg-slate-800" />
        </section>
        <section className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Top bidders</h2>
          <Bars rows={topBidders.length ? topBidders : [{ label: 'No bids yet', value: 0 }]} tone="bg-amber-600" />
          <p className="mt-4 text-xs text-slate-500">
            Counts use {auctions.reduce((sum, auction) => sum + auction.bids.length, 0)} bids across{' '}
            {categories.map((category) => categoryName(categories, category.id)).length} categories.
          </p>
        </section>
      </div>
    </div>
  );
}
