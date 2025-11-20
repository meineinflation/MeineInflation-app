export default {
  expo: {
    name: "MeineInflation",
    slug: "meineinflation",
    owner: "stephanv",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    scheme: "meineinflation",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./assets/splash-icon.png",
      resizeMode: "contain",
      backgroundColor: "#FF6B6B"
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.meineinflation.app",
      config: {
        usesNonExemptEncryption: false
      }
    },
    android: {
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#FF6B6B"
      },
      package: "com.meineinflation.app",
      permissions: ["RECEIVE_BOOT_COMPLETED", "VIBRATE"]
    },
    web: {
      favicon: "./assets/favicon.png"
    },
    plugins: [
      "expo-sqlite",
      [
        "expo-notifications",
        {
          icon: "./assets/icon.png",
          color: "#FF6B6B"
        }
      ]
    ],
    updates: {
      url: "https://u.expo.dev/50368c82-88b4-4335-8372-3c8973194a77"
    },
    runtimeVersion: {
      policy: "appVersion"
    },
    extra: {
      eas: {
        projectId: "50368c82-88b4-4335-8372-3c8973194a77"
      },
      GENESIS_USERNAME: process.env.GENESIS_USERNAME,
      GENESIS_PASSWORD: process.env.GENESIS_PASSWORD
    }
  }
};
