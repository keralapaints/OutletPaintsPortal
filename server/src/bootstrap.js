import { ensureAdminUser } from './modules/auth/auth.service.js';
import { ensureDefaultProducts } from './modules/products/product.service.js';
import { getSettings } from './modules/settings/setting.service.js';

/**
 * First-run setup. Safe to run on every start: each step does nothing
 * once its data exists.
 */
export async function bootstrap() {
  await getSettings();
  await ensureAdminUser();
  await ensureDefaultProducts();
}
