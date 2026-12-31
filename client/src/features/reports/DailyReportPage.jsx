import { Link, useSearchParams } from 'react-router-dom';
import { reportsApi } from '../../api/index.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import DateStepper from '../../components/ui/DateStepper.jsx';
import Panel from '../../components/ui/Panel.jsx';
import Stat from '../../components/ui/Stat.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import StrokeProgress from '../../components/ui/StrokeProgress.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { formatDate, formatLongDate, formatMonthName, isDateKey, todayKey } from '../../utils/dates.js';
import { cx, formatPercent, formatPoints } from '../../utils/format.js';
import ProductSalesTable from './components/ProductSalesTable.jsx';
import ReportActions from './components/ReportActions.jsx';
import { exportDailyReport } from './exporters.js';

/** What is left to reach a monthly target: a figure, "Reached", or a dash when no target is set. */
function Balance({ target, balance }) {
  if (!(target > 0)) return <span className="muted">–</span>;
  if (balance <= 0) return <Badge tone="good">Reached</Badge>;
  return formatPoints(balance);
}

export default function DailyReportPage() {
  const [params, setParams] = useSearchParams();
  const today = todayKey();
  const dateParam = params.get('date');
  const date = isDateKey(dateParam) && dateParam <= today ? dateParam : today;

  const report = useFetch(() => reportsApi.daily(date), [date]);
  const data = report.data;
  const totals = data?.totals;
  const month = data?.monthTotals;
  const pending = data ? data.outlets.filter((outlet) => !outlet.submitted) : [];
  const monthName = formatMonthName(date.slice(0, 7));

  return (
    <>
      <PageHeader title="Day report" description={formatLongDate(date)}>
        <DateStepper value={date} onChange={(next) => setParams({ date: next })} />
        <ReportActions disabled={!data || data.outlets.length === 0} onExport={() => exportDailyReport(data)} />
      </PageHeader>

      {report.error && <ErrorNotice message={report.error} onRetry={report.reload} />}
      {!report.error && !report.ready && <Loading />}

      {data && data.outlets.length === 0 && (
        <Panel>
          <EmptyState title="No outlets yet" action={<Button variant="primary" icon="plus" to="/outlets">Add an outlet</Button>}>
            The day report lists every outlet's points for the day and where it stands against its monthly target.
          </EmptyState>
        </Panel>
      )}

      {data && data.outlets.length > 0 && (
        <div className="stack">
          <p className="print-only print-title">
            {data.companyName}: day report for {formatDate(date)}
          </p>

          <Panel>
            <div className="headline">
              <div className="headline__main">
                <p className="headline__label">Points for the day</p>
                <p className="headline__number">{formatPoints(totals.totalPoints)}</p>
                <p className="headline__context">
                  {month.target > 0
                    ? `${monthName} so far: ${formatPercent(month.achievement)} of the ${formatPoints(month.target)} point target`
                    : 'No monthly targets set'}
                </p>
                <StrokeProgress value={month.points} target={month.target} size="lg" label="Progress towards the monthly target" />
              </div>
              <dl className="stats">
                <Stat label="Outlets submitted" value={`${totals.submittedCount} of ${totals.outletCount}`} />
                <Stat label={`${monthName} so far`} value={formatPoints(month.points)} />
                <Stat label="Monthly target" value={month.target > 0 ? formatPoints(month.target) : '–'} />
                <Stat label="Balance" value={month.target > 0 ? formatPoints(month.balance) : '–'} />
              </dl>
            </div>
          </Panel>

          {pending.length > 0 ? (
            <div className="notice notice--warn">
              <p>
                Not final yet. Still waiting for {pending.length === 1 ? 'one outlet' : `${pending.length} outlets`}:{' '}
                {pending.map((outlet) => outlet.name).join(', ')}.
              </p>
              <Button size="sm" to={`/entry?date=${date}&outlet=${pending[0].outletId}`} className="no-print">
                Enter points
              </Button>
            </div>
          ) : (
            <div className="notice notice--good">
              <p>Every outlet has submitted. This is the final report for the day.</p>
            </div>
          )}

          <Panel title="Outlet-wise points" description={`Month so far counts ${monthName} up to ${formatDate(date)}.`}>
            <div className="table-wrap">
              <table className="table table--compact">
                <thead>
                  <tr>
                    <th>Outlet</th>
                    <th className="num">Today</th>
                    <th className="num">Month so far</th>
                    <th className="num">Monthly target</th>
                    <th className="num">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {data.outlets.map((outlet) => (
                    <tr key={outlet.outletId} className={cx(!outlet.submitted && 'table__row--pending')}>
                      <th scope="row">
                        <Link className="table__link" to={`/entry?date=${date}&outlet=${outlet.outletId}`}>
                          {outlet.name}
                        </Link>
                        {!outlet.submitted && <Badge>Not submitted</Badge>}
                        {outlet.notes && <span className="table__note">{outlet.notes}</span>}
                      </th>
                      <td className="num table__strong">
                        {outlet.submitted ? formatPoints(outlet.totalPoints) : <span className="muted">–</span>}
                      </td>
                      <td className="num">{formatPoints(outlet.monthPoints)}</td>
                      <td className="num">
                        {outlet.monthlyTarget > 0 ? formatPoints(outlet.monthlyTarget) : <span className="muted">Not set</span>}
                      </td>
                      <td className="num">
                        <Balance target={outlet.monthlyTarget} balance={outlet.monthBalance} />
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">All outlets</th>
                    <td className="num">{formatPoints(totals.totalPoints)}</td>
                    <td className="num">{formatPoints(month.points)}</td>
                    <td className="num">{month.target > 0 ? formatPoints(month.target) : '–'}</td>
                    <td className="num">{month.target > 0 ? formatPoints(month.balance) : '–'}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Panel>

          <Panel title="Product-wise sales">
            <ProductSalesTable products={data.products} totalPoints={totals.totalPoints} />
          </Panel>
        </div>
      )}
    </>
  );
}