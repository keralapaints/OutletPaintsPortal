import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { reportsApi } from '../../api/index.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Button from '../../components/ui/Button.jsx';
import DayBars from '../../components/ui/DayBars.jsx';
import MonthStepper from '../../components/ui/MonthStepper.jsx';
import Panel from '../../components/ui/Panel.jsx';
import Stat from '../../components/ui/Stat.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import StrokeProgress from '../../components/ui/StrokeProgress.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { formatDate, formatMonth, formatWeekday, isMonthKey, monthOf, todayKey } from '../../utils/dates.js';
import { formatMoney, formatPercent, formatPoints } from '../../utils/format.js';
import Achievement from './components/Achievement.jsx';
import ProductSalesTable from './components/ProductSalesTable.jsx';
import ReportActions from './components/ReportActions.jsx';
import { exportMonthlyReport } from './exporters.js';

export default function MonthlyReportPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const currentMonth = monthOf(todayKey());
  const monthParam = params.get('month');
  const month = isMonthKey(monthParam) && monthParam <= currentMonth ? monthParam : currentMonth;

  const report = useFetch(() => reportsApi.monthly(month), [month]);
  const data = report.data;
  const totals = data?.totals;
  const pastDays = data ? data.days.filter((day) => !day.isFuture) : [];

  return (
    <>
      <PageHeader title="Month report" description={formatMonth(month)}>
        <MonthStepper value={month} onChange={(next) => setParams({ month: next })} />
        <ReportActions disabled={!data || data.outlets.length === 0} onExport={() => exportMonthlyReport(data)} />
      </PageHeader>

      {report.error && <ErrorNotice message={report.error} onRetry={report.reload} />}
      {!report.error && !report.ready && <Loading />}

      {data && data.outlets.length === 0 && (
        <Panel>
          <EmptyState title="No outlets yet" action={<Button variant="primary" icon="plus" to="/outlets">Add an outlet</Button>}>
            The month report adds up every outlet's daily points against its monthly target.
          </EmptyState>
        </Panel>
      )}

      {data && data.outlets.length > 0 && (
        <div className="stack">
          <p className="print-only print-title">
            {data.companyName}: month report for {formatMonth(month)}
          </p>

          <Panel>
            <div className="headline">
              <div className="headline__main">
                <p className="headline__label">Points for the month</p>
                <p className="headline__number">{formatPoints(totals.totalPoints)}</p>
                <p className="headline__context">
                  {totals.monthlyTarget > 0
                    ? `${formatPercent(totals.achievement)} of the ${formatPoints(totals.monthlyTarget)} point target`
                    : 'No monthly targets set'}
                </p>
                <StrokeProgress value={totals.totalPoints} target={totals.monthlyTarget} size="lg" />
                {totals.requiredPerDay != null && (
                  <p className="headline__pace">
                    {formatPoints(totals.requiredPerDay)} points a day needed over the remaining {data.remainingDays}{' '}
                    {data.remainingDays === 1 ? 'day' : 'days'} to reach the target.
                  </p>
                )}
              </div>
              <dl className="stats">
                <Stat label="Still to go" value={totals.monthlyTarget > 0 ? formatPoints(totals.balance) : '–'} />
                <Stat label="Average per day" value={formatPoints(totals.averagePerDay)} sub={`over ${totals.daysWithEntries} days with entries`} />
                <Stat label="Packs sold" value={formatPoints(totals.totalPacks)} />
                <Stat label="Value" value={formatMoney(totals.value)} />
              </dl>
            </div>
          </Panel>

          <Panel title="Points by day" description="Select a bar to open that day's report." className="no-print-break">
            <DayBars days={data.days} onSelect={(date) => navigate(`/reports/daily?date=${date}`)} />
          </Panel>

          <Panel title="Outlet-wise summary">
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Outlet</th>
                    <th className="num">Days submitted</th>
                    <th className="num">Points</th>
                    <th className="num">Average per day</th>
                    <th className="num">Best day</th>
                    <th className="num">Monthly target</th>
                    <th className="num">Achieved</th>
                    <th className="num">Still to go</th>
                    <th className="num">Value</th>
                  </tr>
                </thead>
                <tbody>
                  {data.outlets.map((outlet) => (
                    <tr key={outlet.outletId}>
                      <th scope="row">{outlet.name}</th>
                      <td className="num">{outlet.daysSubmitted}</td>
                      <td className="num table__strong">{formatPoints(outlet.totalPoints)}</td>
                      <td className="num">{formatPoints(outlet.averagePerDay)}</td>
                      <td className="num">
                        {outlet.bestDay ? (
                          <>
                            {formatPoints(outlet.bestDay.points)}
                            <span className="table__note">{formatDate(outlet.bestDay.date)}</span>
                          </>
                        ) : (
                          '–'
                        )}
                      </td>
                      <td className="num">{outlet.monthlyTarget > 0 ? formatPoints(outlet.monthlyTarget) : '–'}</td>
                      <td className="num">
                        <Achievement value={outlet.achievement} />
                      </td>
                      <td className="num">{outlet.monthlyTarget > 0 ? formatPoints(outlet.balance) : '–'}</td>
                      <td className="num">{formatMoney(outlet.value)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">All outlets</th>
                    <td className="num">{totals.daysWithEntries}</td>
                    <td className="num">{formatPoints(totals.totalPoints)}</td>
                    <td className="num">{formatPoints(totals.averagePerDay)}</td>
                    <td className="num" />
                    <td className="num">{totals.monthlyTarget > 0 ? formatPoints(totals.monthlyTarget) : '–'}</td>
                    <td className="num">
                      <Achievement value={totals.achievement} />
                    </td>
                    <td className="num">{totals.monthlyTarget > 0 ? formatPoints(totals.balance) : '–'}</td>
                    <td className="num">{formatMoney(totals.value)}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </Panel>

          <Panel title="Day-wise points" description="A dash means the outlet did not submit that day.">
            {pastDays.length === 0 ? (
              <p className="muted">This month has not started yet.</p>
            ) : (
              <div className="table-wrap">
                <table className="table table--matrix">
                  <thead>
                    <tr>
                      <th>Date</th>
                      {data.outlets.map((outlet) => (
                        <th key={outlet.outletId} className="num">
                          {outlet.name}
                        </th>
                      ))}
                      <th className="num">Total</th>
                      <th className="num">Target</th>
                      <th className="num">Achieved</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pastDays.map((day) => (
                      <tr key={day.date}>
                        <th scope="row">
                          <Link className="table__link" to={`/reports/daily?date=${day.date}`}>
                            {formatDate(day.date)}
                          </Link>
                          <span className="table__note">{formatWeekday(day.date)}</span>
                        </th>
                        {data.outlets.map((outlet) => {
                          const points = day.byOutlet[outlet.outletId];
                          return (
                            <td key={outlet.outletId} className="num">
                              {points == null ? <span className="muted">–</span> : formatPoints(points)}
                            </td>
                          );
                        })}
                        <td className="num table__strong">{day.submittedCount ? formatPoints(day.totalPoints) : '–'}</td>
                        <td className="num">{day.dailyTarget > 0 ? formatPoints(day.dailyTarget) : '–'}</td>
                        <td className="num">{day.submittedCount ? <Achievement value={day.achievement} /> : <span className="muted">–</span>}</td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <th scope="row">Month total</th>
                      {data.outlets.map((outlet) => (
                        <td key={outlet.outletId} className="num">
                          {formatPoints(outlet.totalPoints)}
                        </td>
                      ))}
                      <td className="num">{formatPoints(totals.totalPoints)}</td>
                      <td className="num">{totals.monthlyTarget > 0 ? formatPoints(totals.monthlyTarget) : '–'}</td>
                      <td className="num">
                        <Achievement value={totals.achievement} />
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </Panel>

          <Panel title="Product-wise sales">
            <ProductSalesTable products={data.products} totalPoints={totals.totalPoints} />
          </Panel>
        </div>
      )}
    </>
  );
}
