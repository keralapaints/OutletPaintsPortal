import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { entriesApi, productsApi, reportsApi } from '../../api/index.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DateStepper from '../../components/ui/DateStepper.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { formatLongDate, isDateKey, todayKey } from '../../utils/dates.js';
import { formatPoints } from '../../utils/format.js';
import EntryForm from './EntryForm.jsx';
import OutletPicker from './OutletPicker.jsx';

export default function DailyEntryPage() {
  const [params, setParams] = useSearchParams();
  const today = todayKey();
  const dateParam = params.get('date');
  const date = isDateKey(dateParam) && dateParam <= today ? dateParam : today;
  const outletParam = params.get('outlet');

  const products = useFetch(() => productsApi.list(), []);
  // The day report doubles as the outlet list: it already has each outlet's status and target.
  const day = useFetch(() => reportsApi.daily(date), [date]);

  const outlets = day.data?.outlets || [];
  const selected =
    outlets.find((outlet) => outlet.outletId === outletParam) || outlets.find((outlet) => !outlet.submitted) || outlets[0] || null;
  const selectedId = selected?.outletId || '';

  const entry = useFetch(() => entriesApi.lookup(selectedId, date), [selectedId, date], { enabled: Boolean(selectedId) });

  // Pin the automatically chosen outlet in the address bar, so saving does not jump to another one.
  useEffect(() => {
    if (selectedId && selectedId !== outletParam) {
      setParams({ date, outlet: selectedId }, { replace: true });
    }
  }, [selectedId, outletParam, date, setParams]);

  const goTo = (nextDate, nextOutlet) => {
    const next = { date: nextDate };
    if (nextOutlet) next.outlet = nextOutlet;
    setParams(next);
  };

  const refresh = () => {
    day.reload();
    entry.reload();
  };

  const totals = day.data?.totals;
  const nextPending = outlets.find((outlet) => !outlet.submitted && outlet.outletId !== selectedId);
  const error = products.error || day.error;

  return (
    <>
      <PageHeader title="Enter points" description={formatLongDate(date)}>
        <DateStepper value={date} onChange={(nextDate) => goTo(nextDate, selectedId)} />
      </PageHeader>

      {error && <ErrorNotice message={error} onRetry={() => (products.error ? products.reload() : day.reload())} />}
      {!error && (!day.ready || !products.ready) && <Loading />}

      {day.ready && products.ready && outlets.length === 0 && (
        <Panel>
          <EmptyState title="Add an outlet to start" action={<Button variant="primary" icon="plus" to="/outlets">Add an outlet</Button>}>
            Points are entered outlet by outlet. Create your factory outlets first, then come back here.
          </EmptyState>
        </Panel>
      )}

      {day.ready && products.ready && selected && (
        <div className="entry-layout">
          <aside className="entry-layout__side">
            <Panel flush>
              <div className="daystatus">
                <p className="daystatus__count">
                  {totals.submittedCount} of {totals.outletCount} outlets submitted
                </p>
                <p className="daystatus__points">{formatPoints(totals.totalPoints)} points so far</p>
              </div>
              <OutletPicker outlets={outlets} selectedId={selectedId} onSelect={(id) => goTo(date, id)} />
              <div className="daystatus__foot">
                <Button size="sm" icon="day" to={`/reports/daily?date=${date}`}>
                  View day report
                </Button>
              </div>
            </Panel>
          </aside>

          <div className="entry-layout__main">
            <Panel
              title={selected.name}
              description={
                selected.dailyTarget > 0 ? `Daily target: ${formatPoints(selected.dailyTarget)} points` : 'No daily target set'
              }
              actions={<Badge tone={selected.submitted ? 'good' : 'neutral'}>{selected.submitted ? 'Submitted' : 'Not submitted'}</Badge>}
            >
              {entry.error && <ErrorNotice message={entry.error} onRetry={entry.reload} />}
              {!entry.error && !entry.ready && <Loading />}

              {entry.ready && selected.submitted && (
                <div className="notice notice--good">
                  {totals.pendingCount === 0 ? (
                    <>
                      <p>Every outlet has submitted for this day. The day report is final.</p>
                      <Button size="sm" to={`/reports/daily?date=${date}`}>
                        Open the day report
                      </Button>
                    </>
                  ) : (
                    nextPending && (
                      <>
                        <p>
                          This outlet's points are in. {totals.pendingCount}{' '}
                          {totals.pendingCount === 1 ? 'outlet is' : 'outlets are'} still to be entered.
                        </p>
                        <Button size="sm" onClick={() => goTo(date, nextPending.outletId)}>
                          Go to {nextPending.name}
                        </Button>
                      </>
                    )
                  )}
                </div>
              )}

              {entry.ready && products.data.length === 0 && (
                <EmptyState title="No active products" action={<Button to="/products">Open products and points</Button>}>
                  Add or activate at least one product before entering points.
                </EmptyState>
              )}

              {entry.ready && products.data.length > 0 && (
                <EntryForm
                  key={`${selectedId}:${date}:${entry.data?.updatedAt || 'new'}`}
                  outlet={selected}
                  date={date}
                  products={products.data}
                  entry={entry.data}
                  pointValue={day.data.pointValue}
                  onSaved={refresh}
                  onDeleted={refresh}
                />
              )}
            </Panel>
          </div>
        </div>
      )}
    </>
  );
}
