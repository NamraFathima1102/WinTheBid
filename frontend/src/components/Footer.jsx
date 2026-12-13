import { Link } from 'react-router-dom';
import { getApiBaseUrl } from '../services/api';
import BrandLogo from './BrandLogo';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white pb-24">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <BrandLogo />
          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">
            Timed auctions with a published increment, a visible clock, and a record of every bid. This preview keeps that record in your browser.
          </p>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Marketplace</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link className="hover:text-slate-900" to="/auctions">Browse auctions</Link></li>
            <li><Link className="hover:text-slate-900" to="/auctions?status=ACTIVE">Live now</Link></li>
            <li><Link className="hover:text-slate-900" to="/register">Sell an item</Link></li>
            <li><Link className="hover:text-slate-900" to="/faq">Bidding FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-semibold text-slate-900">Company</h2>
          <ul className="mt-3 space-y-2 text-sm text-slate-600">
            <li><Link className="hover:text-slate-900" to="/about">About</Link></li>
            <li><Link className="hover:text-slate-900" to="/contact">Contact</Link></li>
            <li><Link className="hover:text-slate-900" to="/faq">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-4 text-xs text-slate-500 sm:px-6">
        <p>© {new Date().getFullYear()} WinTheBid. Session data resets on refresh.</p>
        <p>API base {getApiBaseUrl()}</p>
      </div>
    </footer>
  );
}
