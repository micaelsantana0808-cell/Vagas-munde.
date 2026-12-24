import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // Identificador Android inicial. Se o app já tiver sido publicado, este ID
  // precisa ser igual ao applicationId já usado na Google Play.
  appId: 'com.vagasmunde.app',
  appName: 'VAGAS MUNDE',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
