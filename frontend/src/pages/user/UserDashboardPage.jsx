import { Coins, Gavel, Package, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { effectiveStatus, userBidState } from '../../utils/auction';
import { formatPoints, formatRelative } from '../../utils/format';
import { accentBtn } from '../../utils/styles';

export default function UserDashboardPage() {
  usePageTitle('Dashboard');
  const { user, bidPoints } = useAuth();
  const { auctions, notifications } = useData();
  const mine = auctions.filter((auction) => auction.bids.some((bid) => bid.bidderId === user.id));
  const activeBids = mine.filter((auction) => effectiveStatus(auction) === 'ACTIVE').length;
  const won = mine.filter((auction) => userBidState(auction, user.id) === 'WON').length;
  const listings = auctions.filter(
    (auction) => auction.seller?.id === user.id && effectiveStatus(auction) === 'ACTIVE',
  ).length;
  const notes = notifications.filter((item) => item.userId === user.id).slice(0, 5);

  const stats = [
    { label: 'Active bids', value: activeBids, icon: Gavel },
    { label: 'Auctions won', value: won, icon: Trophy },
    { label: 'Active listings', value: listings, icon: Package },
    { label: 'Bid Points', value: formatPoints(bidPoints), icon: Coins, amber: true },
  ];

  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title={`Hello, ${user.name.split(' ')[0]}`}
        description="A snapshot of bids you are in, lots you are selling, and recent alerts."
        actions={<Link to="/sell" className={accentBtn}>Create listing</Link>}
      />
      <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <li key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-4">
            <stat.icon className={`h-5 w-5 ${stat.amber ? 'text-amber-600' : 'text-emerald-600'}`} aria-hidden="true" />
            <p className="mt-3 text-2xl font-semibold text-slate-900">{stat.value}</p>
            <p className="text-sm text-slate-500">{stat.label}</p>
          </li>
        ))}
      </ul>
      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Recent activity</h2>
        <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {notes.map((item) => (
            <li key={item.id} className="px-4 py-3">
              <p className="text-sm font-medium text-slate-900">{item.title}</p>
              <p className="text-sm text-slate-600">{item.body}</p>
              <p className="mt-1 text-xs text-slate-500">{formatRelative(item.time)}</p>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-slate-600">
          <Link to="/notifications" className="font-semibold text-emerald-700">Open notifications</Link>
        </p>
      </section>
    </div>
  );
}
