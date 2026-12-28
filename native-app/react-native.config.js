// Links the Meta SDK only into builds that have the Meta values (see app.config.ts),
// so builds without them carry no Meta code and no advertising-ID permission.
const metaOn = Boolean(process.env.META_APP_ID && process.env.META_CLIENT_TOKEN);

module.exports = {
  dependencies: metaOn ? {} : { "react-native-fbsdk-next": { platforms: { android: null, ios: null } } },
};
