function escapeCell(value) {
  if (value == null) return '';
  if (typeof value === 'number') return String(value);

  let text = String(value);
  // Stop spreadsheet apps from treating text like "=SUM(...)" as a formula.
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Downloads rows (an array of arrays) as a CSV file that opens cleanly in Excel.
 */
export function downloadCsv(filename, rows) {
  const csv = rows.map((row) => row.map(escapeCell).join(',')).join('\r\n');
  // The BOM makes Excel read the file as UTF-8 (needed for the rupee sign).
  const blob = new Blob(['\ufeff', csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
