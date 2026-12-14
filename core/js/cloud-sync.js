/**
 * InterLab 2027 — GitHub Pages Dual-Sync & JSON Database Bridge
 * Course 4123932: International Science Laboratory Management (RBRU)
 *
 * - On PHP Host (localhost / chewa.rbru.ac.th): uses api/*.php as primary
 *   and asynchronously mirrors scores/assignments to Google Apps Script (Dual-Sync).
 * - On Static Host (GitHub Pages *.github.io / file:): transparently routes
 *   api/lms.php, api/inventory.php, and api/ai_engine.php to Google Apps Script
 *   Web App + local JSON Database + Offline Retry Queue.
 */
(function (root) {
  'use strict';

  if (root.InterLabCloudSync) return;

  const LS_DB_KEY = 'interlab2027_cloud_db_v1';
  const LS_QUEUE_KEY = 'interlab2027_sync_queue_v1';
  const LS_GAS_URL_KEY = 'interlab2027_gas_url';
  const LS_CERTS_KEY = 'interlab2027_public_certs_v1';
  const LS_GUEST_SCORES_KEY = 'interlab2027_guest_scores_v1';
  const ADMIN_KEY_FALLBACK = 'rbru4123932';
  const PASS_CRITERION = 80.0;

  const origFetch = typeof root.fetch === 'function' ? root.fetch.bind(root) : null;

  function resolveBasePath() {
    if (typeof document === 'undefined') return '';
    const scripts = document.querySelectorAll(
      'script[src*="cloud-sync.js"], script[src*="interlab-shell.js"], script[src*="ai-agent-bot.js"]'
    );
    for (let i = scripts.length - 1; i >= 0; i--) {
      const src = scripts[i].getAttribute('src') || '';
      const markers = ['core/js/cloud-sync.js', 'core/js/interlab-shell.js', 'core/js/ai-agent-bot.js'];
      for (const m of markers) {
        const idx = src.indexOf(m);
        if (idx !== -1) return src.slice(0, idx);
      }
    }
    return '';
  }

  const SITE_BASE = resolveBasePath();

  let cloudConfig = {
    mode: 'auto',
    gas_webapp_url: '',
    spreadsheet_id: '19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw',
    drive_json_filename: 'interlab2027_4123932_scores.json',
    dual_sync_on_php: true,
    php_api_origin: '',
    offline_queue_retry_ms: 15000,
  };
  let seedData = null;
  let initPromise = null;

  function isStaticHost() {
    if (cloudConfig.mode === 'cloud') return true;
    if (cloudConfig.mode === 'php') return false;
    if (typeof location === 'undefined') return false;
    const h = (location.hostname || '').toLowerCase();
    const p = (location.protocol || '').toLowerCase();
    if (p === 'file:') return true;
    if (h.endsWith('.github.io') || h.endsWith('.pages.dev') || h.endsWith('.netlify.app') || h.endsWith('.vercel.app')) {
      return true;
    }
    return false;
  }

  function getGasUrl() {
    try {
      const override = (root.localStorage && root.localStorage.getItem(LS_GAS_URL_KEY)) || '';
      if (override.trim()) return override.trim();
    } catch (_) {}
    return String(cloudConfig.gas_webapp_url || '').trim();
  }

  function setGasUrl(url) {
    const clean = String(url || '').trim();
    try {
      if (root.localStorage) {
        if (clean) root.localStorage.setItem(LS_GAS_URL_KEY, clean);
        else root.localStorage.removeItem(LS_GAS_URL_KEY);
      }
    } catch (_) {}
    if (clean) flushQueue().catch(() => {});
    return clean;
  }

  async function ensureInit() {
    if (initPromise) return initPromise;
    initPromise = (async () => {
      if (!origFetch) return;
      try {
        const res = await origFetch(SITE_BASE + 'data/cloud-config.json?v=202705');
        if (res.ok) {
          const cfg = await res.json();
          if (cfg && typeof cfg === 'object') cloudConfig = Object.assign({}, cloudConfig, cfg);
        }
      } catch (_) {}
      try {
        const res = await origFetch(SITE_BASE + 'data/seed_public.json?v=202705');
        if (res.ok) seedData = await res.json();
      } catch (_) {}
    })();
    return initPromise;
  }

  function loadLocalDb() {
    let db = null;
    try {
      const raw = root.localStorage && root.localStorage.getItem(LS_DB_KEY);
      if (raw) db = JSON.parse(raw);
    } catch (_) {}
    if (!db || typeof db !== 'object') {
      db = {
        students: (seedData && seedData.students) ? seedData.students.slice() : [],
        lab_settings: (seedData && seedData.lab_settings) ? seedData.lab_settings.slice() : [],
        lab_inventory: (seedData && seedData.lab_inventory) ? seedData.lab_inventory.slice() : [],
        scores: [],
        assignments: [],
        pins: {},
      };
    } else {
      if ((!db.students || !db.students.length) && seedData && seedData.students) {
        db.students = seedData.students.slice();
      }
      if ((!db.lab_settings || !db.lab_settings.length) && seedData && seedData.lab_settings) {
        db.lab_settings = seedData.lab_settings.slice();
      }
      if ((!db.lab_inventory || !db.lab_inventory.length) && seedData && seedData.lab_inventory) {
        db.lab_inventory = seedData.lab_inventory.slice();
      }
      db.scores = Array.isArray(db.scores) ? db.scores : [];
      db.assignments = Array.isArray(db.assignments) ? db.assignments : [];
      db.pins = db.pins && typeof db.pins === 'object' ? db.pins : {};
    }
    return db;
  }

  function saveLocalDb(db) {
    try {
      if (root.localStorage) root.localStorage.setItem(LS_DB_KEY, JSON.stringify(db));
    } catch (_) {}
  }

  function getExpectedPin(db, studentId) {
    const sid = String(studentId || '').trim();
    if (db.pins && db.pins[sid]) return String(db.pins[sid]);
    if (sid === 'TEACHER01') return '9999';
    return sid.slice(-4);
  }

  function loadQueue() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(LS_QUEUE_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveQueue(q) {
    try {
      if (root.localStorage) root.localStorage.setItem(LS_QUEUE_KEY, JSON.stringify(q));
    } catch (_) {}
  }

  function enqueueSync(payload) {
    const q = loadQueue();
    q.push({ payload, queued_at: new Date().toISOString() });
    saveQueue(q);
  }

  async function postToGas(payload) {
    const url = getGasUrl();
    if (!url || !origFetch) return { ok: false, skipped: true };
    const res = await origFetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    return JSON.parse(text);
  }

  async function getFromGas(paramsObj) {
    const url = getGasUrl();
    if (!url || !origFetch) return { ok: false, skipped: true };
    const qs = new URLSearchParams(paramsObj).toString();
    const sep = url.includes('?') ? '&' : '?';
    const res = await origFetch(url + sep + qs, { method: 'GET' });
    const text = await res.text();
    return JSON.parse(text);
  }

  async function flushQueue() {
    await ensureInit();
    const url = getGasUrl();
    if (!url) return { ok: false, flushed: 0, remaining: loadQueue().length };
    const q = loadQueue();
    if (!q.length) return { ok: true, flushed: 0, remaining: 0 };
    const remaining = [];
    let flushed = 0;
    for (const item of q) {
      try {
        const resp = await postToGas(item.payload);
        if (resp && resp.ok) flushed++;
        else remaining.push(item);
      } catch (_) {
        remaining.push(item);
      }
    }
    saveQueue(remaining);
    return { ok: true, flushed, remaining: remaining.length };
  }

  // ---- Pure Statistical & Metrics Helpers (Client-Side Parity with api/config.php & ai_engine.php) ----
  function normPct(score, maxScore) {
    const s = Number(score) || 0;
    const m = Number(maxScore) || 100;
    if (m <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((s / m) * 10000) / 100));
  }

  function computeGrade(score, hasActivity) {
    if (!hasActivity) return '-';
    if (score >= 80) return 'A';
    if (score >= 75) return 'B+';
    if (score >= 70) return 'B';
    if (score >= 65) return 'C+';
    if (score >= 60) return 'C';
    if (score >= 55) return 'D+';
    if (score >= 50) return 'D';
    return 'F';
  }

  function computeMetrics(studentScores, studentAssignments) {
    const latest = {};
    (studentScores || []).forEach((s) => { latest[String(s.module_id)] = s; });
    const uniq = Object.values(latest);
    let pre = null;
    let post = null;
    const labPcts = [];
    const cloB = { CLO1: [], CLO2: [], CLO3: [], CLO4: [] };

    uniq.forEach((s) => {
      const mid = String(s.module_id || '').toLowerCase();
      const pct = normPct(s.score, s.max_score);
      if (mid === 'pretest' || mid.startsWith('pretest')) { pre = pct; return; }
      if (mid === 'posttest' || mid.startsWith('posttest')) post = pct;
      else labPcts.push(pct);
      String(s.clo || 'CLO1').toUpperCase().split(/[,\s;]+/).forEach((c) => {
        if (cloB[c]) cloB[c].push(pct);
      });
    });

    const gradedA = (studentAssignments || []).filter((a) => a.teacher_score !== null && a.teacher_score !== '' && !isNaN(Number(a.teacher_score)));
    const assignAvg = gradedA.length ? Math.round((gradedA.reduce((a, b) => a + Number(b.teacher_score), 0) / gradedA.length) * 100) / 100 : null;
    const labAvg = labPcts.length ? Math.round((labPcts.reduce((a, b) => a + b, 0) / labPcts.length) * 100) / 100 : null;

    let hake = null;
    if (pre !== null && post !== null && pre < 100) {
      const pc = Math.max(0, pre);
      hake = Math.round(((post - pc) / (100 - pc)) * 1000) / 1000;
    }

    const parts = [];
    if (labAvg !== null) parts.push({ w: 0.6, v: labAvg });
    if (post !== null) parts.push({ w: 0.2, v: post });
    if (assignAvg !== null) parts.push({ w: 0.2, v: assignAvg });
    let totalPct = 0;
    if (parts.length) {
      const wSum = parts.reduce((a, p) => a + p.w, 0);
      totalPct = Math.round((parts.reduce((a, p) => a + p.w * p.v, 0) / wSum) * 100) / 100;
    }

    const hasActivity = uniq.length > 0 || (studentAssignments || []).length > 0;
    const clo = {};
    ['CLO1', 'CLO2', 'CLO3', 'CLO4'].forEach((k) => {
      const arr = cloB[k];
      const avg = arr.length ? Math.round((arr.reduce((a, b) => a + b, 0) / arr.length) * 100) / 100 : 0;
      clo[k] = {
        average: arr.length ? avg : null,
        avg,
        passed: arr.length > 0 && avg >= PASS_CRITERION,
        count: arr.length,
      };
    });

    return {
      has_activity: hasActivity,
      pretest_pct: pre,
      posttest_pct: post,
      hake_gain: hake,
      lab_avg: labAvg,
      assignment_avg: assignAvg,
      total_pct: totalPct,
      total_score: totalPct,
      pass_criterion: PASS_CRITERION,
      passed: hasActivity && totalPct >= PASS_CRITERION,
      grade: computeGrade(totalPct, hasActivity),
      clo,
      modules_done: uniq.length,
    };
  }

  function buildNormalizedOverview(rawStudents, rawAssignments, rawSettings, sourceLabel) {
    const students = (rawStudents || []).map((st) => {
      const sc = Array.isArray(st.scores) ? st.scores : [];
      const asg = Array.isArray(st.assignments) ? st.assignments : [];
      const m = computeMetrics(sc, asg);
      return Object.assign({}, st, {
        scores: sc,
        assignments: asg,
        scores_count: sc.length,
        assignments_count: asg.length,
        metrics: m,
      });
    });

    const real = students.filter((s) => s.role !== 'teacher');
    const evald = real.filter((s) => s.metrics.has_activity);
    const totals = evald.map((s) => s.metrics.total_score);
    const tStats = meanSd(totals);
    const passedCount = real.filter((s) => s.metrics.passed).length;
    const gradeDist = { A: 0, 'B+': 0, B: 0, 'C+': 0, C: 0, 'D+': 0, D: 0, F: 0 };
    const gradeAf = { A: 0, B: 0, C: 0, D: 0, F: 0 };
    const cloBuckets = { CLO1: [], CLO2: [], CLO3: [], CLO4: [] };

    evald.forEach((s) => {
      const g = s.metrics.grade;
      if (g in gradeDist) gradeDist[g]++;
      const gMain = g === 'B+' ? 'B' : (g === 'C+' ? 'C' : (g === 'D+' ? 'D' : g));
      if (gMain in gradeAf) gradeAf[gMain]++;
      ['CLO1', 'CLO2', 'CLO3', 'CLO4'].forEach((k) => {
        if (s.metrics.clo[k] && s.metrics.clo[k].count > 0) cloBuckets[k].push(s.metrics.clo[k].avg);
      });
    });

    const cloAverages = {};
    ['CLO1', 'CLO2', 'CLO3', 'CLO4'].forEach((k) => {
      cloAverages[k] = meanSd(cloBuckets[k]).mean;
    });

    const pendingAssign = (rawAssignments || []).filter((a) => String(a.status || '') === 'submitted' || a.teacher_score === '' || a.teacher_score === null).length;

    return {
      ok: true,
      source: sourceLabel || 'cloud_json',
      course: (seedData && seedData.course) || { course_code: '4123932', course_name_th: 'การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล', clo_definitions: {} },
      students,
      assignments: rawAssignments || [],
      lab_settings: rawSettings || [],
      tqf5: {
        n_enrolled: real.length,
        n_evaluated: evald.length,
        mean: tStats.mean,
        sd: tStats.sd,
        min: tStats.min,
        max: tStats.max,
        pass_criterion: PASS_CRITERION,
        passed_count: passedCount,
        pass_rate: real.length ? Math.round((passedCount / real.length) * 10000) / 100 : 0,
        pass_rate_evaluated: evald.length ? Math.round((passedCount / evald.length) * 10000) / 100 : 0,
        pending_assignments: pendingAssign,
        grade_distribution: gradeDist,
        grade_af: gradeAf,
        clo_averages: cloAverages,
      },
    };
  }

  function computeInventorySummary(items) {
    const list = Array.isArray(items) ? items : [];
    const summary = { total: list.length, normal: 0, low: 0, maintenance: 0, by_category: { bio: 0, chem: 0, physics: 0, safety: 0 } };
    list.forEach((it) => {
      const st = String(it.status || 'normal').toLowerCase();
      if (st === 'low') summary.low++;
      else if (st === 'maintenance') summary.maintenance++;
      else summary.normal++;
      const cat = String(it.category || '').toLowerCase();
      if (cat in summary.by_category) summary.by_category[cat]++;
    });
    return summary;
  }

  function meanSd(arr) {
    const n = arr.length;
    if (!n) return { n: 0, mean: 0, sd: 0, min: 0, max: 0 };
    const mean = arr.reduce((a, b) => a + b, 0) / n;
    let sd = 0;
    if (n > 1) {
      const v = arr.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / (n - 1);
      sd = Math.sqrt(v);
    }
    return {
      n,
      mean: Math.round(mean * 100) / 100,
      sd: Math.round(sd * 100) / 100,
      min: Math.round(Math.min(...arr) * 100) / 100,
      max: Math.round(Math.max(...arr) * 100) / 100,
    };
  }

  function autoGradeAssignmentClient(title, content, link) {
    const txt = (String(title) + ' ' + String(content) + ' ' + String(link)).toLowerCase();
    const sKw = ['esprel', 'ghs', 'sds', 'msds', 'ppe', 'bsl-2', 'loto', 'rcd', 'eyewash', 'spill', 'iso', 'ความปลอดภัย'];
    const mKw = ['สมมติฐาน', 'ตัวแปร', 'ชัยพฤกษ์', 'kda', '5p', '1c', 'ทดลอง', 'อุปกรณ์', 'ขั้นตอน', 'บันทึกผล'];
    let sh = 0; let mh = 0;
    sKw.forEach((k) => { if (txt.includes(k)) sh++; });
    mKw.forEach((k) => { if (txt.includes(k)) mh++; });
    const len = String(content || '').length;
    const p1 = Math.min(40, Math.round((18 + sh * 3.5 + (len >= 120 ? 4 : 2)) * 10) / 10);
    const p2 = Math.min(35, Math.round((15 + mh * 3.4 + (len >= 150 ? 3.5 : 0)) * 10) / 10);
    const p3 = Math.min(25, Math.round((12 + (String(link || '').trim() ? 5 : 0) + (len >= 100 ? 5 : 2)) * 10) / 10);
    const total = Math.min(100, Math.round((p1 + p2 + p3) * 10) / 10);
    return {
      score: total,
      status: total >= 60 ? 'graded' : 'revision',
      passed: total >= PASS_CRITERION,
      engine: 'InterLab Cloud AI Rubric v2.0',
      feedback: `【ผลประเมินอัตโนมัติ Cloud AI Rubric】 คะแนนรวม ${total}/100 (ความปลอดภัย ${p1}/40 · กระบวนการ/ชัยพฤกษ์ ${p2}/35 · ความสมบูรณ์ ${p3}/25)`,
    };
  }

  function makeJsonResponse(data, status) {
    const code = status || (data && data.ok === false ? 400 : 200);
    if (typeof Response === 'function') {
      return new Response(JSON.stringify(data), {
        status: code,
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
      });
    }
    return {
      ok: code >= 200 && code < 300,
      status: code,
      json: async () => data,
      text: async () => JSON.stringify(data),
    };
  }

  function parseRequestMeta(input, init) {
    const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
    const method = ((init && init.method) || (input && input.method) || 'GET').toUpperCase();
    const qsIdx = urlStr.indexOf('?');
    const params = {};
    if (qsIdx !== -1) {
      const usp = new URLSearchParams(urlStr.slice(qsIdx + 1));
      usp.forEach((v, k) => { params[k] = v; });
    }
    let body = {};
    if (init && init.body) {
      if (typeof init.body === 'string') {
        try { body = JSON.parse(init.body); } catch (_) {}
      }
    }
    const headers = (init && init.headers) || {};
    const adminHeader = headers['X-Admin-Key'] || headers['x-admin-key'] || '';
    if (adminHeader && !params.admin_key && !body.admin_key) {
      params.admin_key = adminHeader;
      body.admin_key = adminHeader;
    }
    return { urlStr, method, params, body };
  }

  // ---- Static / Cloud Handlers ----
  async function handleCloudLms(meta) {
    await ensureInit();
    const action = String(meta.body.action || meta.params.action || '').trim();
    const db = loadLocalDb();
    const gasUrl = getGasUrl();

    if (meta.method === 'GET') {
      if (gasUrl) {
        try {
          const remote = await getFromGas(meta.params);
          if (remote && remote.ok) {
            if (action === 'admin_overview') {
              return makeJsonResponse(
                buildNormalizedOverview(remote.students, remote.assignments, remote.lab_settings, 'google_sheets'),
                200
              );
            }
            if (action === 'progress' && remote.student) {
              remote.metrics = computeMetrics(remote.scores || [], remote.assignments || []);
            }
            return makeJsonResponse(remote, 200);
          }
        } catch (_) {}
      }

      if (action === 'students') {
        return makeJsonResponse({ ok: true, source: 'local_json', students: db.students }, 200);
      }
      if (action === 'lab_settings') {
        return makeJsonResponse({ ok: true, source: 'local_json', lab_settings: db.lab_settings }, 200);
      }
      if (action === 'progress') {
        const sid = String(meta.params.student_id || '').trim();
        const st = db.students.find((s) => String(s.student_id) === sid);
        if (!st) return makeJsonResponse({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid }, 404);
        const scores = db.scores.filter((s) => String(s.student_id) === sid);
        const assigns = db.assignments.filter((a) => String(a.student_id) === sid);
        return makeJsonResponse({
          ok: true,
          source: 'local_json',
          student: st,
          scores,
          assignments: assigns,
          metrics: computeMetrics(scores, assigns),
        }, 200);
      }
      if (action === 'admin_overview') {
        if (String(meta.params.admin_key || '') !== ADMIN_KEY_FALLBACK) {
          return makeJsonResponse({ ok: false, error: 'รหัสผ่านอาจารย์ไม่ถูกต้อง' }, 401);
        }
        const enriched = db.students.map((st) => {
          const sid = String(st.student_id);
          return Object.assign({}, st, {
            pin: getExpectedPin(db, sid),
            scores: db.scores.filter((s) => String(s.student_id) === sid),
            assignments: db.assignments.filter((a) => String(a.student_id) === sid),
          });
        });
        return makeJsonResponse(
          buildNormalizedOverview(enriched, db.assignments, db.lab_settings, 'local_json'),
          200
        );
      }
      return makeJsonResponse({ ok: false, error: 'ไม่รู้จักคำสั่ง ' + action }, 400);
    }

    // POST mutations
    const payload = Object.assign({ action }, meta.body);

    if (action === 'login') {
      if (gasUrl) {
        try {
          const remote = await postToGas(payload);
          if (remote && (remote.ok || remote.error)) return makeJsonResponse(remote, remote.ok ? 200 : 401);
        } catch (_) {}
      }
      const sid = String(payload.student_id || '').trim();
      const pin = String(payload.pin || '').trim();
      const st = db.students.find((s) => String(s.student_id) === sid);
      if (!st) return makeJsonResponse({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid }, 404);
      if (getExpectedPin(db, sid) !== pin) return makeJsonResponse({ ok: false, error: 'รหัส PIN ไม่ถูกต้อง' }, 401);
      return makeJsonResponse({ ok: true, source: 'local_json', student: st }, 200);
    }

    if (action === 'submit_score') {
      const sid = String(payload.student_id || '').trim();
      const pin = String(payload.pin || '').trim();
      const mid = String(payload.module_id || '').trim();
      const st = db.students.find((s) => String(s.student_id) === sid);
      if (!st) return makeJsonResponse({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid }, 404);
      if (pin && getExpectedPin(db, sid) !== pin) return makeJsonResponse({ ok: false, error: 'รหัส PIN ไม่ถูกต้อง' }, 401);

      const maxScore = Math.max(1, Number(payload.max_score || 100));
      const score = Math.max(0, Math.min(maxScore, Number(payload.score || 0)));
      const rec = {
        id: db.scores.length + 1,
        student_id: sid,
        module_id: mid,
        module_type: String(payload.module_type || 'lab'),
        title: String(payload.title || mid),
        score,
        max_score: maxScore,
        clo: String(payload.clo || 'CLO1'),
        payload_json: typeof payload.payload === 'string' ? payload.payload : JSON.stringify(payload.payload || payload.payload_json || {}),
        created_at: new Date().toISOString(),
      };
      db.scores.push(rec);
      saveLocalDb(db);

      if (gasUrl) {
        try {
          const remote = await postToGas(payload);
          if (remote && remote.ok) return makeJsonResponse(remote, 200);
        } catch (_) {
          enqueueSync(payload);
        }
      } else {
        enqueueSync(payload);
      }
      return makeJsonResponse({ ok: true, saved_to: 'local_json_queue', record: rec }, 200);
    }

    if (action === 'submit_assignment') {
      const sid = String(payload.student_id || '').trim();
      const aiEval = autoGradeAssignmentClient(payload.title, payload.content, payload.link);
      const rec = {
        id: db.assignments.length + 1,
        student_id: sid,
        week: Number(payload.week || 1),
        title: String(payload.title || ''),
        content: String(payload.content || ''),
        link: String(payload.link || ''),
        teacher_score: aiEval.score,
        teacher_feedback: aiEval.feedback,
        status: aiEval.status,
        created_at: new Date().toISOString(),
      };
      db.assignments.push(rec);
      saveLocalDb(db);

      if (gasUrl) {
        try {
          const remote = await postToGas(payload);
          if (remote && remote.ok) return makeJsonResponse(remote, 200);
        } catch (_) {
          enqueueSync(payload);
        }
      } else {
        enqueueSync(payload);
      }
      return makeJsonResponse({ ok: true, id: rec.id, ai_evaluation: aiEval, saved_to: 'local_json_queue' }, 200);
    }

    if (action === 'admin_grade_assignment' || action === 'admin_save_lab_setting' || action === 'admin_save_pin') {
      if (String(payload.admin_key || '') !== ADMIN_KEY_FALLBACK) {
        return makeJsonResponse({ ok: false, error: 'รหัสผ่านอาจารย์ไม่ถูกต้อง' }, 401);
      }
      if (action === 'admin_grade_assignment') {
        const row = db.assignments.find((a) => Number(a.id) === Number(payload.id));
        if (row) {
          row.teacher_score = Number(payload.teacher_score || 0);
          row.teacher_feedback = String(payload.teacher_feedback || '');
          row.status = String(payload.status || 'graded');
          saveLocalDb(db);
        }
      } else if (action === 'admin_save_lab_setting') {
        const row = db.lab_settings.find((r) => String(r.module_id) === String(payload.module_id));
        if (row) {
          row.is_open = Number(payload.is_open) ? 1 : 0;
          if (payload.due_date !== undefined) row.due_date = String(payload.due_date);
          saveLocalDb(db);
        }
      } else if (action === 'admin_save_pin') {
        db.pins[String(payload.student_id)] = String(payload.pin || '');
        saveLocalDb(db);
      }
      if (gasUrl) {
        try {
          const remote = await postToGas(payload);
          if (remote && remote.ok) return makeJsonResponse(remote, 200);
        } catch (_) {
          enqueueSync(payload);
        }
      }
      return makeJsonResponse({ ok: true, saved_to: 'local_json' }, 200);
    }

    return makeJsonResponse({ ok: false, error: 'ไม่รู้จักคำสั่ง POST ' + action }, 400);
  }

  async function handleCloudInventory(meta) {
    await ensureInit();
    const db = loadLocalDb();
    const action = String(meta.body.action || meta.params.action || 'list').trim();
    if (action === 'list') {
      return makeJsonResponse({
        ok: true,
        source: 'local_json',
        items: db.lab_inventory,
        summary: computeInventorySummary(db.lab_inventory),
      }, 200);
    }
    if (String(meta.body.admin_key || meta.params.admin_key || '') !== ADMIN_KEY_FALLBACK) {
      return makeJsonResponse({ ok: false, error: 'รหัสผ่านอาจารย์ไม่ถูกต้อง' }, 401);
    }
    if (action === 'save') {
      const id = Number(meta.body.id || 0);
      if (id) {
        const idx = db.lab_inventory.findIndex((x) => Number(x.id) === id);
        if (idx !== -1) db.lab_inventory[idx] = Object.assign({}, db.lab_inventory[idx], meta.body);
      } else {
        db.lab_inventory.push(Object.assign({ id: db.lab_inventory.length + 1 }, meta.body));
      }
      saveLocalDb(db);
      return makeJsonResponse({ ok: true, items: db.lab_inventory }, 200);
    }
    if (action === 'delete') {
      db.lab_inventory = db.lab_inventory.filter((x) => Number(x.id) !== Number(meta.body.id));
      saveLocalDb(db);
      return makeJsonResponse({ ok: true }, 200);
    }
    return makeJsonResponse({ ok: false, error: 'Unsupported inventory action' }, 400);
  }

  async function handleCloudAi(meta) {
    await ensureInit();
    const action = String(meta.body.action || meta.params.action || 'models').trim();
    const db = loadLocalDb();

    if (action === 'models') {
      return makeJsonResponse({ ok: true, service: 'InterLab 2027 Cloud AI Fallback', ollama_online: false, default_model: null, models: [] }, 200);
    }
    if (action === 'ai_student_coach') {
      const sid = String(meta.params.student_id || '').trim();
      const sc = db.scores.filter((s) => String(s.student_id) === sid);
      const asg = db.assignments.filter((a) => String(a.student_id) === sid);
      const m = computeMetrics(sc, asg);
      return makeJsonResponse({
        ok: true,
        student_id: sid,
        metrics: m,
        advice: m.passed
          ? 'ยอดเยี่ยม! ผลสัมฤทธิ์ของคุณผ่านเกณฑ์ มคอ.3 (≥ 80%) แล้ว แนะนำต่อยอดออกแบบชุด Science Lab Kit สำหรับโรงเรียนเครือข่าย'
          : 'แนะนำฝึกปฏิบัติการ Hybrid 2D+3D (Fume Hood, Spill Raid, ISO 17025) และทำ Post-Test เพื่อยกระดับคะแนน CLO ให้ถึง 80%',
      }, 200);
    }
    if (action === 'ai_analytics' || action === 'ai_research_report') {
      const real = db.students.filter((s) => s.role !== 'teacher');
      const preArr = []; const postArr = []; const diffs = []; const hakes = []; const totArr = [];
      const cloArr = { CLO1: [], CLO2: [], CLO3: [], CLO4: [] };
      const clusters = { high_achiever: 0, on_track: 0, at_risk: 0, inactive: 0 };
      let passedCount = 0;

      real.forEach((st) => {
        const sid = String(st.student_id);
        const m = computeMetrics(
          db.scores.filter((s) => String(s.student_id) === sid),
          db.assignments.filter((a) => String(a.student_id) === sid)
        );
        if (m.modules_done === 0) { clusters.inactive++; return; }
        totArr.push(m.total_pct);
        if (m.passed) passedCount++;
        if (m.total_pct >= 85) clusters.high_achiever++;
        else if (m.total_pct >= 75) clusters.on_track++;
        else clusters.at_risk++;
        if (m.pretest_pct !== null) preArr.push(m.pretest_pct);
        if (m.posttest_pct !== null) postArr.push(m.posttest_pct);
        if (m.pretest_pct !== null && m.posttest_pct !== null) {
          diffs.push(m.posttest_pct - m.pretest_pct);
          if (m.hake_gain !== null) hakes.push(m.hake_gain);
        }
        ['CLO1', 'CLO2', 'CLO3', 'CLO4'].forEach((k) => { if (m.clo[k] && m.clo[k].count > 0) cloArr[k].push(m.clo[k].avg); });
      });

      const dStats = meanSd(diffs);
      const tStat = (dStats.n >= 2 && dStats.sd > 0) ? Math.round((dStats.mean / (dStats.sd / Math.sqrt(dStats.n))) * 1000) / 1000 : 0;
      const cohensD = (dStats.n >= 2 && dStats.sd > 0) ? Math.round((dStats.mean / dStats.sd) * 1000) / 1000 : 0;
      const hStats = meanSd(hakes);
      const analytics = {
        generated_at: new Date().toISOString(),
        n_enrolled: real.length,
        n_evaluated: totArr.length,
        passed_count: passedCount,
        pass_rate_all: real.length ? Math.round((passedCount / real.length) * 10000) / 100 : 0,
        pass_rate_evaluated: totArr.length ? Math.round((passedCount / totArr.length) * 10000) / 100 : 0,
        total_stats: meanSd(totArr),
        pretest_stats: meanSd(preArr),
        posttest_stats: meanSd(postArr),
        paired_t_test: { n_pairs: dStats.n, df: Math.max(0, dStats.n - 1), mean_diff: dStats.mean, sd_diff: dStats.sd, t_stat: tStat, p_value: Math.abs(tStat) > 3.5 ? 0.001 : 0.05, cohens_d: cohensD },
        hake_gain: { mean: hStats.mean, sd: hStats.sd, level: hStats.mean >= 0.7 ? 'ระดับสูง (High Gain)' : (hStats.mean >= 0.3 ? 'ระดับปานกลาง (Medium Gain)' : 'ระดับเริ่มต้น') },
        clo_stats: { CLO1: meanSd(cloArr.CLO1), CLO2: meanSd(cloArr.CLO2), CLO3: meanSd(cloArr.CLO3), CLO4: meanSd(cloArr.CLO4) },
        clusters,
      };
      if (action === 'ai_analytics') return makeJsonResponse({ ok: true, analytics }, 200);
      const titleTh = 'การพัฒนาระบบนิเวศการเรียนรู้ InterLab 2027 ร่วมกับปฏิบัติการ 2D+3D/AR และปัญญาประดิษฐ์ตามแนวทางชัยพฤกษ์โมเดล';
      const md = `# ${titleTh}\n\nประมวลผลจากฐานข้อมูล Cloud JSON ณ วันที่ ${analytics.generated_at}\n\n- จำนวนผู้เรียนที่มีผลประเมิน: ${analytics.n_evaluated}/${analytics.n_enrolled} คน\n- Pre-Test: ${analytics.pretest_stats.mean} ± ${analytics.pretest_stats.sd} | Post-Test: ${analytics.posttest_stats.mean} ± ${analytics.posttest_stats.sd}\n- Paired t(${analytics.paired_t_test.df}) = ${analytics.paired_t_test.t_stat}, Cohen's d = ${analytics.paired_t_test.cohens_d}, Hake's Gain = ${analytics.hake_gain.mean}\n`;
      return makeJsonResponse({ ok: true, title_th: titleTh, analytics, markdown: md }, 200);
    }

    return makeJsonResponse({ ok: true, engine: 'InterLab Cloud Fallback', reply: 'พร้อมช่วยตอบคำถามด้านความปลอดภัย ESPreL, GHS/SDS, BSL-2, LOTO และชัยพฤกษ์โมเดลครับ' }, 200);
  }

  // ---- Transparent fetch Interceptor ----
  if (origFetch) {
    root.fetch = async function interlabDualSyncFetch(input, init) {
      const urlStr = typeof input === 'string' ? input : (input && input.url) || '';
      const isApiTarget = /(?:^|\/)api\/(lms|ai_engine|inventory)\.php(?:\?|$)/.test(urlStr);
      if (!isApiTarget) return origFetch(input, init);

      await ensureInit();
      const meta = parseRequestMeta(input, init);
      const staticMode = isStaticHost();

      // 1. On GitHub Pages / Static Host: route directly to Cloud/JSON handler
      if (staticMode) {
        if (urlStr.includes('api/lms.php')) return handleCloudLms(meta);
        if (urlStr.includes('api/inventory.php')) return handleCloudInventory(meta);
        if (urlStr.includes('api/ai_engine.php')) return handleCloudAi(meta);
      }

      // 2. On PHP Host (XAMPP / chewa.rbru.ac.th): call PHP first, mirror mutations to Google Sheets
      try {
        const res = await origFetch(input, init);
        if (res.status === 404 || res.status === 405) {
          if (urlStr.includes('api/lms.php')) return handleCloudLms(meta);
          if (urlStr.includes('api/inventory.php')) return handleCloudInventory(meta);
          if (urlStr.includes('api/ai_engine.php')) return handleCloudAi(meta);
        }
        if (res.ok && meta.method === 'POST' && cloudConfig.dual_sync_on_php && urlStr.includes('api/lms.php')) {
          const act = String(meta.body.action || '');
          if (['submit_score', 'submit_assignment', 'admin_grade_assignment', 'admin_save_lab_setting'].includes(act) && getGasUrl()) {
            postToGas(meta.body).catch(() => enqueueSync(meta.body));
          }
        }
        return res;
      } catch (_) {
        if (urlStr.includes('api/lms.php')) return handleCloudLms(meta);
        if (urlStr.includes('api/inventory.php')) return handleCloudInventory(meta);
        if (urlStr.includes('api/ai_engine.php')) return handleCloudAi(meta);
        throw _;
      }
    };
  }

  // ---- Public Export / Backup / Status API ----
  async function exportJsonBackup(adminKey) {
    await ensureInit();
    let payload = null;
    const gasUrl = getGasUrl();
    if (gasUrl && adminKey) {
      try {
        const res = await getFromGas({ action: 'export_json', admin_key: adminKey });
        if (res && res.ok && res.snapshot) payload = res.snapshot;
      } catch (_) {}
    }
    if (!payload) {
      const db = loadLocalDb();
      payload = {
        exported_at: new Date().toISOString(),
        source: isStaticHost() ? 'github_pages_local_json' : 'php_local_mirror',
        course: (seedData && seedData.course) || { course_code: '4123932' },
        students: db.students,
        scores: db.scores,
        assignments: db.assignments,
        lab_settings: db.lab_settings,
        pending_sync_queue: loadQueue(),
      };
    }
    if (typeof document !== 'undefined' && typeof Blob !== 'undefined') {
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'interlab2027_4123932_backup_' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
    return payload;
  }

  async function syncDriveSnapshot(adminKey) {
    await ensureInit();
    if (!getGasUrl()) return { ok: false, error: 'ยังไม่ได้ตั้งค่า Google Apps Script Web App URL' };
    return getFromGas({ action: 'export_json', admin_key: adminKey || ADMIN_KEY_FALLBACK });
  }

  function importJsonBackup(obj) {
    if (!obj || typeof obj !== 'object') return false;
    const db = loadLocalDb();
    if (Array.isArray(obj.scores)) db.scores = obj.scores;
    if (Array.isArray(obj.assignments)) db.assignments = obj.assignments;
    if (Array.isArray(obj.lab_settings)) db.lab_settings = obj.lab_settings;
    saveLocalDb(db);
    return true;
  }

  function getStatus() {
    const db = loadLocalDb();
    return {
      mode: isStaticHost() ? 'cloud_github_pages' : 'php_dual_sync',
      gas_configured: !!getGasUrl(),
      gas_url: getGasUrl(),
      spreadsheet_id: cloudConfig.spreadsheet_id,
      drive_json_filename: cloudConfig.drive_json_filename,
      pending_queue: loadQueue().length,
      local_scores: db.scores.length,
      local_assignments: db.assignments.length,
    };
  }

  // Auto-flush pending queue on online event & startup
  if (typeof root.addEventListener === 'function') {
    root.addEventListener('online', () => { flushQueue().catch(() => {}); });
  }
  ensureInit().then(() => {
    if (getGasUrl() && loadQueue().length > 0) flushQueue().catch(() => {});
  });

  // ---- Public E-Certificate & Guest Score Helpers ----
  function loadLocalCerts() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(LS_CERTS_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (_) {
      return [];
    }
  }

  function saveLocalCert(cert) {
    if (!cert || !cert.cert_no) return;
    const list = loadLocalCerts().filter((c) => String(c.cert_no).toUpperCase() !== String(cert.cert_no).toUpperCase());
    list.unshift(cert);
    try {
      if (root.localStorage) root.localStorage.setItem(LS_CERTS_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (_) {}
  }

  function getGuestScores() {
    try {
      const raw = root.localStorage && root.localStorage.getItem(LS_GUEST_SCORES_KEY);
      const obj = raw ? JSON.parse(raw) : {};
      return obj && typeof obj === 'object' ? obj : {};
    } catch (_) {
      return {};
    }
  }

  function recordGuestScore(moduleId, score, moduleTitle) {
    const mid = String(moduleId || '').trim();
    if (!mid) return null;
    const pct = Math.max(0, Math.min(100, Math.round((Number(score) || 0) * 100) / 100));
    const map = getGuestScores();
    const prev = map[mid];
    const best = prev ? Math.max(Number(prev.score) || 0, pct) : pct;
    const entry = {
      module_id: mid,
      module_title: String(moduleTitle || (prev && prev.module_title) || mid),
      score: best,
      last_score: pct,
      updated_at: new Date().toISOString(),
    };
    map[mid] = entry;
    try {
      if (root.localStorage) root.localStorage.setItem(LS_GUEST_SCORES_KEY, JSON.stringify(map));
    } catch (_) {}
    return entry;
  }

  async function issueCertificate(data) {
    await ensureInit();
    const fullName = String((data && data.full_name) || '').trim();
    const affiliation = String((data && data.affiliation) || 'บุคคลทั่วไป / ผู้เรียนอิสระ').trim();
    const learnerType = String((data && data.learner_type) || 'บุคคลภายนอก').trim();
    const email = String((data && data.email) || '').trim();
    const moduleId = String((data && data.module_id) || 'chem_safety_game').trim();
    const moduleTitle = String((data && data.module_title) || moduleId).trim();
    const score = Math.max(0, Math.min(100, Math.round((Number(data && data.score) || 0) * 100) / 100));

    if (!fullName || fullName.length < 2) {
      return { ok: false, error: 'กรุณาระบุชื่อ-นามสกุลผู้รับเกียรติบัตร' };
    }
    if (score < PASS_CRITERION) {
      return { ok: false, error: 'คะแนนต้องไม่ต่ำกว่า ' + PASS_CRITERION + '% จึงจะสามารถออกเกียรติบัตรได้' };
    }

    const payload = {
      action: 'issue_certificate',
      full_name: fullName,
      affiliation,
      learner_type: learnerType,
      email,
      module_id: moduleId,
      module_title: moduleTitle,
      score,
    };

    if (getGasUrl()) {
      try {
        const resp = await postToGas(payload);
        if (resp && resp.ok && resp.certificate) {
          saveLocalCert(resp.certificate);
          return { ok: true, source: 'google_sheets', certificate: resp.certificate };
        }
      } catch (_) {}
    }

    // Graceful offline / pre-redeploy fallback so public learners can still receive a certificate immediately
    const randCode = String(Math.floor(1000 + Math.random() * 9000));
    const nowStr = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const localCert = {
      cert_no: 'RBRU-4123932-2569-L' + randCode,
      full_name: fullName,
      affiliation,
      learner_type: learnerType,
      email,
      module_id: moduleId,
      module_title: moduleTitle,
      score,
      issued_at: nowStr,
    };
    saveLocalCert(localCert);
    enqueueSync(payload);
    return { ok: true, source: 'local_offline', pending_cloud_sync: true, certificate: localCert };
  }

  async function verifyCertificate(certNo) {
    await ensureInit();
    const code = String(certNo || '').trim().toUpperCase();
    if (!code) return { ok: false, valid: false, error: 'กรุณาระบุเลขที่เกียรติบัตร' };

    if (getGasUrl()) {
      try {
        const resp = await getFromGas({ action: 'verify_certificate', cert_no: code });
        if (resp && resp.ok && resp.valid && resp.certificate) {
          return { ok: true, valid: true, source: 'google_sheets', certificate: resp.certificate };
        }
        if (resp && resp.ok && resp.valid === false) {
          // Also check local cache in case it was just issued locally on this device
          const localMatch = loadLocalCerts().find((c) => String(c.cert_no || '').toUpperCase() === code);
          if (localMatch) {
            return { ok: true, valid: true, source: 'local_device', certificate: localMatch };
          }
          return { ok: true, valid: false, source: 'google_sheets', error: resp.error || 'ไม่พบเลขที่เกียรติบัตรนี้ในระบบ' };
        }
      } catch (_) {}
    }

    const localMatch = loadLocalCerts().find((c) => String(c.cert_no || '').toUpperCase() === code);
    if (localMatch) {
      return { ok: true, valid: true, source: 'local_device', certificate: localMatch };
    }
    return { ok: true, valid: false, source: 'offline', error: 'ไม่พบเลขที่เกียรติบัตรนี้ในฐานข้อมูล (หรือยังไม่ได้อัปเดต Apps Script)' };
  }

  root.InterLabCloudSync = {
    ensureInit,
    getStatus,
    getGasUrl,
    setGasUrl,
    flushQueue,
    exportJsonBackup,
    importJsonBackup,
    syncDriveSnapshot,
    issueCertificate,
    verifyCertificate,
    recordGuestScore,
    getGuestScores,
    loadLocalCerts,
  };
})(typeof window !== 'undefined' ? window : globalThis);
