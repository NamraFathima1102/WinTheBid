import { Camera, Car, Gem, Home, Palette, Shirt, Timer, ShieldCheck, Coins } from 'lucide-react';
import { Link } from 'react-router-dom';
import AuctionCard from '../../components/AuctionCard';
import usePageTitle from '../../hooks/usePageTitle';
import { useData } from '../../context/DataContext';
import { effectiveStatus } from '../../utils/auction';
import { accentBtn, ghostBtn } from '../../utils/styles';

const icons = {
  electronics: Camera,
  watches: Gem,
  art: Palette,
  vehicles: Car,
  fashion: Shirt,
  home: Home,
};

const steps = [
  { title: 'Find a lot', body: 'Browse live and upcoming auctions. Every card shows the current bid, the increment, and the clock.' },
  { title: 'Bid in the open', body: 'A bid is accepted only when it meets the minimum. The history names the standing bidder.' },
  { title: 'Close on time', body: 'When the clock ends, the high bid stands. Bid Points record activity in this preview. They are not cash.' },
];

export default function HomePage() {
  usePageTitle('');
  const { categories, auctions } = useData();
  const live = auctions.filter((auction) => effectiveStatus(auction) === 'ACTIVE').slice(0, 3);

  return (
    <div className="space-y-14">
      <section className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-400">Timed auctions</p>
        <h1 className="wordmark mt-3 max-w-xl text-4xl leading-tight sm:text-5xl">
          Bid with a visible clock and a published increment.
        </h1>
        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
          WinTheBid is a marketplace for cameras, watches, art, vehicles, fashion, and design. Sellers set the rules. Buyers see every bid.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/auctions?status=ACTIVE" className={accentBtn}>Browse live auctions</Link>
          <Link to="/register" className="inline-flex items-center justify-center rounded-full border border-white/20 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/10">
            Start selling
          </Link>
        </div>
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-900">Shop by category</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const Icon = icons[category.id] || Gem;
            return (
              <li key={category.id}>
                <Link
                  to={`/auctions?category=${category.id}`}
                  className="flex h-full gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm hover:border-emerald-600"
                >
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span>
                    <span className="block font-semibold text-slate-900">{category.name}</span>
                    <span className="mt-1 block text-sm text-slate-600">{category.description}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <h2 className="text-xl font-semibold text-slate-900">Featured live auctions</h2>
          <Link to="/auctions" className="text-sm font-semibold text-emerald-700 hover:text-emerald-800">View all</Link>
        </div>
        {live.length === 0 ? (
          <p className="text-sm text-slate-600">No live lots right now.</p>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {live.map((auction) => (
              <li key={auction.id}>
                <AuctionCard auction={auction} />
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="text-xl font-semibold text-slate-900">How WinTheBid works</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Step {index + 1}</span>
              <h3 className="mt-2 font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{step.body}</p>
            </li>
          ))}
        </ol>
        <ul className="mt-4 grid gap-3 sm:grid-cols-3">
          {[
            [Timer, 'A live countdown on every lot'],
            [ShieldCheck, 'Sellers cannot bid on their own listings'],
            [Coins, 'Bid Points track activity, not a cash balance'],
          ].map(([Icon, label]) => (
            <li key={label} className="flex items-center gap-2 text-sm text-slate-700">
              <Icon className="h-4 w-4 text-amber-600" aria-hidden="true" />
              {label}
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-3xl bg-amber-50 px-6 py-8 ring-1 ring-amber-200 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">Bid Points</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">Earn points when a bid is accepted.</h2>
          <p className="mt-2 max-w-xl text-sm leading-6 text-slate-700">
            This preview credits 5 Bid Points for each successful bid and keeps a ledger on your profile. Points are a marketplace reward, not a payment method.
          </p>
        </div>
        <Link to="/register" className={`${ghostBtn} mt-4 shrink-0 sm:mt-0`}>Create an account</Link>
      </section>
    </div>
  );
}
