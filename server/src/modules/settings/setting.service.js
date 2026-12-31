import { Setting } from './setting.model.js';

const KEY = 'app';

/** Returns the settings document, creating it with defaults the first time. */
export async function getSettings() {
  const existing = await Setting.findOne({ key: KEY });
  if (existing) return existing;
  return Setting.create({ key: KEY });
}

export async function updateSettings(data) {
  const settings = await getSettings();
  settings.set(data);
  await settings.save();
  return settings;
}
