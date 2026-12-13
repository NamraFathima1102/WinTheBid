import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { cx } from '../utils/styles';

const tones = {
  success: {
    box: 'border-emerald-200 bg-emerald-50 text-emerald-950',
    icon: CircleCheck,
  },
  error: {
    box: 'border-red-200 bg-red-50 text-red-950',
    icon: CircleAlert,
  },
  warning: {
    box: 'border-amber-200 bg-amber-50 text-amber-950',
    icon: CircleAlert,
  },
  info: {
    box: 'border-slate-200 bg-white text-slate-800',
    icon: Info,
  },
};

export default function StatusAlert({ tone = 'info', title, children, onDismiss, role }) {
  const style = tones[tone] || tones.info;
  const Icon = style.icon;
  const liveRole = role || (tone === 'error' || tone === 'success' ? 'alert' : 'status');
  return (
    <div role={liveRole} className={cx('flex gap-3 rounded-2xl border px-4 py-3 text-sm', style.box)}>
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={title ? 'mt-1' : ''}>{children}</div>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="rounded-full p-1 hover:bg-black/5" aria-label="Dismiss message">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
