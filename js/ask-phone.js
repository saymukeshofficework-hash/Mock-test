/*
 * Ask for the buyer's WhatsApp number before Razorpay opens (owner, 21 Dec 2026).
 * Why: 8 of 10 people who open the payment window do not pay, and we had no way to help them.
 * The number is saved only in checkout_events (insert-only; anon can't read it) with the order id,
 * and is pre-filled in Razorpay so the buyer types it once.
 *
 * Use:  tthAskPhone("MP GK PDF").then(function (phone) { if (!phone) return; ...open payment... });
 *       tthLogPhone(product, order_id, phone);
 */
(function () {
  var KEY = "tth_buyer_phone";
  var FN = "https://znulepzdihzhjmuvyroi.supabase.co/functions/v1/notes-checkout";
  var ANON = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpudWxlcHpkaWh6aGptdXZ5cm9pIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTExMjE5MjIsImV4cCI6MjEwNjY5NzkyMn0.XoqC6vNDJkEAxgtXLVPCpTxocv3lAa-ZBeg69OdbhdU";

  function clean(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (d.length === 12 && d.indexOf("91") === 0) d = d.slice(2);
    if (d.length === 11 && d.charAt(0) === "0") d = d.slice(1);
    return /^[6-9]\d{9}$/.test(d) ? d : "";
  }

  window.tthLogPhone = function (product, orderId, phone) {
    try {
      fetch(FN.split("/functions/")[0] + "/rest/v1/checkout_events", {
        method: "POST",
        keepalive: true,
        headers: { "Content-Type": "application/json", apikey: ANON, Authorization: "Bearer " + ANON, Prefer: "return=minimal" },
        body: JSON.stringify({ ev: "phone", product: String(product).slice(0, 40), order_id: orderId || null, detail: phone, ua: navigator.userAgent.slice(0, 300) }),
      }).catch(function () {});
    } catch (e) {}
  };

  window.tthAskPhone = function (label) {
    return new Promise(function (resolve) {
      var saved = "";
      try { saved = clean(localStorage.getItem(KEY)); } catch (e) {}
      var old = document.getElementById("tth-phone");
      if (old) old.remove();
      var bg = document.createElement("div");
      bg.id = "tth-phone";
      bg.setAttribute("style", "position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;font:15px/1.45 system-ui,'Noto Sans Devanagari',sans-serif");
      bg.innerHTML =
        '<form style="background:#fff;color:#111;width:100%;max-width:520px;border-radius:16px 16px 0 0;padding:18px 18px 22px;box-shadow:0 -6px 24px rgba(0,0,0,.25)">' +
        '<b style="font-size:17px">अपना WhatsApp नंबर डालें</b>' +
        '<div style="font-size:13px;color:#555;margin:2px 0 10px">Enter your WhatsApp number' + (label ? " · " + String(label).replace(/[<>&"]/g, "") : "") + "</div>" +
        '<input id="tth-ph" type="tel" inputmode="numeric" autocomplete="tel" maxlength="14" placeholder="10 अंकों का मोबाइल नंबर / 10-digit mobile" ' +
        'style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #94a3b8;border-radius:10px;font-size:17px;letter-spacing:.5px">' +
        '<div id="tth-pherr" style="color:#b91c1c;font-size:13px;min-height:18px;margin-top:4px"></div>' +
        '<div style="font-size:12px;color:#555;margin-bottom:10px">पेमेंट में दिक्कत आने पर हम इसी नंबर पर मदद करेंगे। · We use it only to help if your payment gets stuck.</div>' +
        '<button type="submit" style="width:100%;padding:12px;border:0;border-radius:10px;background:#16a34a;color:#fff;font-weight:700;font-size:16px;cursor:pointer">आगे बढ़ें, पेमेंट करें · Continue to payment</button>' +
        '<button type="button" id="tth-phx" style="width:100%;margin-top:8px;padding:9px;border:0;background:none;color:#475569;font-size:14px;cursor:pointer">रद्द करें · Cancel</button>' +
        "</form>";
      document.body.appendChild(bg);
      var inp = document.getElementById("tth-ph");
      inp.value = saved;
      setTimeout(function () { try { inp.focus(); } catch (e) {} }, 50);
      function close(v) { bg.remove(); resolve(v); }
      document.getElementById("tth-phx").addEventListener("click", function () { close(null); });
      bg.addEventListener("click", function (e) { if (e.target === bg) close(null); });
      bg.querySelector("form").addEventListener("submit", function (e) {
        e.preventDefault();
        var p = clean(inp.value);
        if (!p) {
          document.getElementById("tth-pherr").textContent = "सही 10 अंकों का नंबर डालें · Enter a valid 10-digit number";
          return;
        }
        try { localStorage.setItem(KEY, p); } catch (er) {}
        close(p);
      });
    });
  };
})();
