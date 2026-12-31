import { useEffect, useState } from 'react';
import { targetsApi } from '../../api/index.js';
import { errorMessage } from '../../api/http.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import MonthStepper from '../../components/ui/MonthStepper.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { formatMonth, monthOf, todayKey } from '../../utils/dates.js';
import { formatPoints } from '../../utils/format.js';

const toDraft = (rows) =>
  Object.fromEntries(rows.map((row) => [row.outletId, { dailyTarget: String(row.dailyTarget), monthlyTarget: String(row.monthlyTarget) }]));

const asNumber = (text) => Math.max(0, Number(text) || 0);

export default function TargetsPage() {
  const toast = useToast();
  const [month, setMonth] = useState(monthOf(todayKey()));
  const targets = useFetch(() => targetsApi.list(month), [month]);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);

  // Start the inputs from whatever the server has for this month.
  useEffect(() => {
    if (targets.data) setDraft(toDraft(targets.data));
  }, [targets.data]);

  const rows = targets.data || [];
  const changedRows = rows.filter((row) => {
    const values = draft[row.outletId];
    return values && (asNumber(values.dailyTarget) !== row.dailyTarget || asNumber(values.monthlyTarget) !== row.monthlyTarget);
  });

  const setValue = (outletId, field) => (event) =>
    setDraft((current) => ({ ...current, [outletId]: { ...current[outletId], [field]: event.target.value } }));

  const totalOf = (field) => rows.reduce((sum, row) => sum + asNumber(draft[row.outletId]?.[field] ?? row[field]), 0);

  const handleSave = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await targetsApi.save(
        month,
        changedRows.map((row) => ({
          outletId: row.outletId,
          dailyTarget: asNumber(draft[row.outletId].dailyTarget),
          monthlyTarget: asNumber(draft[row.outletId].monthlyTarget),
        }))
      );
      toast.success(`Targets saved for ${formatMonth(month)}`);
      targets.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (row) => {
    try {
      await targetsApi.reset(month, row.outletId);
      toast.success(`${row.name} is back on its default targets`);
      targets.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <PageHeader
        title="Targets"
        description={`Target points for ${formatMonth(month)}. These appear in the day and month reports.`}
      >
        <MonthStepper value={month} onChange={setMonth} allowFuture />
      </PageHeader>

      {targets.error && <ErrorNotice message={targets.error} onRetry={targets.reload} />}
      {!targets.error && !targets.ready && <Loading />}

      {targets.ready && rows.length === 0 && (
        <Panel>
          <EmptyState title="No active outlets" action={<Button variant="primary" to="/outlets">Open outlets</Button>}>
            Targets are set per outlet. Add or activate an outlet first.
          </EmptyState>
        </Panel>
      )}

      {targets.ready && rows.length > 0 && (
        <form onSubmit={handleSave}>
          <Panel flush>
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Outlet</th>
                    <th className="num">Daily target (points)</th>
                    <th className="num">Monthly target (points)</th>
                    <th>Target comes from</th>
                    <th>
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.outletId}>
                      <th scope="row">
                        {row.name}
                        {row.code && <span className="table__note">{row.code}</span>}
                      </th>
                      <td className="num">
                        <input
                          className="input input--num"
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          aria-label={`Daily target for ${row.name}`}
                          value={draft[row.outletId]?.dailyTarget ?? ''}
                          onChange={setValue(row.outletId, 'dailyTarget')}
                        />
                      </td>
                      <td className="num">
                        <input
                          className="input input--num"
                          type="number"
                          min="0"
                          step="any"
                          inputMode="decimal"
                          aria-label={`Monthly target for ${row.name}`}
                          value={draft[row.outletId]?.monthlyTarget ?? ''}
                          onChange={setValue(row.outletId, 'monthlyTarget')}
                        />
                      </td>
                      <td>
                        {row.source === 'month' ? <Badge tone="good">Set for this month</Badge> : <Badge>Outlet default</Badge>}
                      </td>
                      <td>
                        {row.source === 'month' && (
                          <div className="row row--end">
                            <Button
                              size="sm"
                              variant="ghost"
                              title={`Default: ${formatPoints(row.defaultDailyTarget)} a day, ${formatPoints(row.defaultMonthlyTarget)} a month`}
                              onClick={() => handleReset(row)}
                            >
                              Use default
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">All outlets</th>
                    <td className="num">{formatPoints(totalOf('dailyTarget'))}</td>
                    <td className="num">{formatPoints(totalOf('monthlyTarget'))}</td>
                    <td />
                    <td />
                  </tr>
                </tfoot>
              </table>
            </div>
            <div className="panel__foot">
              <p className="muted">
                {changedRows.length === 0
                  ? 'Change a target to save it for this month only.'
                  : `${changedRows.length} ${changedRows.length === 1 ? 'outlet' : 'outlets'} changed.`}
              </p>
              <Button type="submit" variant="primary" icon="check" busy={saving} disabled={changedRows.length === 0}>
                Save targets
              </Button>
            </div>
          </Panel>
        </form>
      )}

      <p className="page-note">
        A target saved here applies to {formatMonth(month)} only. Outlets without one use the default targets from the Outlets page.
      </p>
    </>
  );
}
