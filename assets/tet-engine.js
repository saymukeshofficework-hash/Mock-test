/* Add the four-color mobile navigation on TET/CPCT paper screens only. */
(function(){const s=document.createElement("script");s.src="/js/mobile-bottom-nav.js?v=1";s.defer=true;document.head.appendChild(s);})();

/* Load the shared account/logout menu on every TET exam screen. */
(function(){
  const accountScript = document.createElement("script");
  accountScript.src = "js/global-account-menu.js";
  document.head.appendChild(accountScript);
  // Cut-off gap + unlock box on the free test 01 result (js/cutoff-box.js).
  const cutoffScript = document.createElement("script");
  cutoffScript.src = "js/cutoff-box.js";
  document.head.appendChild(cutoffScript);
})();

// Keep the profile the page loader fetches, so the cut-off box can skip buyers
// without another Supabase query.
let examProfile = null;
if (typeof getProfile === 'function') {
  const loadProfile = getProfile;
  getProfile = async (...args) => (examProfile = await loadProfile(...args));
}

/* ===================== CONFIG ===================== */
const TOTAL_SECONDS = 150 * 60; // 2 hours 30 minutes (150 minutes)
let timeLeft = TOTAL_SECONDS;
let timerInterval = null;

/* ===================== STATE ===================== */
// status per question: 'notVisited' | 'notAnswered' | 'answered' | 'marked' | 'answeredMarked'
let sections = [];
let state = [];
let curSection = 0, curQuestion = 0;
let defaultLang = 'en';
let submitted = false;

let examTestId = null;

/* ---------- Accessible exam font-size controls ---------- */
function setupFontSizeControls(){
  const headerLeft = document.querySelector('header.topbar .topbar-left');
  if(!headerLeft || document.getElementById('fontSizeControls')) return;

  const levels = [
    {name:'छोटा', cls:'exam-font-small', label:'छोटा फ़ॉन्ट', text:'A−', buttonClass:'font-size-small'},
    {name:'सामान्य', cls:'exam-font-normal', label:'सामान्य फ़ॉन्ट', text:'A', buttonClass:'font-size-normal'},
    {name:'बड़ा', cls:'exam-font-large', label:'बड़ा फ़ॉन्ट', text:'A+', buttonClass:'font-size-large'},
    {name:'बहुत बड़ा', cls:'exam-font-larger', label:'बहुत बड़ा फ़ॉन्ट', text:'A++', buttonClass:'font-size-larger'}
  ];
  const controls = document.createElement('div');
  controls.id = 'fontSizeControls';
  controls.className = 'font-size-controls';
  controls.setAttribute('role','group');
  controls.setAttribute('aria-label','फ़ॉन्ट का आकार बदलें');

  let current = 'exam-font-normal';
  try{
    const saved = localStorage.getItem('tet-exam-font-size');
    if(levels.some(level => level.cls === saved)) current = saved;
  }catch(_error){ /* Keep the default if storage is unavailable. */ }

  function applyLevel(className){
    levels.forEach(level => document.documentElement.classList.remove(level.cls));
    document.documentElement.classList.add(className);
    current = className;
    levels.forEach(level => {
      const button = controls.querySelector('[data-font-class="' + level.cls + '"]');
      if(button) button.setAttribute('aria-pressed', String(level.cls === current));
    });
    try{ localStorage.setItem('tet-exam-font-size', className); }catch(_error){ /* Optional preference. */ }
  }

  levels.forEach(level => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = level.text;
    button.className = level.buttonClass;
    button.title = level.label;
    button.setAttribute('aria-label',level.label);
    button.setAttribute('data-font-class',level.cls);
    button.setAttribute('aria-pressed','false');
    button.addEventListener('click', () => applyLevel(level.cls));
    controls.appendChild(button);
  });

  headerLeft.insertBefore(controls, headerLeft.firstChild);
  applyLevel(current);
}


