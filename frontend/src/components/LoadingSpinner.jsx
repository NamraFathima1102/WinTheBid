import { cx } from '../utils/styles';

export default function LoadingSpinner({ label = 'Loading', className = '' }) {
  return (
    <span role="status" className={cx('inline-flex items-center gap-2 text-sm text-slate-600', className)}>
      <svg className="h-4 w-4 animate-spin text-emerald-600" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.25" strokeWidth="3" />
        <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
      </svg>
      <span>{label}</span>
    </span>
  );
}
