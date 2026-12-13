import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import PageHeader from '../../components/PageHeader';
import usePageTitle from '../../hooks/usePageTitle';
import { cx } from '../../utils/styles';

const items = [
  {
    q: 'When is a bid accepted?',
    a: 'Only while the auction is live, from someone other than the seller, and at or above the current minimum. The minimum is the starting price, or the high bid plus the published increment.',
  },
  {
    q: 'Can I bid on my own listing?',
    a: 'No. The bid form stays closed on lots you are selling, including when you are signed in as the sample seller.',
  },
  {
    q: 'What are Bid Points?',
    a: 'A preview reward. A successful bid adds 5 points and a line on your ledger. Points are not a wallet and cannot pay for a lot.',
  },
  {
    q: 'What happens when the clock ends?',
    a: 'The auction moves to ended. The high bidder is the winner if their bid is the standing one. You can review won and lost lots from your account.',
  },
  {
    q: 'Why does the catalog reset?',
    a: 'Listings, bids, and accounts in this phase are held in memory. Refreshing the browser restores the sample catalog until the Spring Boot API is connected.',
  },
  {
    q: 'How do I try the admin console?',
    a: 'Use Demo Admin on the login page, or the role switcher in the corner. Administrators can review users, auctions, categories, and platform totals.',
  },
];

export default function FaqPage() {
  usePageTitle('FAQ');
  const [open, setOpen] = useState(0);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        eyebrow="Help"
        title="Frequently asked questions"
        description="How bidding, Bid Points, and this preview behave."
      />
      <div className="divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-white">
        {items.map((item, index) => {
          const expanded = open === index;
          return (
            <div key={item.q}>
              <button
                type="button"
                className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? -1 : index)}
              >
                <span className="font-semibold text-slate-900">{item.q}</span>
                <ChevronDown className={cx('h-4 w-4 shrink-0 text-slate-500 transition', expanded && 'rotate-180')} aria-hidden="true" />
              </button>
              {expanded && <p className="px-4 pb-4 text-sm leading-6 text-slate-600">{item.a}</p>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
