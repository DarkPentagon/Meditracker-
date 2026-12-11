import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.darkpentagon.meditracker.v2',
  appName: 'Meditracker',
  webDir: 'dist',
  bundledWebRuntime: false,
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_meditracker',
      iconColor: '#087F61',
    },
  },
};

export default config;
