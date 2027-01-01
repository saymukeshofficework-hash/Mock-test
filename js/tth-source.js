/* TETTESTHUB: where visitors and buyers come from (owner, 1 Jan 2027).
 * Anonymous: source, campaign tag, page and time only. No name, phone, email, IP or visitor id is sent.
 * Added to every page at deploy time by scripts/add-source-tag.py. Same file serves shiksha.buzz.
 *  - visits: one row per visit (not per page load) in exam-hub.visits
 *  - orders: the source the buyer FIRST came from, saved next to the Razorpay order id in exam-hub.order_sources
 * It never changes a request or a response; if anything here fails the page and payment carry on.
 * Open any page with ?notrack=1 to stop counting that browser (?notrack=0 to count it again). */
(function () {
  "use strict";
  try {
    if (window.__tthSource || window.top !== window.self) return;
    window.__tthSource = true;

    var loc = window.location;
    var host = loc.hostname.replace(/^www\./, "");
    if (host !== "tettesthub.in" && host !== "shiksha.buzz") return;

    // links that people send on from our WhatsApp, Telegram and Share buttons carry their own tag
    // (this runs for every browser, counted or not: the tag is for the person who receives the link)
    var tagged = function (link, source) {
      var u = new URL(link);
      ["tsrc", "tvia", "src", "utm_medium"].forEach(function (k) { u.searchParams.delete(k); });
      u.searchParams.set("utm_source", source);
      u.searchParams.set("utm_campaign", "share");
      return u.toString();
    };
    document.addEventListener("click", function (ev) {
      try {
        var a = ev.target && ev.target.closest && ev.target.closest("a[href]");
        var m = a && /^https:\/\/(wa\.me\/\?|api\.whatsapp\.com\/send\?text|t\.me\/share)/.exec(a.href);
        if (!m) return;
        var source = m[1].indexOf("t.me") === 0 ? "telegram" : "whatsapp";
        var cut = a.href.indexOf("?");
        var query = a.href.slice(cut + 1).split("&").map(function (pair) {
          var key = pair.split("=")[0];
          if (key !== "text" && key !== "url") return pair;
          var value = decodeURIComponent(pair.slice(key.length + 1));
          return key + "=" + encodeURIComponent(value.replace(/https?:\/\/(www\.)?(tettesthub\.in|shiksha\.buzz)[^\s]*/g, function (l) { return tagged(l, source); }));
        }).join("&");
        a.href = a.href.slice(0, cut + 1) + query;
      } catch (e) { /* leave the link as it is */ }
    }, true);
    try {
      if (navigator.share) {
        var share = navigator.share.bind(navigator);
        navigator.share = function (data) {
          try {
            if (data && data.url && /^https?:\/\/(www\.)?(tettesthub\.in|shiksha\.buzz)/.test(data.url)) data = Object.assign({}, data, { url: tagged(data.url, "share") });
          } catch (e) { /* share it as it is */ }
          return share(data);
        };
      }
    } catch (e) { /* older browser */ }

    var API = "https://znulepzdihzhjmuvyroi.supabase.co/rest/v1/";
    // public anon key (same as examhelp/src/lib/checkout.ts); these two tables are insert-only
    var KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpudWxlcHpkaWh6aGptdXZ5cm9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMjE5MjIsImV4cCI6MjEwNjY5NzkyMn0.XoqC6vNDJkEAxgtXLVPCpTxocv3lAa-ZBeg69OdbhdU";
    var FIRST = "tth_src", LAST = "tth_visit", OFF = "tth_notrack";
    var IDLE = 30 * 60 * 1000, KEEP = 90 * 86400 * 1000;

    var ua = navigator.userAgent || "";
    var params = new URLSearchParams(loc.search);
    var store = null;
    try { store = window.localStorage; store.getItem(OFF); } catch (e) { store = null; }
    var get = function (k) { try { return JSON.parse(store.getItem(k) || "null"); } catch (e) { return null; } };
    var set = function (k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode */ } };

    if (store && params.has("notrack")) {
      if (params.get("notrack") === "0") store.removeItem(OFF);
      else store.setItem(OFF, "1");
    }
    if (store && store.getItem(OFF)) return;
    if (navigator.webdriver || /bot\b|crawl|spider|slurp|lighthouse|headless|inspectiontool/i.test(ua)) return;

    var clean = function (v) { return String(v || "").toLowerCase().replace(/[^a-z0-9._\/-]+/g, "-").slice(0, 40); };
    var label = function (s) {
      if (/^(ig([_-]|$)|insta)/.test(s)) return "instagram";
      if (/^(fb([_-]|$)|facebook)/.test(s)) return "facebook";
      if (/^(wa([_-]|$)|whatsapp)/.test(s)) return "whatsapp";
      return s;
    };

    var inApp = false;
    try {
      inApp = params.get("source") === "android" || sessionStorage.getItem("tth-app") === "1" || sessionStorage.getItem("tth_src_app") === "1" || /^android-app:\/\/in\.tettesthub/.test(document.referrer);
      if (inApp) sessionStorage.setItem("tth_src_app", "1");
    } catch (e) { /* private mode */ }

    // source named by the link itself
    function fromLink() {
      var via = clean(params.get("tvia"));
      if (via) {
        var t = clean(params.get("tsrc"));
        return { s: !t || t === "direct" ? via : t, c: "via-" + via };
      }
      var utm = clean(params.get("utm_source") || params.get("src"));
      var medium = clean(params.get("utm_medium"));
      var camp = clean(params.get("utm_campaign"));
      var gad = params.has("gclid") || params.has("gbraid") || params.has("wbraid");
      if (gad || /^(cpc|ppc|ad|ads|paid|paid[-_]?social|display)$/.test(medium)) {
        var platform = utm ? label(utm) : gad ? "google" : "";
        return { s: "ad", c: [platform, camp].filter(Boolean).join("/") };
      }
      if (utm) return { s: label(utm), c: camp || (label(utm) !== utm ? utm : "") };
      return null;
    }

    // source from the referring site or the in-app browser; null = moved within the site
    function fromReferrer() {
      var r = document.referrer || "";
      if (r.indexOf("android-app://") === 0) {
        var pkg = r.slice(14).split("/")[0];
        if (/googlequicksearchbox/.test(pkg)) return "google";
        if (pkg === "com.google.android.gm") return "gmail";
        if (/telegram/.test(pkg)) return "telegram";
        if (/instagram/.test(pkg)) return "instagram";
        if (/whatsapp/.test(pkg)) return "whatsapp";
        return clean(pkg);
      }
      var h = "";
      try { h = r ? new URL(r).hostname.replace(/^www\./, "") : ""; } catch (e) { h = ""; }
      if (h) {
        // our own pages, and the login / payment pages we send people to, are not a new source
        if (h === host || h === "accounts.google.com" || /(^|\.)(razorpay\.com|supabase\.co)$/.test(h)) return null;
        if (/(^|\.)google\.[a-z.]+$/.test(h)) return "google";
        if (/(^|\.)instagram\.com$/.test(h)) return "instagram";
        if (/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(h)) return "facebook";
        if (/(^|\.)(whatsapp\.com|wa\.me)$/.test(h)) return "whatsapp";
        if (/(^|\.)(t\.me|telegram\.org)$/.test(h)) return "telegram";
        if (/(^|\.)(youtube\.com|youtu\.be)$/.test(h)) return "youtube";
        return clean(h);
      }
      if (/Instagram/i.test(ua)) return "instagram";
      if (/FBAN|FBAV|FB_IAB|FBIOS/i.test(ua)) return "facebook";
      if (/WhatsApp/i.test(ua)) return "whatsapp";
      return "direct";
    }

    var arrival = fromLink();
    if (!arrival) {
      var s = fromReferrer();
      if (s) arrival = { s: s, c: "" };
    }

    var now = Date.now();
    var first = store ? get(FIRST) : null;
    var isNew = !first;
    // first source is kept; a plain "direct" one is replaced once we learn a real source
    if (arrival && (!first || now - first.at > KEEP || (first.s === "direct" && arrival.s !== "direct"))) {
      first = { s: arrival.s, c: arrival.c, at: now, p: loc.pathname.slice(0, 200) };
      if (store) set(FIRST, first);
    }

    var origFetch = window.fetch;
    function post(table, row) {
      try {
        origFetch.call(window, API + table, {
          method: "POST",
          keepalive: true,
          headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY, Prefer: "return=minimal" },
          body: JSON.stringify(row),
        }).catch(function () {});
      } catch (e) { /* never break the page */ }
    }
    if (!origFetch) return;

    // one row per visit: a new one after 30 quiet minutes, or when they arrive again from a different source
    if (!inApp) {
      var last = store ? get(LAST) : null;
      var idle = !last || now - last.t > IDLE;
      var count = !!arrival && (idle || (arrival.s !== "direct" && (arrival.s !== last.s || arrival.c !== last.c)));
      if (store) set(LAST, { t: now, s: count ? arrival.s : last ? last.s : "", c: count ? arrival.c : last ? last.c : "" });
      if (count) post("visits", { site: host, page: loc.pathname.slice(0, 200), source: arrival.s, campaign: arrival.c || null, is_new: isNew });
    }

    // Instagram / Facebook on Android hand the buyer over to Chrome before paying (checkout.ts),
    // where this browser's memory is empty, so keep the source in the address bar.
    try {
      var changed = false, u = new URL(loc.href);
      if (u.searchParams.has("tvia")) { u.searchParams.delete("tvia"); u.searchParams.delete("tsrc"); changed = true; }
      if (/Android/i.test(ua) && /Instagram|FBAN|FBAV|FB_IAB/i.test(ua) && !u.searchParams.has("utm_source") && !u.searchParams.has("src")) {
        u.searchParams.set("utm_source", first && first.s !== "ad" && first.s !== "direct" ? first.s : /Instagram/i.test(ua) ? "instagram" : "facebook");
        if (first && first.s === "ad") u.searchParams.set("utm_medium", "ad");
        changed = true;
      }
      if (changed) history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    } catch (e) { /* old browser */ }

    // from shiksha.buzz to tettesthub.in, carry the visitor's own first source along
    if (host === "shiksha.buzz") {
      document.addEventListener("click", function (ev) {
        try {
          var a = ev.target && ev.target.closest && ev.target.closest("a[href]");
          if (!a) return;
          var to = new URL(a.href, loc.href);
          if (!/(^|\.)tettesthub\.in$/.test(to.hostname)) return;
          to.searchParams.set("tsrc", first ? first.s : "direct");
          to.searchParams.set("tvia", "shiksha.buzz");
          a.href = to.toString();
        } catch (e) { /* leave the link as it is */ }
      }, true);
    }

    // when any page creates a Razorpay order, note the buyer's first source next to its order id
    window.fetch = function (input, init) {
      var result = origFetch.apply(window, arguments);
      try {
        var url = String((input && input.url) || input);
        var hit = /\/functions\/v1\/(notes-checkout|notes-upsell|create-razorpay-order)(\?|$)/.exec(url);
        var body = init && typeof init.body === "string" ? init.body : "";
        if (first && hit && (hit[1] === "create-razorpay-order" || /"action"\s*:\s*"create"/.test(body))) {
          var req = JSON.parse(body || "{}");
          var product = String(req.product || req.product_slug || (hit[1] === "notes-upsell" ? "mpgk-upsell" : "")).slice(0, 40);
          result
            .then(function (res) { return res.clone().json(); })
            .then(function (o) {
              var id = o && (o.order_id || o.razorpay_order_id);
              if (!id) return;
              post("order_sources", {
                order_id: String(id).slice(0, 40),
                product: product || null,
                source: inApp ? "app" : first.s,
                campaign: first.c || null,
                landing: first.p || null,
                first_seen: new Date(first.at).toISOString(),
              });
            })
            .catch(function () {});
        }
      } catch (e) { /* never touch the payment */ }
      return result;
    };
  } catch (e) {
    /* tracking must never break a page */
  }
})();
