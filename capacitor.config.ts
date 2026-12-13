import type { CapacitorConfig } from "@capacitor/cli";

// The Android app is a native shell around the live JuthiTube website.
// When you move the website to your own domain, change CAP_SERVER_URL
// (or the fallback below) and rebuild the app.
const config: CapacitorConfig = {
  appId: "com.juthitube.app",
  appName: "JuthiTube",
  webDir: "app-web",
  server: {
    url:
      process.env.CAP_SERVER_URL ||
      "https://3000-ieiv6onhfa7gqbckk1433.e2b.app",
    cleartext: false,
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
