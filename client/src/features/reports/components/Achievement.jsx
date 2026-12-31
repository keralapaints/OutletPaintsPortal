import Badge from '../../../components/ui/Badge.jsx';
import { formatPercent, toneFor } from '../../../utils/format.js';

/** An achievement percentage coloured by how close it is to the target. */
export default function Achievement({ value }) {
  if (value == null) return <span className="muted">No target</span>;
  return <Badge tone={toneFor(value)}>{formatPercent(value)}</Badge>;
}
