import { useRef, useState } from 'react';
import { productsApi } from '../../api/index.js';
import { errorMessage } from '../../api/http.js';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export const UNIT_OPTIONS = [
  { value: 'L', label: 'Litres (L)' },
  { value: 'Kg', label: 'Kilograms (Kg)' },
  { value: 'Nos', label: 'Numbers (Nos)' },
];

const blankPack = (rowId) => ({ rowId, size: '', points: '' });

/** Create a product, or edit one: its name, colour and the points for each pack size. */
export default function ProductFormModal({ product, nextSortOrder, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !product;
  const rowCounter = useRef(0);
  const newRowId = () => `row-${rowCounter.current++}`;

  const [form, setForm] = useState(() => ({
    name: product?.name || '',
    unit: product?.unit || 'L',
    color: product?.color || '#1F9C94',
    sortOrder: String(product?.sortOrder ?? nextSortOrder),
    isActive: product?.isActive ?? true,
  }));
  const [packs, setPacks] = useState(() =>
    product
      ? product.packs.map((pack) => ({ rowId: newRowId(), _id: pack._id, size: String(pack.size), points: String(pack.points) }))
      : [blankPack(newRowId())]
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));
  const setPack = (rowId, field) => (event) =>
    setPacks((current) => current.map((pack) => (pack.rowId === rowId ? { ...pack, [field]: event.target.value } : pack)));

  const validate = () => {
    if (!form.name.trim()) return 'Enter the product name.';
    if (packs.length === 0) return 'Add at least one pack size.';
    for (const pack of packs) {
      if (!(Number(pack.size) > 0)) return 'Every pack needs a size greater than 0.';
      if (pack.points === '' || !(Number(pack.points) >= 0)) return 'Every pack needs its points (0 or more).';
    }
    const sizes = packs.map((pack) => Number(pack.size));
    if (new Set(sizes).size !== sizes.length) return 'Two packs have the same size.';
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const problem = validate();
    if (problem) {
      setError(problem);
      return;
    }

    setSaving(true);
    setError('');
    const payload = {
      name: form.name.trim(),
      unit: form.unit,
      color: form.color,
      sortOrder: Math.max(0, Math.round(Number(form.sortOrder) || 0)),
      isActive: form.isActive,
      packs: packs.map((pack) => ({
        ...(pack._id ? { _id: pack._id } : {}),
        size: Number(pack.size),
        points: Number(pack.points),
      })),
    };

    try {
      if (isNew) await productsApi.create(payload);
      else await productsApi.update(product._id, payload);
      toast.success(isNew ? `${payload.name} added` : `${payload.name} saved`);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    setError('');
    try {
      await productsApi.remove(product._id);
      toast.success(`${product.name} deleted`);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setConfirmDelete(false);
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isNew ? 'Add a product' : `Edit ${product.name}`}
      onClose={onClose}
      footer={
        <>
          {!isNew &&
            (confirmDelete ? (
              <Button variant="danger" busy={saving} onClick={handleDelete} className="modal__foot-start">
                Yes, delete this product
              </Button>
            ) : (
              <Button variant="ghost" icon="trash" onClick={() => setConfirmDelete(true)} className="modal__foot-start">
                Delete
              </Button>
            ))}
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="product-form" busy={saving}>
            {isNew ? 'Add product' : 'Save product'}
          </Button>
        </>
      }
    >
      <form id="product-form" className="form" onSubmit={handleSubmit} noValidate>
        <div className="form__grid">
          <Field label="Product name" className="form__wide" hint="Interior and exterior versions are separate products, for example Gold Interior.">
            {(id) => <input id={id} className="input" value={form.name} onChange={set('name')} maxLength={80} autoFocus required />}
          </Field>
          <Field label="Sold by">
            {(id) => (
              <select id={id} className="input" value={form.unit} onChange={set('unit')}>
                {UNIT_OPTIONS.map((unit) => (
                  <option key={unit.value} value={unit.value}>
                    {unit.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label="Colour" hint="Used on the entry sheet and in charts">
            {(id) => <input id={id} className="input input--color" type="color" value={form.color} onChange={set('color')} />}
          </Field>
          <Field label="Position in lists" hint="Lower numbers come first">
            {(id) => <input id={id} className="input" type="number" min="0" step="1" value={form.sortOrder} onChange={set('sortOrder')} />}
          </Field>
          <label className="check form__check">
            <input
              type="checkbox"
              checked={form.isActive}
              onChange={(event) => setForm((current) => ({ ...current, isActive: event.target.checked }))}
            />
            <span>Active (shown on the entry sheet)</span>
          </label>
        </div>

        <fieldset className="packs">
          <legend className="packs__legend">Pack sizes and points</legend>
          <div className="packs__head" aria-hidden="true">
            <span>Pack size ({form.unit})</span>
            <span>Points per pack</span>
            <span />
          </div>
          {packs.map((pack, index) => (
            <div className="packs__row" key={pack.rowId}>
              <input
                className="input"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                aria-label={`Pack ${index + 1} size in ${form.unit}`}
                placeholder="20"
                value={pack.size}
                onChange={setPack(pack.rowId, 'size')}
              />
              <input
                className="input"
                type="number"
                min="0"
                step="any"
                inputMode="decimal"
                aria-label={`Pack ${index + 1} points`}
                placeholder="50"
                value={pack.points}
                onChange={setPack(pack.rowId, 'points')}
              />
              <Button
                variant="ghost"
                size="sm"
                icon="trash"
                aria-label={`Remove pack ${index + 1}`}
                disabled={packs.length === 1}
                onClick={() => setPacks((current) => current.filter((item) => item.rowId !== pack.rowId))}
              />
            </div>
          ))}
          <Button size="sm" icon="plus" onClick={() => setPacks((current) => [...current, blankPack(newRowId())])}>
            Add pack size
          </Button>
        </fieldset>

        {!isNew && (
          <p className="field__hint">
            New points apply to entries saved from now on. Entries already submitted keep the points they were saved with.
          </p>
        )}

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
