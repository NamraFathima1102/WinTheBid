import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import { fromLocalInput, toLocalInput } from '../utils/format';
import { errorText, fieldClass, ghostBtn, labelClass, primaryBtn } from '../utils/styles';
import LoadingSpinner from './LoadingSpinner';

function blank(categories) {
  const start = new Date(Date.now() + 60 * 60 * 1000);
  const end = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
  return {
    title: '',
    description: '',
    categoryId: categories[0]?.id || '',
    startingPrice: '',
    minIncrement: '',
    startTime: toLocalInput(start.toISOString()),
    endTime: toLocalInput(end.toISOString()),
    images: [],
  };
}

function fromAuction(auction) {
  return {
    title: auction.title,
    description: auction.description,
    categoryId: auction.categoryId,
    startingPrice: String(auction.startingPrice),
    minIncrement: String(auction.minIncrement),
    startTime: toLocalInput(auction.startTime),
    endTime: toLocalInput(auction.endTime),
    images: (auction.images || []).map((src, index) => ({ id: `existing-${index}`, src, name: `Image ${index + 1}` })),
  };
}

async function readFile(file) {
  const src = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.readAsDataURL(file);
  });
  return { id: `${file.name}-${file.size}-${Math.random().toString(36).slice(2)}`, src, name: file.name };
}

export default function AuctionForm({ categories, initial, submitLabel, onSubmit }) {
  const lockedPrices = Boolean(initial?.bids?.length);
  const [form, setForm] = useState(() => (initial ? fromAuction(initial) : blank(categories)));
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const onFiles = async (event) => {
    const files = [...event.target.files];
    event.target.value = '';
    setFormError('');
    if (form.images.length + files.length > 4) {
      setFormError('You can attach up to 4 images.');
      return;
    }
    const oversized = files.find((file) => file.size > 2 * 1024 * 1024);
    if (oversized) {
      setFormError(`${oversized.name} is larger than 2 MB.`);
      return;
    }
    if (files.some((file) => !file.type.startsWith('image/'))) {
      setFormError('Only image files can be attached.');
      return;
    }
    try {
      const next = [];
      for (const file of files) next.push(await readFile(file));
      setForm((current) => ({ ...current, images: [...current.images, ...next] }));
    } catch (error) {
      setFormError(error.message);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (form.title.trim().length < 4) nextErrors.title = 'Use at least 4 characters.';
    if (form.description.trim().length < 20) nextErrors.description = 'Describe the lot in at least 20 characters.';
    if (!form.categoryId) nextErrors.categoryId = 'Choose a category.';
    const price = Number(form.startingPrice);
    const increment = Number(form.minIncrement);
    if (!Number.isFinite(price) || price <= 0) nextErrors.startingPrice = 'Enter a starting price above zero.';
    if (!Number.isFinite(increment) || increment <= 0) nextErrors.minIncrement = 'Enter an increment above zero.';
    const startTime = fromLocalInput(form.startTime);
    const endTime = fromLocalInput(form.endTime);
    if (!startTime) nextErrors.startTime = 'Choose a start date and time.';
    if (!endTime) nextErrors.endTime = 'Choose an end date and time.';
    if (startTime && endTime && new Date(endTime) <= new Date(startTime)) {
      nextErrors.endTime = 'End time has to be after the start.';
    }
    if (endTime && new Date(endTime) <= new Date()) nextErrors.endTime = 'End time has to be in the future.';
    if (!form.images.length) nextErrors.images = 'Add at least one image.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 280));
    await onSubmit({
      title: form.title,
      description: form.description,
      categoryId: form.categoryId,
      startingPrice: price,
      minIncrement: increment,
      startTime,
      endTime,
      images: form.images.map((image) => image.src),
    });
    setSubmitting(false);
  };

  return (
    <form onSubmit={submit} className="space-y-4" noValidate>
      {formError && <p className={errorText} role="alert">{formError}</p>}
      <label className="block">
        <span className={labelClass}>Title</span>
        <input className={fieldClass} value={form.title} onChange={set('title')} required />
        {errors.title && <span className={errorText}>{errors.title}</span>}
      </label>
      <label className="block">
        <span className={labelClass}>Description</span>
        <textarea className={`${fieldClass} min-h-32`} value={form.description} onChange={set('description')} required />
        {errors.description && <span className={errorText}>{errors.description}</span>}
      </label>
      <label className="block">
        <span className={labelClass}>Category</span>
        <select className={fieldClass} value={form.categoryId} onChange={set('categoryId')}>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>{category.name}</option>
          ))}
        </select>
        {errors.categoryId && <span className={errorText}>{errors.categoryId}</span>}
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>Starting price (USD)</span>
          <input className={fieldClass} type="number" min="1" step="1" value={form.startingPrice} onChange={set('startingPrice')} disabled={lockedPrices} />
          {errors.startingPrice && <span className={errorText}>{errors.startingPrice}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Minimum increment (USD)</span>
          <input className={fieldClass} type="number" min="1" step="1" value={form.minIncrement} onChange={set('minIncrement')} disabled={lockedPrices} />
          {errors.minIncrement && <span className={errorText}>{errors.minIncrement}</span>}
        </label>
      </div>
      {lockedPrices && <p className="text-xs text-slate-500">Price and increment stay fixed after the first bid.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className={labelClass}>Starts</span>
          <input className={fieldClass} type="datetime-local" value={form.startTime} onChange={set('startTime')} />
          {errors.startTime && <span className={errorText}>{errors.startTime}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Ends</span>
          <input className={fieldClass} type="datetime-local" value={form.endTime} onChange={set('endTime')} />
          {errors.endTime && <span className={errorText}>{errors.endTime}</span>}
        </label>
      </div>
      <div>
        <span className={labelClass}>Images</span>
        <label className={`${ghostBtn} cursor-pointer`}>
          <ImagePlus className="h-4 w-4" aria-hidden="true" />
          Upload images
          <input type="file" accept="image/*" multiple className="sr-only" onChange={onFiles} />
        </label>
        {errors.images && <p className={errorText}>{errors.images}</p>}
        {form.images.length > 0 && (
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {form.images.map((image) => (
              <li key={image.id} className="relative overflow-hidden rounded-xl bg-slate-100">
                <img src={image.src} alt={image.name} className="aspect-square w-full object-cover" />
                <button
                  type="button"
                  className="absolute right-1 top-1 rounded-full bg-white p-1 shadow"
                  aria-label={`Remove ${image.name}`}
                  onClick={() => setForm((current) => ({ ...current, images: current.images.filter((item) => item.id !== image.id) }))}
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <button type="submit" className={primaryBtn} disabled={submitting}>
        {submitting ? <LoadingSpinner label="Saving" className="text-white" /> : submitLabel}
      </button>
    </form>
  );
}
