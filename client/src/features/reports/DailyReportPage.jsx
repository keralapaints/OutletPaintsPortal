import { useState } from 'react';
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
import Swatch from '../../components/ui/Swatch.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { formatDate, formatLongDate, isDateKey, todayKey } from '../../utils/dates.js';
import { cx, formatMoney, formatPercent, formatPoints, toneFor } from '../../utils/format.js';
import Achievement from './components/Achievement.jsx';
import ProductSalesTable from './components/ProductSalesTable.jsx';
import ReportActions from './components/ReportActions.jsx';
import { exportDailyReport } from './exporters.js';

export default function DailyReportPage() {
  const [params, setParams] = useSearchParams();
  const today = todayKey();
  const dateParam = params.get('date');
  const date = isDateKey(dateParam) && dateParam <= today ? dateParam : today;
  const [metric, setMetric] = useState('points');

  const report = useFetch(() => reportsApi.daily(date), [date]);
  const data = report.data;
  const totals = data?.totals;
  const pending = data ? data.outlets.filter((outlet) => !outlet.submitted) : [];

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
            The day report lists every outlet's points against its target. Add your outlets to get started.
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
                  {totals.dailyTarget > 0
                    ? `${formatPercent(totals.achievement)} of the ${formatPoints(totals.dailyTarget)} point target`
                    : 'No daily targets set'}
                </p>
                <StrokeProgress value={totals.totalPoints} target={totals.dailyTarget} size="lg" />
              </div>
              <dl className="stats">
                <Stat label="Outlets submitted" value={`${totals.submittedCount} of ${totals.outletCount}`} />
                <Stat
                  label={totals.variance >= 0 ? 'Above target' : 'Short of target'}
                  value={formatPoints(Math.abs(totals.variance))}
                  tone={totals.dailyTarget > 0 ? toneFor(totals.achievement) : undefined}
                />
                <Stat label="Packs sold" value={formatPoints(totals.totalPacks)} />
                <Stat label="Value" value={formatMoney(totals.value)} sub={`at ${formatMoney(data.pointValue)} a point`} />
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

          <Panel
            title="Outlet-wise points"
            actions={
              <div className="segmented" role="group" aria-label="Show">
                <button type="button" className={cx(metric === 'points' && 'is-on')} onClick={() => setMetric('points')}>
                  Points
                </button>
                <button type="button" className={cx(metric === 'quantity' && 'is-on')} onClick={() => setMetric('quantity')}>
                  Quantity
                </button>
              </div>
            }
          >
            <div className="table-wrap">
              <table className="table table--matrix">
                <thead>
                  <tr>
                    <th>Outlet</th>
                    {data.products.map((product) => (
                      <th key={product.productId} className="num table__product-col">
                        <Swatch color={product.color} size="sm" />
                        {product.name}
                      </th>
                    ))}
                    <th className="num">{metric === 'points' ? 'Total' : 'Packs'}</th>
                    <th className="num">Target</th>
                    <th className="num">Achieved</th>
                    <th className="num">Value</th>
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
                      {data.products.map((product) => {
                        const cell = outlet.byProduct[product.productId];
                        return (
                          <td key={product.productId} className="num">
                            {cell ? formatPoints(cell[metric]) : <span className="muted">–</span>}
                          </td>
                        );
                      })}
                      <td className="num table__strong">
                        {outlet.submitted ? formatPoints(metric === 'points' ? outlet.totalPoints : outlet.totalPacks) : '–'}
                      </td>
                      <td className="num">{outlet.dailyTarget > 0 ? formatPoints(outlet.dailyTarget) : '–'}</td>
                      <td className="num">{outlet.submitted ? <Achievement value={outlet.achievement} /> : <span className="muted">–</span>}</td>
                      <td className="num">{outlet.submitted ? formatMoney(outlet.value) : '–'}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">All outlets</th>
                    {data.products.map((product) => (
                      <td key={product.productId} className="num">
                        {formatPoints(product[metric])}
                      </td>
                    ))}
                    <td className="num">{formatPoints(metric === 'points' ? totals.totalPoints : totals.totalPacks)}</td>
                    <td className="num">{totals.dailyTarget > 0 ? formatPoints(totals.dailyTarget) : '–'}</td>
                    <td className="num">
                      <Achievement value={totals.achievement} />
                    </td>
                    <td className="num">{formatMoney(totals.value)}</td>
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