// Called once the test's questions have been loaded (see the inline loader script at
// the bottom of each tet-mock-test-N.html) — before this runs, nothing below can be
// interacted with, since nameScreen stays hidden until the loader reveals it.
// `loadedSections` comes from the get_test_questions() RPC and never contains the
// correct-answer field — scoring happens server-side in submitTest(), via the
// score_test_attempt() RPC, which is the only place that ever sees the answer key.
function renderExamPattern(loadedSections){
  const host = document.getElementById('examPatternCard');
  if(!host) return;
  const esc = value => String(value == null ? '' : value).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  const rows = (loadedSections || []).map(section => {
    const count = Array.isArray(section.questions) ? section.questions.length : 0;
    const mode = section.mode || 'bilingual';
    const language = mode === 'hi' ? 'हिंदी' : mode === 'en' ? 'English' : 'हिंदी / English';
    return '<tr><td>' + esc(section.name || 'Section') + '</td><td>' + count + '</td><td>' + language + '</td></tr>';
  });
  const total = (loadedSections || []).reduce((sum, section) => sum + (Array.isArray(section.questions) ? section.questions.length : 0), 0);
  const minutes = Math.round(TOTAL_SECONDS / 60);
  const examName = (document.getElementById('examTitle')?.textContent || 'Mock Test').replace(/\s*\([^)]*\)\s*$/, '').trim();
  host.innerHTML =
    '<div class="exam-pattern-head"><span class="exam-pattern-name">' + esc(examName) + '</span>' +
    '<span class="exam-pattern-summary">परीक्षा पैटर्न / Exam Pattern · ' + total + ' प्रश्न · ' + minutes + ' मिनट</span>' +
    '<span class="exam-pattern-note">हर विषय की भाषा और प्रश्न संख्या नीचे दी गई है</span></div>' +
    '<h2 class="exam-pattern-title">Exam Pattern</h2>' +
    '<table class="exam-pattern-table"><tbody>' + rows.join('') + '</tbody></table>' +
    '<div class="exam-pattern-total">कुल <strong>' + total + '</strong> प्रश्न · <strong>' + total + '</strong> अंक · <strong>' + minutes + '</strong> मिनट · प्रत्येक प्रश्न 1 अंक</div>';
}

function initExam(loadedSections, testId){
  sections = loadedSections;
  examTestId = testId;
  renderExamPattern(loadedSections);

  // CPCT and TET only: carry the course-page language choice into the paper.
  // Legacy TET papers use /tet-mock-test-N.html and don't have a test ID prefix.
  const isLegacyTetPaper = /^\/tet-mock-test-\d+\.html$/i.test(window.location.pathname);
  const isCpctOrTetSeries = /^(?:cpct-exam-|tet[ps]-)/i.test(String(testId || ''));
  if (isLegacyTetPaper || isCpctOrTetSeries) {
    try {
      const savedLanguage = localStorage.getItem('tetLang') || localStorage.getItem('testhub_lang_pref');
      if (savedLanguage === 'hi' || savedLanguage === 'en') {
        const defaultLanguageControl = document.getElementById('defaultLang');
        const questionLanguageControl = document.getElementById('qLangSelect');
        if (defaultLanguageControl) defaultLanguageControl.value = savedLanguage;
        if (questionLanguageControl) questionLanguageControl.value = savedLanguage;
      }
    } catch (_) { /* Use the exam's existing default if storage is unavailable. */ }
  }

  state = sections.map(sec => sec.questions.map(() => ({status:'notVisited', selected:null})));
}

/* ===================== INSTRUCTIONS ===================== */
document.getElementById('agreeBox').addEventListener('change', function(){
  document.getElementById('beginBtn').disabled = !this.checked;
});

let candidateName = '';

function proceedToInstructions(){
  const nameInput = document.getElementById('candidateNameInput');
  const name = nameInput.value.trim();
  const errorEl = document.getElementById('nameError');
  if(!name){
    errorEl.textContent = 'Please enter your name to continue.';
    return;
  }
  errorEl.textContent = '';
  candidateName = name;
  document.getElementById('candidateNameFooter').textContent = candidateName;
  document.getElementById('candidateNameSidebar').textContent = candidateName;
  document.getElementById('nameScreen').style.display = 'none';
  document.getElementById('instructionsScreen').style.display = 'block';
}

function beginTest(){
  defaultLang = document.getElementById('defaultLang').value || 'en';
  document.getElementById('qLangSelect').value = defaultLang;
  document.getElementById('instructionsScreen').style.display = 'none';
  document.getElementById('testScreen').style.display = 'block';
  buildSectionTabs();
  goToQuestion(0,0);
  startTimer();
}

