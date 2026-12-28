import type { ExpoConfig } from "expo/config";

// APP_VARIANT=preview  -> separate app id (installs next to the Play Store app)
// APP_VARIANT=production -> in.tettesthub.app (same id as the current TWA on Play)
const variant = process.env.APP_VARIANT ?? "preview";
const isProd = variant === "production";
// Play Console's latest uploaded versionCode must be checked before a production build.
// The TWA manifest in this repo says 3, so the first native release must be 4 or higher.
const versionCode = Number(process.env.ANDROID_VERSION_CODE ?? 16);
// Meta (Facebook) SDK, so Meta ads can count installs. Built in only when both values are given
// (GitHub repo variable META_APP_ID and secret META_CLIENT_TOKEN); otherwise the app is unchanged.
const metaAppId = process.env.META_APP_ID;
const metaClientToken = process.env.META_CLIENT_TOKEN;
const meta: NonNullable<ExpoConfig["plugins"]> =
  metaAppId && metaClientToken
    ? [["react-native-fbsdk-next", {
        appID: metaAppId,
        clientToken: metaClientToken,
        displayName: "TETTESTHUB",
        scheme: `fb${metaAppId}`,
        isAutoInitEnabled: true,
        autoLogAppEventsEnabled: true, // install and app-open events, no custom events
        advertiserIDCollectionEnabled: true,
      }]]
    : [];

const config: ExpoConfig = {
  name: isProd ? "TETTESTHUB" : "TETTESTHUB Preview",
  slug: "tettesthub",
  scheme: "tettesthub",
  version: "2.0.11",
  orientation: "portrait",
  icon: "./assets/icon.png",
  userInterfaceStyle: "automatic",
  newArchEnabled: true,
  splash: { image: "./assets/splash-icon.png", resizeMode: "contain", backgroundColor: "#19336F" },
  android: {
    package: isProd ? "in.tettesthub.app" : "in.tettesthub.app.preview",
    versionCode,
    adaptiveIcon: { foregroundImage: "./assets/adaptive-icon.png", backgroundColor: "#19336F" },
    edgeToEdgeEnabled: true,
    softwareKeyboardLayoutMode: "resize",
    blockedPermissions: ["android.permission.RECORD_AUDIO", "android.permission.SYSTEM_ALERT_WINDOW"],
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    "expo-sqlite",
    "expo-font",
    ["expo-notifications", { color: "#19336F" }],
    "./plugins/withLocaleFilter",
    "./plugins/withNoScreenshots",
    ["expo-splash-screen", { image: "./assets/splash-icon.png", imageWidth: 180, backgroundColor: "#19336F" }],
    ...meta,
  ],
  experiments: { typedRoutes: false },
  extra: { variant, versionCode }, // versionCode: read by the "new update" screen
};

export default config;
