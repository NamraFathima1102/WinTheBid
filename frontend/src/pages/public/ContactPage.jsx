import { useState } from 'react';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import usePageTitle from '../../hooks/usePageTitle';
import { errorText, fieldClass, labelClass, primaryBtn } from '../../utils/styles';

const empty = { name: '', email: '', message: '' };

export default function ContactPage() {
  usePageTitle('Contact');
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState('');

  const set = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = (event) => {
    event.preventDefault();
    const next = {};
    if (form.name.trim().length < 2) next.name = 'Enter your name.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) next.email = 'Enter a valid email address.';
    if (form.message.trim().length < 12) next.message = 'Write at least a short sentence.';
    setErrors(next);
    if (Object.keys(next).length) {
      setSent('');
      return;
    }
    setSent(`Thanks, ${form.name.trim()}. We noted your message and will reply to ${form.email.trim()}.`);
    setForm(empty);
  };

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader
        eyebrow="Company"
        title="Contact"
        description="Questions about a lot, a bid, or selling. This form confirms in the page. It does not send mail in the preview."
      />
      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5" noValidate>
        {sent && <StatusAlert tone="success" title="Message received">{sent}</StatusAlert>}
        <label className="block">
          <span className={labelClass}>Name</span>
          <input className={fieldClass} value={form.name} onChange={set('name')} />
          {errors.name && <span className={errorText}>{errors.name}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Email</span>
          <input className={fieldClass} type="email" value={form.email} onChange={set('email')} />
          {errors.email && <span className={errorText}>{errors.email}</span>}
        </label>
        <label className="block">
          <span className={labelClass}>Message</span>
          <textarea className={`${fieldClass} min-h-32`} value={form.message} onChange={set('message')} />
          {errors.message && <span className={errorText}>{errors.message}</span>}
        </label>
        <button type="submit" className={primaryBtn}>Send message</button>
      </form>
    </div>
  );
}
