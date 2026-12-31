import { useState } from 'react';
import { outletsApi } from '../../api/index.js';
import { errorMessage } from '../../api/http.js';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const EMPTY = { name: '', code: '', location: '', contactPerson: '', phone: '', dailyTarget: '', monthlyTarget: '', isActive: true };

/** Turns the form's text values into what the API expects. */
export function toOutletPayload(form) {
  return {
    name: form.name.trim(),
    code: (form.code || '').trim(),
    location: (form.location || '').trim(),
    contactPerson: (form.contactPerson || '').trim(),
    phone: (form.phone || '').trim(),
    dailyTarget: Number(form.dailyTarget) || 0,
    monthlyTarget: Number(form.monthlyTarget) || 0,
    isActive: form.isActive !== false,
  };
}

/** Create a new outlet, or edit the one passed in. */
export default function OutletFormModal({ outlet, onClose, onSaved }) {
  const toast = useToast();
  const isNew = !outlet;
  const [form, setForm] = useState(() =>
    outlet ? { ...EMPTY, ...outlet, dailyTarget: String(outlet.dailyTarget ?? ''), monthlyTarget: String(outlet.monthlyTarget ?? '') } : EMPTY
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const set = (field) => (event) => setForm((current) => ({ ...current, [field]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!form.name.trim()) {
      setError('Enter the outlet name.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = toOutletPayload(form);
      if (isNew) await outletsApi.create(payload);
      else await outletsApi.update(outlet._id, payload);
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
      await outletsApi.remove(outlet._id);
      toast.success(`${outlet.name} deleted`);
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setConfirmDelete(false);
      setSaving(false);
    }
  };

  return (
    <Modal
      title={isNew ? 'Add an outlet' : `Edit ${outlet.name}`}
      onClose={onClose}
      footer={
        <>
          {!isNew &&
            (confirmDelete ? (
              <Button variant="danger" busy={saving} onClick={handleDelete} className="modal__foot-start">
                Yes, delete this outlet
              </Button>
            ) : (
              <Button variant="ghost" icon="trash" onClick={() => setConfirmDelete(true)} className="modal__foot-start">
                Delete
              </Button>
            ))}
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="outlet-form" busy={saving}>
            {isNew ? 'Add outlet' : 'Save outlet'}
          </Button>
        </>
      }
    >
      <form id="outlet-form" className="form" onSubmit={handleSubmit} noValidate>
        <div className="form__grid">
          <Field label="Outlet name" className="form__wide">
            {(id) => <input id={id} className="input" value={form.name} onChange={set('name')} maxLength={80} autoFocus required />}
          </Field>
          <Field label="Short code" hint="Optional, for example KTM-01">
            {(id) => <input id={id} className="input" value={form.code || ''} onChange={set('code')} maxLength={20} />}
          </Field>
          <Field label="Location">
            {(id) => <input id={id} className="input" value={form.location || ''} onChange={set('location')} maxLength={120} />}
          </Field>
          <Field label="Contact person">
            {(id) => <input id={id} className="input" value={form.contactPerson || ''} onChange={set('contactPerson')} maxLength={80} />}
          </Field>
          <Field label="Phone">
            {(id) => <input id={id} className="input" type="tel" value={form.phone || ''} onChange={set('phone')} maxLength={20} />}
          </Field>
          <Field label="Daily target (points)" hint="Used unless a month has its own target">
            {(id) => (
              <input id={id} className="input" type="number" min="0" step="any" inputMode="decimal" value={form.dailyTarget} onChange={set('dailyTarget')} />
            )}
          </Field>
          <Field label="Monthly target (points)" hint="Used unless a month has its own target">
            {(id) => (
              <input id={id} className="input" type="number" min="0" step="any" inputMode="decimal" value={form.monthlyTarget} onChange={set('monthlyTarget')} />
            )}
          </Field>
        </div>

        {error && (
          <p className="notice notice--error" role="alert">
            {error}
          </p>
        )}
      </form>
    </Modal>
  );
}
