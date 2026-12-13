import { SlidersHorizontal } from 'lucide-react';
import { fieldClass, ghostBtn, labelClass } from '../utils/styles';

export default function SearchAndFilters({ value, onChange, categories }) {
  const set = (key) => (event) => onChange({ [key]: event.target.value });
  const dirty = Boolean(value.q || value.category || value.status || value.min || value.max || (value.sort && value.sort !== 'ending'));

  return (
    <form
      className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
      onSubmit={(event) => event.preventDefault()}
      aria-label="Filter auctions"
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-900">
        <SlidersHorizontal className="h-4 w-4 text-emerald-600" aria-hidden="true" />
        Search and filters
      </div>
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        <label className="md:col-span-2">
          <span className={labelClass}>Keyword</span>
          <input
            className={fieldClass}
            value={value.q}
            onChange={set('q')}
            placeholder="Title, seller, or description"
            type="search"
          />
        </label>
        <label>
          <span className={labelClass}>Category</span>
          <select className={fieldClass} value={value.category} onChange={set('category')}>
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>{category.name}</option>
            ))}
          </select>
        </label>
        <label>
          <span className={labelClass}>Status</span>
          <select className={fieldClass} value={value.status} onChange={set('status')}>
            <option value="">Any status</option>
            <option value="ACTIVE">Live</option>
            <option value="UPCOMING">Upcoming</option>
            <option value="ENDED">Ended</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
        <label>
          <span className={labelClass}>Minimum price</span>
          <input className={fieldClass} value={value.min} onChange={set('min')} inputMode="decimal" type="number" min="0" placeholder="0" />
        </label>
        <label>
          <span className={labelClass}>Maximum price</span>
          <input className={fieldClass} value={value.max} onChange={set('max')} inputMode="decimal" type="number" min="0" placeholder="Any" />
        </label>
        <label>
          <span className={labelClass}>Sort by</span>
          <select className={fieldClass} value={value.sort || 'ending'} onChange={set('sort')}>
            <option value="ending">Ending soon</option>
            <option value="newest">Newest</option>
            <option value="price-asc">Price, low to high</option>
            <option value="price-desc">Price, high to low</option>
            <option value="bids">Most bids</option>
          </select>
        </label>
        <div className="flex items-end">
          <button
            type="button"
            className={ghostBtn}
            disabled={!dirty}
            onClick={() => onChange({ q: '', category: '', status: '', min: '', max: '', sort: 'ending' })}
          >
            Reset
          </button>
        </div>
      </div>
    </form>
  );
}
