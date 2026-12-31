import { useEffect, useState } from 'react';
import { settingsApi } from '../../api/index.js';
import { errorMessage } from '../../api/http.js';
import Button from '../../components/ui/Button.jsx';
import Field from '../../components/ui/Field.jsx';
import Panel from '../../components/ui/Panel.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

export default function GeneralSettingsForm() {
  const toast = useToast();
  const { settings, setSettings } = useSettings();
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [pointValue, setPointValue] = useState(String(settings.pointValue));
  const [saving, setSaving] = useState(false);

  // Settings may arrive after this form first renders.
  useEffect(() => {
    setCompanyName(settings.companyName);
    setPointValue(String(settings.pointValue));
  }, [settings]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      const saved = await settingsApi.update({ companyName: companyName.trim(), pointValue: Number(pointValue) || 0 });
      setSettings(saved);
      toast.success('Settings saved');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Panel title="Points">
      <form className="form" onSubmit={handleSubmit}>
        <Field label="Company name" hint="Shown in the menu and on printed reports">
          {(id) => <input id={id} className="input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} maxLength={80} required />}
        </Field>
        <Field
          label="Value of one point (₹)"
          hint="Reports multiply points by this to show a rupee value. A change applies to entries saved from now on."
        >
          {(id) => (
            <input
              id={id}
              className="input"
              type="number"
              min="0"
              step="any"
              inputMode="decimal"
              value={pointValue}
              onChange={(e) => setPointValue(e.target.value)}
              required
            />
          )}
        </Field>
        <div className="form__actions">
          <Button type="submit" variant="primary" busy={saving}>
            Save settings
          </Button>
        </div>
      </form>
    </Panel>
  );
}
