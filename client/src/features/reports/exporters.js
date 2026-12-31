// Turns report data into rows for a CSV download.

import { downloadCsv } from '../../utils/csv.js';
import { formatDate, formatMonth } from '../../utils/dates.js';

const blank = [];
const pct = (value) => (value == null ? '' : value);

function productRows(products) {
  const rows = [['Product', 'Pack', 'Quantity', 'Points']];
  for (const product of products) {
    for (const pack of product.packs) rows.push([product.name, pack.label, pack.quantity, pack.points]);
  }
  return rows;
}
export function exportDailyReport(report) {
  const { totals, monthTotals } = report;

  const rows = [
    [`${report.companyName} - Day report`],
    ['Date', formatDate(report.date)],
    ['Outlets submitted', `${totals.submittedCount} of ${totals.outletCount}`],
    blank,
    ['Outlet', 'Status', "Today's points", 'Month so far', 'Monthly target', 'Balance', 'Note'],
    ...report.outlets.map((outlet) => [
      outlet.name,
      outlet.submitted ? 'Submitted' : 'Not submitted',
      outlet.totalPoints,
      outlet.monthPoints,
      outlet.monthlyTarget,
      outlet.monthBalance,
      outlet.notes,
    ]),
    ['All outlets', '', totals.totalPoints, monthTotals.points, monthTotals.target, monthTotals.balance, ''],
    blank,
    ...productRows(report.products),
  ];

  downloadCsv(`day-report-${report.date}.csv`, rows);
}

export function exportMonthlyReport(report) {
  const { totals } = report;
  const days = report.days.filter((day) => !day.isFuture);

  const rows = [
    [`${report.companyName} - Month report`],
    ['Month', formatMonth(report.month)],
    blank,
    ['Outlet', 'Days submitted', 'Total points', 'Average per day', 'Monthly target', 'Achieved %', 'Balance', 'Value (Rs)'],
    ...report.outlets.map((outlet) => [
      outlet.name,
      outlet.daysSubmitted,
      outlet.totalPoints,
      outlet.averagePerDay,
      outlet.monthlyTarget,
      pct(outlet.achievement),
      outlet.balance,
      outlet.value,
    ]),
    ['All outlets', totals.daysWithEntries, totals.totalPoints, totals.averagePerDay, totals.monthlyTarget, pct(totals.achievement), totals.balance, totals.value],
    blank,
    ['Date', ...report.outlets.map((outlet) => outlet.name), 'Total points', 'Daily target', 'Achieved %'],
    ...days.map((day) => [
      formatDate(day.date),
      ...report.outlets.map((outlet) => day.byOutlet[outlet.outletId] ?? ''),
      day.totalPoints,
      day.dailyTarget,
      pct(day.achievement),
    ]),
    blank,
    ...productRows(report.products),
  ];

  downloadCsv(`month-report-${report.month}.csv`, rows);
}
