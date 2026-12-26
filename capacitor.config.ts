import type { CapacitorConfig } from "@capacitor/cli";

// appId is a placeholder until the app is named. It becomes permanent once the
// app is published to a store, so change it (and the native folders) before the first upload.
const config: CapacitorConfig = {
  appId: "com.opensuccess.vitality",
  appName: "Vitality",
  webDir: "out",
  backgroundColor: "#090A0D",
  ios: { contentInset: "never", backgroundColor: "#090A0D" },
  android: { backgroundColor: "#090A0D", allowMixedContent: false },
  plugins: {
    SplashScreen: { launchShowDuration: 600, backgroundColor: "#090A0D", showSpinner: false },
    StatusBar: { style: "DARK", backgroundColor: "#090A0D", overlaysWebView: true },
    LocalNotifications: { iconColor: "#3975FF" },
  },
};

export default config;
