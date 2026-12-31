import { Link, useNavigate } from 'react-router-dom';
import { reportsApi } from '../../api/index.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import DayBars from '../../components/ui/DayBars.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import StrokeProgress from '../../components/ui/StrokeProgress.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { formatLongDate, formatMonthName, monthOf, todayKey } from '../../utils/dates.js';
import { formatMoney, formatPercent, formatPoints } from '../../utils/format.js';
import OutletStanding from './OutletStanding.jsx';
import ProductMix from './ProductMix.jsx';

export default function DashboardPage() {
  const navigate = useNavigate();
  const today = todayKey();
  const month = monthOf(today);

  const daily = useFetch(() => reportsApi.daily(today), [today]);
  const monthly = useFetch(() => reportsApi.monthly(month), [month]);

  const error = daily.error || monthly.error;
  const ready = daily.ready && monthly.ready;
  const day = daily.data;
  const mon = monthly.data;

  return (
    <>
      <PageHeader title="Dashboard" description={formatLongDate(today)}>
        <Button variant="primary" icon="entry" to="/entry">
          Enter today's points
        </Button>
      </PageHeader>

      {error && (
        <ErrorNotice
          message={error}
          onRetry={() => {
            daily.reload();
            monthly.reload();
          }}
        />
      )}
      {!error && !ready && <Loading />}

      {ready && day.outlets.length === 0 && (
        <Panel>
          <EmptyState title="Set up your first outlet" action={<Button variant="primary" icon="plus" to="/outlets">Add an outlet</Button>}>
            Once an outlet exists you can enter its daily sales here, and the points, targets and reports fill in on their own.
          </EmptyState>
        </Panel>
      )}

      {ready && day.outlets.length > 0 && (
        <div className="dash">
          <Panel className="dash__today">
            <p className="headline__label">Today's points</p>
            <p className="headline__number headline__number--xl">{formatPoints(day.totals.totalPoints)}</p>
            <p className="headline__context">
              {day.totals.dailyTarget > 0
                ? `${formatPercent(day.totals.achievement)} of today's ${formatPoints(day.totals.dailyTarget)} point target`
                : 'No daily targets set yet'}
              {day.totals.value > 0 && `, worth ${formatMoney(day.totals.value)}`}
            </p>
            <StrokeProgress value={day.totals.totalPoints} target={day.totals.dailyTarget} size="lg" label="Today's progress" />

            <ul className="today-list">
              {day.outlets.map((outlet) => (
                <li key={outlet.outletId} className="today-list__row">
                  <span className={`outlet-item__dot${outlet.submitted ? ' outlet-item__dot--done' : ''}`} aria-hidden="true" />
                  <span className="today-list__name">{outlet.name}</span>
                  {outlet.submitted ? (
                    <span className="today-list__points">
                      {formatPoints(outlet.totalPoints)}
                      {outlet.dailyTarget > 0 && <span className="muted"> of {formatPoints(outlet.dailyTarget)}</span>}
                    </span>
                  ) : (
                    <Link className="today-list__action" to={`/entry?date=${today}&outlet=${outlet.outletId}`}>
                      Enter points
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            <p className="dash__foot">
              {day.totals.pendingCount === 0
                ? 'All outlets have submitted today.'
                : `${day.totals.submittedCount} of ${day.totals.outletCount} outlets submitted so far.`}{' '}
              <Link to={`/reports/daily?date=${today}`}>Open today's report</Link>
            </p>
          </Panel>

          <Panel className="dash__month">
            <p className="headline__label">{formatMonthName(month)} so far</p>
            <p className="headline__number">{formatPoints(mon.totals.totalPoints)}</p>
            <p className="headline__context">
              {mon.totals.monthlyTarget > 0
                ? `${formatPercent(mon.totals.achievement)} of the ${formatPoints(mon.totals.monthlyTarget)} point monthly target`
                : 'No monthly targets set yet'}
            </p>
            <StrokeProgress value={mon.totals.totalPoints} target={mon.totals.monthlyTarget} label="This month's progress" />
            {mon.totals.requiredPerDay != null && (
              <p className="headline__pace">
                {formatPoints(mon.totals.requiredPerDay)} points a day needed over the remaining {mon.remainingDays}{' '}
                {mon.remainingDays === 1 ? 'day' : 'days'}.
              </p>
            )}
            <dl className="pairs">
              <div>
                <dt>Average per day</dt>
                <dd>{formatPoints(mon.totals.averagePerDay)}</dd>
              </div>
              <div>
                <dt>Value</dt>
                <dd>{formatMoney(mon.totals.value)}</dd>
              </div>
            </dl>
            <p className="dash__foot">
              <Link to={`/reports/monthly?month=${month}`}>Open the month report</Link>
            </p>
          </Panel>

          <Panel className="dash__chart" title="Points by day" description="Select a bar to open that day's report.">
            <DayBars days={mon.days} onSelect={(date) => navigate(`/reports/daily?date=${date}`)} />
          </Panel>

          <Panel className="dash__half" title="Outlets this month">
            <OutletStanding outlets={mon.outlets} />
          </Panel>

          <Panel className="dash__half" title="What is selling this month">
            <ProductMix products={mon.products} />
          </Panel>
        </div>
      )}
    </>
  );
}
