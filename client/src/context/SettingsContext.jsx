import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { settingsApi } from '../api/index.js';
import { useAuth } from './AuthContext.jsx';

const DEFAULTS = { companyName: 'Points Portal', pointValue: 0 };
const SettingsContext = createContext({ settings: DEFAULTS, reloadSettings: () => {} });

/** Portal-wide settings (company name, rupee value of a point), loaded once after sign-in. */
export function SettingsProvider({ children }) {
  const { user } = useAuth();
  const [settings, setSettings] = useState(DEFAULTS);

  const reloadSettings = useCallback(() => {
    return settingsApi
      .get()
      .then(setSettings)
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (user) reloadSettings();
  }, [user, reloadSettings]);

  const value = useMemo(() => ({ settings, setSettings, reloadSettings }), [settings, reloadSettings]);
  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export const useSettings = () => useContext(SettingsContext);
