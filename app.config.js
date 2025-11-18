export default {
  expo: {
    name: "MeineInflation",
    slug: "meineinflation",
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
      bundleIdentifier: "com.meineinflation.app"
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
          icon: "./assets/notification-icon.png",
          color: "#FF6B6B"
        }
      ]
    ],
    extra: {
      eas: {
        projectId: "your-project-id"
      },
      GENESIS_USERNAME: process.env.GENESIS_USERNAME,
      GENESIS_PASSWORD: process.env.GENESIS_PASSWORD
    }
  }
};
