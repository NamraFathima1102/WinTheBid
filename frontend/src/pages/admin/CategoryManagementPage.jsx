import { useState } from 'react';
import ConfirmDialog from '../../components/ConfirmDialog';
import Modal from '../../components/Modal';
import PageHeader from '../../components/PageHeader';
import StatusAlert from '../../components/StatusAlert';
import { useData } from '../../context/DataContext';
import usePageTitle from '../../hooks/usePageTitle';
import { errorText, fieldClass, ghostBtn, labelClass, primaryBtn } from '../../utils/styles';

const blank = { name: '', description: '' };

export default function CategoryManagementPage() {
  usePageTitle('Categories');
  const { categories, auctions, addCategory, updateCategory, deleteCategory } = useData();
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [pendingDelete, setPendingDelete] = useState(null);

  const openCreate = () => {
    setEditing('new');
    setForm(blank);
    setError('');
  };

  const openEdit = (category) => {
    setEditing(category.id);
    setForm({ name: category.name, description: category.description || '' });
    setError('');
  };

  const save = () => {
    const result = editing === 'new' ? addCategory(form) : updateCategory(editing, form);
    if (!result.ok) {
      setError(result.message);
      return;
    }
    setNotice(editing === 'new' ? 'Category added.' : 'Category updated.');
    setEditing(null);
  };

  const remove = () => {
    const result = deleteCategory(pendingDelete.id);
    setNotice(result.ok ? `${pendingDelete.name} was deleted.` : result.message);
    setPendingDelete(null);
  };

  return (
    <div>
      <PageHeader
        eyebrow="Admin"
        title="Categories"
        description="Add, rename, or delete a category. A category with listings cannot be deleted."
        actions={<button type="button" className={primaryBtn} onClick={openCreate}>Add category</button>}
      />
      {notice && (
        <div className="mb-4">
          <StatusAlert tone={notice.includes('first') || notice.includes('already') ? 'warning' : 'success'} onDismiss={() => setNotice('')}>
            {notice}
          </StatusAlert>
        </div>
      )}
      <ul className="grid gap-3 md:grid-cols-2">
        {categories.map((category) => {
          const count = auctions.filter((auction) => auction.categoryId === category.id).length;
          return (
            <li key={category.id} className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="font-semibold text-slate-900">{category.name}</h2>
              <p className="mt-1 text-sm text-slate-600">{category.description}</p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{count} listing{count === 1 ? '' : 's'}</p>
              <div className="mt-3 flex gap-2">
                <button type="button" className={ghostBtn} onClick={() => openEdit(category)}>Edit</button>
                <button type="button" className={ghostBtn} onClick={() => setPendingDelete(category)}>Delete</button>
              </div>
            </li>
          );
        })}
      </ul>
      <Modal
        open={Boolean(editing)}
        title={editing === 'new' ? 'Add category' : 'Edit category'}
        onClose={() => setEditing(null)}
        footer={
          <>
            <button type="button" className={ghostBtn} onClick={() => setEditing(null)}>Close</button>
            <button type="button" className={primaryBtn} onClick={save}>Save</button>
          </>
        }
      >
        <div className="space-y-3">
          {error && <p className={errorText}>{error}</p>}
          <label className="block">
            <span className={labelClass}>Name</span>
            <input className={fieldClass} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
          </label>
          <label className="block">
            <span className={labelClass}>Description</span>
            <textarea className={`${fieldClass} min-h-24`} value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
          </label>
        </div>
      </Modal>
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete this category?"
        message={pendingDelete ? `${pendingDelete.name} will be removed if no listings use it.` : ''}
        confirmLabel="Delete"
        onConfirm={remove}
        onClose={() => setPendingDelete(null)}
      />
    </div>
  );
}