/* ===================== TIMER ===================== */
function startTimer(){
  updateTimerDisplay();
  timerInterval = setInterval(() => {
    timeLeft--;
    updateTimerDisplay();
    if(timeLeft <= 0){
      clearInterval(timerInterval);
      submitTest(true);
    }
  }, 1000);
}
function updateTimerDisplay(){
  const m = Math.floor(timeLeft/60).toString().padStart(2,'0');
  const s = (timeLeft%60).toString().padStart(2,'0');
  document.getElementById('timerDisplay').textContent = `Time Left : ${m}:${s}`;
}

/* ===================== NAVIGATION / RENDER ===================== */
function buildSectionTabs(){
  const wrap = document.getElementById('sectionTabs');
  wrap.innerHTML = '';
  sections.forEach((sec, i) => {
    const tab = document.createElement('div');
    tab.className = 'section-tab' + (i === curSection ? ' active' : '');
    tab.textContent = sec.name.toUpperCase();
    tab.onclick = () => goToQuestion(i, 0);
    wrap.appendChild(tab);
  });
}

function goToQuestion(secIdx, qIdx){
  curSection = secIdx;
  curQuestion = qIdx;
  if(state[secIdx][qIdx].status === 'notVisited'){
    state[secIdx][qIdx].status = 'notAnswered';
  }
  buildSectionTabs();
  renderQuestion();
  renderPalette();
  renderLegendCounts();
}

function renderQuestion(){
  if (!sections || !sections[curSection]) return; // language toggle can fire before the test loads
  const item = sections[curSection].questions[curQuestion];
  const mode = sections[curSection].mode || 'bilingual';
  const langBar = document.getElementById('langBarWrap');
  const hasBothLanguages = !!(item && item.en && item.hi);
  const isTetPaper = /^\/tet-mock-test-\d+\.html$/i.test(window.location.pathname) || /^(?:tet[ps]-)/i.test(String(examTestId || ''));
  let lang;
  // TET papers must always expose the language selector. Some TET sections are
  // tagged with a single-language mode even though their question rows contain
  // both translations; the old mode check incorrectly hid the selector.
  if(isTetPaper || hasBothLanguages || mode === 'bilingual'){
    langBar.style.display = 'flex';
    const selector = document.getElementById('qLangSelect');
    lang = selector.value || defaultLang || 'en';
    try {
      localStorage.setItem('tetLang', lang);
      localStorage.setItem('testhub_lang_pref', lang);
    } catch (_) {}
  } else {
    langBar.style.display = 'none';
    lang = mode;
  }
  const data = item[lang] || item.en || item.hi;
  document.getElementById('qNoLabel').textContent = `Question No. ${curQuestion+1}`;
  document.getElementById('qText').textContent = data.q;
  const optWrap = document.getElementById('optionsList');
  optWrap.innerHTML = '';
  const saved = state[curSection][curQuestion].selected;
  data.options.forEach((opt, i) => {
    const id = `opt_${curSection}_${curQuestion}_${i}`;
    const label = document.createElement('label');
    label.className = 'option';
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = `q_${curSection}_${curQuestion}`;
    input.id = id;
    input.value = i;
    input.checked = saved === i;
    input.addEventListener('change', () => {
      state[curSection][curQuestion].selected = i;
    });
    const span = document.createElement('span');
    span.textContent = opt;
    label.appendChild(input);
    label.appendChild(document.createTextNode(' '));
    label.appendChild(span);
    optWrap.appendChild(label);
  });
  document.getElementById('sidebarSectionName').textContent = sections[curSection].name.toUpperCase();
}

function renderPalette(){
  const wrap = document.getElementById('palette');
  wrap.innerHTML = '';
  sections[curSection].questions.forEach((_, i) => {
    const st = state[curSection][i].status;
    const btn = document.createElement('div');
    btn.className = 'qnum ' + (i === curQuestion ? 'current' : '');
    btn.style.background = colorForStatus(st);
    btn.textContent = i+1;
    btn.onclick = () => goToQuestion(curSection, i);
    wrap.appendChild(btn);
  });
}

function colorForStatus(st){
  switch(st){
    case 'answered': return 'var(--green)';
    case 'notAnswered': return 'var(--red)';
    case 'marked': return 'var(--purple)';
    case 'answeredMarked': return 'var(--purple)';
    default: return 'var(--grey)';
  }
}

