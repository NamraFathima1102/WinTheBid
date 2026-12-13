import { Link } from 'react-router-dom';
import PageHeader from '../../components/PageHeader';
import usePageTitle from '../../hooks/usePageTitle';
import { accentBtn } from '../../utils/styles';

const points = [
  { title: 'One catalog', body: 'Buyers and sellers share the same auction record. Status, price, and history come from the same listing.' },
  { title: 'Rules on the server', body: 'The client shows the clock and the minimum bid. Accepting a bid, closing a lot, and naming a winner stay with the API when it is connected.' },
  { title: 'A preview you can click', body: 'Until that API is live, the catalog, bids, and Bid Points ledger live in memory and reset when you refresh.' },
];

export default function AboutPage() {
  usePageTitle('About');
  return (
    <div>
      <PageHeader
        eyebrow="Company"
        title="About WinTheBid"
        description="WinTheBid is a full-stack online auction platform for timed listings. This site is the buyer and seller client."
      />
      <div className="grid gap-4 md:grid-cols-3">
        {points.map((point) => (
          <article key={point.title} className="rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-slate-900">{point.title}</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">{point.body}</p>
          </article>
        ))}
      </div>
      <section className="mt-8 rounded-3xl bg-slate-900 px-6 py-8 text-white">
        <h2 className="text-2xl font-semibold">Built as two applications</h2>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-300">
          React handles the catalog, forms, and account screens. Spring Boot will own authentication, bid validation, and MySQL. The two sides meet over HTTP and do not share source files.
        </p>
        <Link to="/auctions" className={`${accentBtn} mt-5`}>See the catalog</Link>
      </section>
    </div>
  );
}
