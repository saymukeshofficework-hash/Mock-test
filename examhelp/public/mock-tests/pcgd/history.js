(function () {
  "use strict";
  const root = SITE_CONFIG.supabaseUrl + "/rest/v1/";
  const storageKey = "sb-" + new URL(SITE_CONFIG.supabaseUrl).hostname.split(".")[0] + "-auth-token";
  const fields = "test_no,choices,verdicts,sections,created_at";
  async function request(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try { return await fetch(url, { ...options, signal: controller.signal }); }
    finally { clearTimeout(timer); }
  }

  function session() {
    try { return JSON.parse(localStorage.getItem(storageKey) || "null"); }
    catch { return null; }
  }

  async function headers(owner) {
    // Read the current session after refresh as well; never send a queued attempt under another account.
    if (owner && session()?.user?.id !== owner) throw new Error("login");
    let s = session();
    if (!s?.access_token) throw new Error("login");
    if (s.expires_at && s.expires_at * 1000 <= Date.now() + 30000 && s.refresh_token) {
      const r = await request(SITE_CONFIG.supabaseUrl + "/auth/v1/token?grant_type=refresh_token", {
        method: "POST",
        headers: { apikey: SITE_CONFIG.supabaseAnonKey, "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: s.refresh_token }),
      });
      if (!r.ok) throw new Error("login");
      const fresh = await r.json();
      if (!fresh.access_token || fresh.user?.id !== s.user?.id || session()?.user?.id !== s.user?.id) throw new Error("login");
      s = { ...s, ...fresh, expires_at: fresh.expires_at || Math.floor(Date.now() / 1000) + fresh.expires_in };
      try { localStorage.setItem(storageKey, JSON.stringify(s)); } catch {}
    }
    if (owner && s.user?.id !== owner) throw new Error("login");
    return { apikey: SITE_CONFIG.supabaseAnonKey, Authorization: "Bearer " + s.access_token, "Content-Type": "application/json" };
  }

  async function save(row) {
    const h = await headers(row.user_id);
    const r = await request(root + "pcgd_attempts?on_conflict=user_id,attempt_id", {
      method: "POST", headers: { ...h, Prefer: "resolution=ignore-duplicates,return=minimal" }, body: JSON.stringify(row),
    });
    if (!r.ok) throw new Error(r.status === 401 ? "login" : "save");
  }

  async function list(test, email) {
    const h = await headers();
    const own = !email;
    const url = own ?
      "pcgd_attempts?select=" + fields + "&test_no=eq." + Number(test) + "&limit=20&order=created_at.desc,attempt_id.asc" :
      "rpc/pcgd_mentor_reports";
    const r = await request(root + url, own ? { headers: h } : {
      method: "POST", headers: h, body: JSON.stringify({ student_email: email, requested_test: Number(test) }),
    });
    if (!r.ok) throw new Error(r.status === 403 ? "mentor" : "load");
    return r.json();
  }

  async function all(email, cursor, owner) {
    const h = await headers(owner);
    const r = await request(root + "rpc/pcgd_all_reports", {
      method: "POST", headers: h,
      body: JSON.stringify({ student_email: email || null, before_time: cursor?.created_at || null, before_id: cursor?.attempt_id || null }),
    });
    if (!r.ok) throw new Error(r.status === 403 ? "mentor" : r.status === 400 ? "ambiguous" : "load");
    return r.json();
  }

  function snapshot(test, uid, questions, sections, answers) {
    const valid = i => Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] <= 3;
    const localized = (h, e, max) => {
      const hi = String(h || e || "").slice(0, max), en = String(e || h || "").slice(0, max);
      return hi === en ? { hi } : { hi, en };
    };
    const wrong = questions.flatMap((q, i) => {
      const choice = answers[i];
      if (!valid(i) || choice === q.a || !Number.isInteger(q.a) || q.a < 0 || q.a > 3) return [];
      return [{
        n: i + 1, correct: "ABCD"[q.a],
        question: localized(q.q?.hi, q.q?.en, 450),
        selected: localized(q.o?.hi?.[choice], q.o?.en?.[choice], 150),
        answer: localized(q.o?.hi?.[q.a], q.o?.en?.[q.a], 150),
      }];
    });
    return {
      user_id: uid, attempt_id: crypto.randomUUID(), test_no: Number(test),
      choices: questions.map((q, i) => Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] <= 3 ? "ABCD"[answers[i]] : "-").join(""),
      verdicts: questions.map((q, i) => Number.isInteger(answers[i]) && answers[i] >= 0 && answers[i] <= 3 ? (answers[i] === q.a ? "C" : "W") : "S").join(""),
      sections: questions.map(q => sections.findIndex(s => s.key === q.s) + 1 || "?").join(""),
      wrong_details: wrong,
    };
  }

  window.pcgdHistory = { save, list, all, snapshot, owner: () => session()?.user?.id };
})();
