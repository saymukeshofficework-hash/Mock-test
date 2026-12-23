// Blocks screenshots and screen recording in the whole app (Android FLAG_SECURE), from the first frame.
// React Native copies this flag to its Modal windows too.
const { withMainActivity } = require("expo/config-plugins");

const FLAG = "window.setFlags(android.view.WindowManager.LayoutParams.FLAG_SECURE, android.view.WindowManager.LayoutParams.FLAG_SECURE)";

module.exports = function withNoScreenshots(config) {
  return withMainActivity(config, (cfg) => {
    const src = cfg.modResults.contents;
    if (src.includes(FLAG)) return cfg;
    const out = src.replace(/override fun onCreate\([^)]*\)\s*\{/, (m) => `${m}\n    ${FLAG}`);
    if (out === src) throw new Error("withNoScreenshots: onCreate not found in MainActivity");
    cfg.modResults.contents = out;
    return cfg;
  });
};