function renderLegendCounts(){
  let answered=0, notAnswered=0, notVisited=0, marked=0;
  state.forEach(sec => sec.forEach(q => {
    if(q.status === 'answered') answered++;
    else if(q.status === 'notAnswered') notAnswered++;
    else if(q.status === 'notVisited') notVisited++;
    else if(q.status === 'marked' || q.status === 'answeredMarked') marked++;
  }));
  document.getElementById('cntAnswered').textContent = answered;
  document.getElementById('cntNotAnswered').textContent = notAnswered;
  document.getElementById('cntNotVisited').textContent = notVisited;
  document.getElementById('cntMarked').textContent = marked;
}

/* ===================== ACTIONS ===================== */
function saveAndNext(){
  const cell = state[curSection][curQuestion];
  cell.status = cell.selected !== null ? 'answered' : 'notAnswered';
  advance();
}
function clearResponse(){
  state[curSection][curQuestion].selected = null;
  state[curSection][curQuestion].status = 'notAnswered';
  renderQuestion();
  renderPalette();
  renderLegendCounts();
}
function markForReviewAndNext(){
  const cell = state[curSection][curQuestion];
  cell.status = cell.selected !== null ? 'answeredMarked' : 'marked';
  advance();
}
function advance(){
  const qs = sections[curSection].questions;
  if(curQuestion < qs.length - 1){
    goToQuestion(curSection, curQuestion+1);
  } else if(curSection < sections.length - 1){
    goToQuestion(curSection+1, 0);
  } else {
    renderPalette();
    renderLegendCounts();
  }
}
function prevQuestion(){
  if(curQuestion > 0){
    goToQuestion(curSection, curQuestion-1);
  } else if(curSection > 0){
    const prevSec = curSection - 1;
    goToQuestion(prevSec, sections[prevSec].questions.length - 1);
  }
}

/* ===================== SUBMIT / RESULT ===================== */
function confirmSubmit(){
  if(confirm('Are you sure you want to submit the test? You will not be able to make changes after submission.')){
    submitTest(false);
  }
}

// Scoring happens in Postgres (score_test_attempt RPC), not here — the browser never
// holds the answer key, so there's nothing for a student to read out of dev tools.
async function submitTest(autoSubmitted){
  if(submitted) return;
  submitted = true;
  clearInterval(timerInterval);
  document.getElementById('testScreen').style.display = 'none';
  document.getElementById('resultScreen').style.display = 'block';

  document.getElementById('resultCandidateLine').textContent = 'Candidate: ' + candidateName;
  document.getElementById('resultSummaryLine').textContent = 'Calculating your result…';
  document.getElementById('resScore').textContent = '—';
  document.getElementById('resCorrect').textContent = '—';
  document.getElementById('resIncorrect').textContent = '—';
  document.getElementById('resUnattempted').textContent = '—';
  document.querySelector('#secBreakdownTable tbody').innerHTML = '';

  const answers = state.map(sec => sec.map(q => q.selected));

  const { data, error } = await supabaseClient.rpc('score_test_attempt', {
    p_test_id: examTestId,
    p_answers: answers,
  });

  if(error || !data){
    const summary = document.getElementById('resultSummaryLine');
    summary.textContent = '';
    summary.append('Could not calculate your result — please check your connection. ');
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'btn btn-primary';
    retryBtn.textContent = 'Retry';
    retryBtn.onclick = () => { submitted = false; submitTest(autoSubmitted); };
    summary.appendChild(retryBtn);
    return;
  }

  window.lastScoreData = data; // pages that add an answer review (CPCT) read data.key from here
  document.getElementById('resultSummaryLine').textContent = autoSubmitted
    ? 'Time is up — your test was submitted automatically.'
    : 'Your test has been submitted successfully.';
  document.getElementById('resScore').textContent = data.score;
  document.getElementById('resCorrect').textContent = data.totalCorrect;
  document.getElementById('resIncorrect').textContent = data.totalIncorrect;
  document.getElementById('resUnattempted').textContent = data.totalUnattempted;

  const tbody = document.querySelector('#secBreakdownTable tbody');
  tbody.innerHTML = '';
  (data.rows || []).forEach(r => {
    const tr = document.createElement('tr');
    [r.name, r.total, r.c, r.ic, r.un].forEach(val => {
      const td = document.createElement('td');
      td.textContent = val;
      tr.appendChild(td);
    });
    tbody.appendChild(tr);
  });

  if (window.showCutoffBox) showCutoffBox(examTestId, Number(data.score), document.getElementById('secBreakdownTable'), examProfile);
}


// Add controls to every test page that uses the shared exam engine.
setupFontSizeControls();
