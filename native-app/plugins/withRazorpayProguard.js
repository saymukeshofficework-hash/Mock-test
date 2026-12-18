// Keeps Razorpay checkout classes when R8 shrinks the release build (rules from Razorpay's Android docs).
const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("expo/config-plugins");

const RULES = `
# Razorpay
-keepclassmembers class * { @android.webkit.JavascriptInterface <methods>; }
-keepattributes JavascriptInterface
-keepattributes *Annotation*
-dontwarn com.razorpay.**
-keep class com.razorpay.** {*;}
-optimizations !method/inlining/*
-keepclasseswithmembers class * { public void onPayment*(...); }
`;

module.exports = function withRazorpayProguard(config) {
  return withDangerousMod(config, ["android", async (cfg) => {
    const file = path.join(cfg.modRequest.platformProjectRoot, "app", "proguard-rules.pro");
    const cur = fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
    if (!cur.includes("# Razorpay")) fs.writeFileSync(file, cur + RULES);
    return cfg;
  }]);
};
