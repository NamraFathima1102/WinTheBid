import { Link } from 'react-router-dom';

export function GavelMark({ className = 'h-9 w-9' }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="11" fill="#0F172A" />
      <rect x="8" y="28" width="24" height="3" rx="1.5" fill="#059669" />
      <g transform="rotate(-40 20 16)">
        <rect x="10" y="12" width="20" height="7.5" rx="2.2" fill="#D97706" />
        <rect x="18.2" y="18" width="3.6" height="11" rx="1.2" fill="#F8FAFC" />
      </g>
    </svg>
  );
}

export default function BrandLogo({ tone = 'dark', compact = false, to = '/' }) {
  const word = tone === 'light' ? 'text-white' : 'text-slate-900';
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 rounded-lg" aria-label="WinTheBid home">
      <GavelMark />
      {!compact && (
        <span className={`wordmark text-xl leading-none tracking-tight ${word}`}>
          WinThe<span className="text-emerald-600">Bid</span>
        </span>
      )}
    </Link>
  );
}
