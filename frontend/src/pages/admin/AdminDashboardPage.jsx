import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import StatusBadge from '../../components/StatusBadge';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { effectiveStatus } from '../../utils/auction';
import { formatRelative } from '../../utils/format';

export default function AdminDashboardPage() {
  usePageTitle('Admin');
  const { auctions, users, notifications } = useData();
  const live = auctions.filter((auction) => effectiveStatus(auction) === 'ACTIVE').length;
  const bids = auctions.reduce((sum, auction) => sum + auction.bids.length, 0);
  const queue = auctions.filter((auction) => auction.needsReview && effectiveStatus(auction) !== 'CANCELLED');
  const activity = notifications.slice(0, 6);

  const cards = [
    { label: 'Accounts', value: users.length, to: '/admin/users' },
    { label: 'Live auctions', value: live, to: '/admin/auctions' },
    { label: 'Bids placed', value: bids, to: '/admin/statistics' },
    { label: 'In review', value: queue.length, to: '/admin/auctions' },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Platform overview"
        description="Accounts, live lots, and listings flagged before they open."
      />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <li key={card.label}>
            <Link to={card.to} className="block rounded-2xl border border-slate-200 bg-white p-4 hover:border-emerald-600">
              <p className="text-2xl font-semibold text-slate-900">{card.value}</p>
              <p className="text-sm text-slate-500">{card.label}</p>
            </Link>
          </li>
        ))}
      </ul>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
          <ul className="mt-3 divide-y divide-slate-100 rounded-2xl border border-slate-200 bg-white">
            {activity.map((item) => (
              <li key={item.id} className="px-4 py-3">
                <p className="text-sm font-medium text-slate-900">{item.title}</p>
                <p className="text-sm text-slate-600">{item.body}</p>
                <p className="mt-1 text-xs text-slate-500">{formatRelative(item.time)}</p>
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-slate-900">Moderation queue</h2>
          {queue.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600">Nothing is waiting for review.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {queue.map((auction) => (
                <li key={auction.id} className="rounded-2xl border border-amber-200 bg-white p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/auctions/${auction.id}`} className="font-semibold text-slate-900 hover:text-emerald-700">{auction.title}</Link>
                    <StatusBadge auction={auction} />
                  </div>
                  <p className="mt-1 text-sm text-slate-600">Seller {auction.seller?.name}. High starting prices and vehicle lots are flagged in this preview.</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
