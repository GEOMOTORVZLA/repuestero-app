import type { CapacitorConfig } from '@capacitor/cli';

/**
 * CAP_WEB_DIR=maqueta → empaqueta maqueta/ (rediseño).
 * Por defecto dist (build React).
 * CAP_APP_NAME fuerza el nombre en el launcher (release Play = Geomotor).
 */
const webDir = process.env.CAP_WEB_DIR?.trim() || 'dist';
const appName =
  process.env.CAP_APP_NAME?.trim() ||
  (webDir === 'maqueta' ? 'Geomotor Maqueta' : 'Geomotor');

const config: CapacitorConfig = {
  appId: 'com.geomotor.app',
  appName,
  webDir,
};

export default config;
