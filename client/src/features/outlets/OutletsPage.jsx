import { useState } from 'react';
import { outletsApi } from '../../api/index.js';
import { errorMessage } from '../../api/http.js';
import PageHeader from '../../components/layout/PageHeader.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { EmptyState, ErrorNotice, Loading } from '../../components/ui/States.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { useFetch } from '../../hooks/useFetch.js';
import { cx, formatPoints } from '../../utils/format.js';
import OutletFormModal, { toOutletPayload } from './OutletFormModal.jsx';

export default function OutletsPage() {
  const toast = useToast();
  const outlets = useFetch(() => outletsApi.list({ includeInactive: true }), []);
  // null: closed, 'new': adding, otherwise the outlet being edited
  const [editing, setEditing] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const closeAndReload = () => {
    setEditing(null);
    outlets.reload();
  };

  const toggleActive = async (outlet) => {
    setTogglingId(outlet._id);
    try {
      await outletsApi.update(outlet._id, toOutletPayload({ ...outlet, isActive: !outlet.isActive }));
      toast.success(outlet.isActive ? `${outlet.name} deactivated` : `${outlet.name} activated`);
      outlets.reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <>
      <PageHeader title="Outlets" description="Your factory outlets and their default targets.">
        <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>
          Add outlet
        </Button>
      </PageHeader>

      {outlets.error && <ErrorNotice message={outlets.error} onRetry={outlets.reload} />}
      {!outlets.error && !outlets.ready && <Loading />}

      {outlets.ready && outlets.data.length === 0 && (
        <Panel>
          <EmptyState
            title="No outlets yet"
            action={
              <Button variant="primary" icon="plus" onClick={() => setEditing('new')}>
                Add your first outlet
              </Button>
            }
          >
            Add each factory outlet with its daily and monthly target. You can then enter its points every day.
          </EmptyState>
        </Panel>
      )}

      {outlets.ready && outlets.data.length > 0 && (
        <Panel flush>
          <div className="table-wrap">
            <table className="table">
              <thead>
                <tr>
                  <th>Outlet</th>
                  <th>Contact</th>
                  <th className="num">Daily target</th>
                  <th className="num">Monthly target</th>
                  <th>Status</th>
                  <th>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {outlets.data.map((outlet) => (
                  <tr key={outlet._id} className={cx(!outlet.isActive && 'table__row--pending')}>
                    <th scope="row">
                      {outlet.name}
                      <span className="table__note">{[outlet.code, outlet.location].filter(Boolean).join(', ')}</span>
                    </th>
                    <td>
                      {outlet.contactPerson || <span className="muted">–</span>}
                      {outlet.phone && <span className="table__note">{outlet.phone}</span>}
                    </td>
                    <td className="num">{outlet.dailyTarget > 0 ? formatPoints(outlet.dailyTarget) : <span className="muted">Not set</span>}</td>
                    <td className="num">{outlet.monthlyTarget > 0 ? formatPoints(outlet.monthlyTarget) : <span className="muted">Not set</span>}</td>
                    <td>
                      <Badge tone={outlet.isActive ? 'good' : 'neutral'}>{outlet.isActive ? 'Active' : 'Deactivated'}</Badge>
                    </td>
                    <td>
                      <div className="row row--end">
                        <Button size="sm" icon="edit" onClick={() => setEditing(outlet)}>
                          Edit
                        </Button>
                        <Button size="sm" variant="ghost" busy={togglingId === outlet._id} onClick={() => toggleActive(outlet)}>
                          {outlet.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}

      <p className="page-note">
        Deactivated outlets no longer appear on the entry sheet. Their past points stay in the reports.
      </p>

      {editing && <OutletFormModal outlet={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSaved={closeAndReload} />}
    </>
  );
}
