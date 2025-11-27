export default {
  expo: {
    name: "MeineInflation",
    slug: "meineinflation",
    owner: "stephanv",
    version: "1.0.2",
    orientation: "default",
    icon: "./assets/icon.png",
    scheme: "meineinflation",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#FFFFFF"
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.meineinflation.app",
      buildNumber: "3",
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
      versionCode: 3,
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
      ],
      [
        "react-native-edge-to-edge",
        {
          android: {
            parentTheme: "Default",
            enforceNavigationBarContrast: false
          }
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
      GENESIS_PASSWORD: process.env.GENESIS_PASSWORD,
      REVENUECAT_IOS_KEY: process.env.REVENUECAT_IOS_KEY,
      REVENUECAT_ANDROID_KEY: process.env.REVENUECAT_ANDROID_KEY
    }
  }
};
