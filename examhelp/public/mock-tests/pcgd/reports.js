(function () {
  "use strict";
  const $ = id => document.getElementById(id);
  let lang = "hi";
  try { if (localStorage.getItem("testhub_lang_pref") === "en") lang = "en"; } catch {}
  let identity, selected = "", cursor = null, sequence = 0, records = [], more = false, message = "idle";
  const t = (hi, en) => lang === "hi" ? hi : en;
  const localized = obj => {
    const s = obj?.[lang] || obj?.hi || obj?.en;
    return typeof s === "string" ? s : "";
  };
  const sectionNames = () => t(
    ["सामान्य व तार्किक ज्ञान", "बौद्धिक क्षमता व मानसिक अभिरुचि", "विज्ञान व सरल अंकगणित"],
    ["General and logical knowledge", "Intellectual ability and aptitude", "Science and simple arithmetic"]
  );
  const verdictLabel = code => ({ C: t("सही", "Correct"), W: t("गलत", "Wrong"), S: t("छोड़ा", "Skipped") })[code] || "—";
  function text(tag, value, cls) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.textContent = value;
    return e;
  }
  function counts(codes) {
    return ["C", "W", "S"].map(k => verdictLabel(k) + " " + codes.filter(x => x === k).length).join("  ·  ");
  }
  function report(row) {
    const card = document.createElement("details");
    const verdicts = [...row.verdicts];
    const date = new Date(row.created_at).toLocaleString(lang === "hi" ? "hi-IN" : "en-IN", { timeZone: "Asia/Kolkata" });
    const result = text("summary", t("मॉक ", "Mock ") + row.test_no + " · " + date + " · " + t("स्कोर ", "Score ") + verdicts.filter(x => x === "C").length + "/100");
    result.append(text("span", counts(verdicts), "counts muted"));
    card.append(result);
    result.addEventListener("click", () => {
      if (card.dataset.rendered) return;
      card.dataset.rendered = "yes";
      sectionNames().forEach((s, i) => card.append(text("p", s + ": " + counts(verdicts.filter((_, j) => row.sections[j] === String(i + 1))), "sub")));
      card.append(text("h3", t("गलत सवाल", "Incorrect questions")));
      const wrong = new Map((Array.isArray(row.wrong_details) ? row.wrong_details : []).filter(x => x && Number.isInteger(x.n)).map(x => [x.n, x]));
      let wrongCount = 0;
      verdicts.forEach((flag, index) => {
        if (flag !== "W") return;
        wrongCount++;
        const d = wrong.get(index + 1), question = localized(d?.question);
        const box = text("div", "", "wrong");
        box.append(text("strong", "Q" + (index + 1) + (question ? ". " + question : "")));
        box.append(text("p", t("चुना जवाब", "Chosen answer") + ": " + row.choices[index] + (localized(d?.selected) ? " · " + localized(d.selected) : ""), "bad"));
        if (d?.correct && /^[ABCD]$/.test(d.correct)) box.append(text("p", t("सही जवाब", "Correct answer") + ": " + d.correct + (localized(d.answer) ? " · " + localized(d.answer) : ""), "good"));
        if (!question) box.append(text("p", t("इस पुराने प्रयास में सवाल का टेक्स्ट सेव नहीं हुआ।", "Question text was not saved for this earlier attempt."), "sub"));
        card.append(box);
      });
      if (!wrongCount) card.append(text("p", t("कोई गलत जवाब नहीं।", "No wrong answers.")));
      const all = document.createElement("details"), list = document.createElement("ol");
      all.append(text("summary", t("सभी 100 सवालों की स्थिति", "Status of all 100 questions")));
      verdicts.forEach((v, i) => list.append(text("li", verdictLabel(v) + (v === "S" ? "" : " · " + row.choices[i]))));
      all.append(list);
      card.append(all);
    }, { once: true });
    return card;
  }
  function labels() {
    document.documentElement.lang = lang;
    $("language").textContent = t("English", "हिंदी");
    $("heading").textContent = t("सभी GD मॉक की रिपोर्ट", "All GD mock reports");
    $("intro").textContent = t("हर प्रयास का स्कोर, सही, गलत, छोड़े गए सवाल और चुने व सही जवाब।", "Review scores, correct, wrong and skipped answers, and the chosen and correct options.");
    $("own").textContent = t("मेरी रिपोर्ट", "My reports");
    $("label").textContent = t("मेंटर: छात्र का ईमेल", "Mentor: student email");
    $("search").textContent = t("सभी मॉक देखें", "Show all mocks");
    $("more").textContent = t("और पुराने प्रयास देखें", "Show older attempts");
    $("back").textContent = t("← GD मॉक टेस्ट", "← GD mock tests");
    $("login").textContent = t("लॉगिन करें", "Sign in");
  }
  function status() {
    const labels = {
      idle: "", pending: t("रिपोर्ट खुल रही हैं…", "Loading reports…"),
      empty: t("इस खाते की कोई GD रिपोर्ट सेव नहीं मिली।", "No saved GD reports were found for this account."),
      login: t("रिपोर्ट देखने के लिए TETTESTHUB खाते में लॉगिन करें।", "Sign in to your TETTESTHUB account to view reports."),
      mentor: t("दूसरे छात्र की रिपोर्ट केवल अधिकृत मेंटर देख सकते हैं।", "Only authorized mentors may view a student's reports."),
      ambiguous: t("यह ईमेल एक से ज़्यादा खातों से जुड़ा हो सकता है। सही खाता जाँचें।", "This email may match more than one account."),
      error: t("रिपोर्ट लोड नहीं हुई। फिर कोशिश करें।", "Could not load reports. Please retry."),
      okay: t("दिख रहे प्रयास: ", "Attempts shown: ") + records.length,
    };
    $("status").textContent = labels[message] || "";
    $("more").hidden = !more;
    $("more").disabled = message === "pending";
    $("login").hidden = message !== "login";
    $("controls").hidden = message === "login";
  }
  function reset() { records = []; cursor = null; more = false; $("results").replaceChildren(); }
  async function load(email, next) {
    if (!next) { selected = email; reset(); }
    const owner = window.pcgdHistory?.owner(), id = ++sequence;
    if (!owner) { message = "login"; status(); return; }
    message = "pending"; status();
    try {
      const page = await window.pcgdHistory.all(email, cursor, owner);
      if (id !== sequence || owner !== window.pcgdHistory.owner()) return;
      const batch = page.slice(0, 10);
      more = page.length > 10;
      if (batch.length) cursor = batch[batch.length - 1];
      records.push(...batch);
      $("results").append(...batch.map(report));
      message = records.length ? "okay" : "empty";
    } catch (err) {
      if (id !== sequence) return;
      message = ["login", "mentor", "ambiguous"].includes(err.message) ? err.message : "error";
    }
    status();
  }
  $("language").onclick = () => {
    lang = lang === "hi" ? "en" : "hi";
    labels(); status();
    $("results").replaceChildren(...records.map(report));
  };
  $("own").onclick = () => { $("email").value = ""; load("", false); };
  $("lookup").onsubmit = event => { event.preventDefault(); const email = $("email").value.trim(); if (email) load(email, false); };
  $("more").onclick = () => load(selected, true);
  window.addEventListener("storage", () => {
    const owner = window.pcgdHistory?.owner();
    if (owner === identity) return;
    identity = owner; sequence++; $("email").value = ""; load("", false);
  });
  identity = window.pcgdHistory?.owner();
  labels(); load("", false);
})();
