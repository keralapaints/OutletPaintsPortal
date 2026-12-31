import { useMemo, useState } from 'react';
import { entriesApi } from '../../api/index.js';
import { errorMessage } from '../../api/http.js';
import AnimatedNumber from '../../components/ui/AnimatedNumber.jsx';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Modal from '../../components/ui/Modal.jsx';
import StrokeProgress from '../../components/ui/StrokeProgress.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { formatDate } from '../../utils/dates.js';
import { formatMoney, formatPercent, formatPoints } from '../../utils/format.js';
import ProductChip from './ProductChip.jsx';
import { buildGroups, computeTotals, hasOutdatedRates, initialQuantities, toLines } from './entryMath.js';

/**
 * The quantity sheet for one outlet on one day.
 * The parent gives this a `key` per outlet, date and saved version, so the form
 * always starts from the saved entry.
 */
export default function EntryForm({ outlet, date, products, entry, pointValue, onSaved, onDeleted }) {
  const toast = useToast();
  const groups = useMemo(() => buildGroups(products, entry), [products, entry]);
  const outdated = useMemo(() => hasOutdatedRates(groups), [groups]);

  const [quantities, setQuantities] = useState(() => initialQuantities(groups));
  const [notes, setNotes] = useState(entry?.notes || '');
  const [refreshRates, setRefreshRates] = useState(false);
  const [saving, setSaving] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const totals = computeTotals(groups, quantities, refreshRates);
  const target = outlet.dailyTarget;
  const achievement = target > 0 ? (totals.totalPoints / target) * 100 : null;

  const changeQuantity = (key, raw) => {
    const digits = String(raw).replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 5);
    setQuantities((current) => ({ ...current, [key]: digits }));
  };

  const stepQuantity = (key, delta) => {
    setQuantities((current) => {
      const next = Math.max(0, (Number.parseInt(current[key], 10) || 0) + delta);
      return { ...current, [key]: next ? String(next) : '' };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await entriesApi.save({
        outletId: outlet.outletId,
        date,
        lines: toLines(groups, quantities),
        notes,
        refreshRates,
      });
      toast.success(entry ? `Points updated for ${outlet.name}` : `Points submitted for ${outlet.name}`);
      onSaved();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await entriesApi.remove(entry._id);
      toast.success(`Points deleted for ${outlet.name}`);
      setConfirmingDelete(false);
      onDeleted();
    } catch (err) {
      toast.error(errorMessage(err));
      setDeleting(false);
    }
  };

  return (
    <form className="entry-form" onSubmit={handleSubmit}>
      {outdated && (
        <div className="notice notice--warn">
          <p>Points for some products have changed since this entry was saved. It is still using the points it was saved with.</p>
          <label className="check">
            <input type="checkbox" checked={refreshRates} onChange={(event) => setRefreshRates(event.target.checked)} />
            <span>Recalculate with today's points</span>
          </label>
        </div>
      )}

      <div className="chipgrid">
        {groups.map((group) => (
          <ProductChip
            key={group.productId}
            group={group}
            quantities={quantities}
            groupPoints={totals.pointsByGroup[group.productId] || 0}
            refreshRates={refreshRates}
            onChange={changeQuantity}
            onStep={stepQuantity}
          />
        ))}
      </div>

      <Field label="Note" hint="Optional. Shown with this outlet in the day report.">
        {(id) => (
          <textarea
            id={id}
            className="input textarea"
            rows={2}
            maxLength={500}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
          />
        )}
      </Field>

      <div className="summary-bar">
        <div className="summary-bar__figures">
          <div className="summary-bar__total">
             <span className="summary-bar__number">
              <AnimatedNumber value={totals.totalPoints} />
            </span>
            <span className="summary-bar__unit">
              points{target > 0 && `, ${formatPercent(achievement)} of target`}
            </span>
          </div>
          <p className="summary-bar__meta">
            {totals.totalPacks} {totals.totalPacks === 1 ? 'pack' : 'packs'}
            {pointValue > 0 && `, worth ${formatMoney(totals.totalPoints * pointValue)}`}
            {target > 0 ? `. Daily target ${formatPoints(target)} points` : '. No daily target set for this outlet'}
          </p>
          <StrokeProgress value={totals.totalPoints} target={target} size="sm" label="Progress towards the daily target" />
        </div>

        <div className="summary-bar__actions">
          {entry && (
            <Button variant="ghost" icon="trash" aria-label="Delete this entry" onClick={() => setConfirmingDelete(true)}>
              Delete
            </Button>
          )}
          <Button type="submit" variant="primary" icon="check" busy={saving}>
            {entry ? 'Update points' : 'Submit points'}
          </Button>
        </div>
      </div>

      {confirmingDelete && (
        <Modal
          title="Delete these points?"
          onClose={() => setConfirmingDelete(false)}
          footer={
            <>
              <Button onClick={() => setConfirmingDelete(false)}>Keep points</Button>
              <Button variant="danger" busy={deleting} onClick={handleDelete}>
                Delete points
              </Button>
            </>
          }
        >
          <p>
            This removes {outlet.name}'s points for {formatDate(date)} from every report. It cannot be undone, but you can enter
            them again.
          </p>
        </Modal>
      )}
    </form>
  );
}
