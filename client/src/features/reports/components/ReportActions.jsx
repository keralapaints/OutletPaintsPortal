import Button from '../../../components/ui/Button.jsx';

/** Export and print buttons shared by both reports. */
export default function ReportActions({ onExport, disabled }) {
  return (
    <div className="row no-print">
      <Button size="sm" icon="download" disabled={disabled} onClick={onExport}>
        Download CSV
      </Button>
      <Button size="sm" icon="print" disabled={disabled} onClick={() => window.print()}>
        Print
      </Button>
    </div>
  );
}
