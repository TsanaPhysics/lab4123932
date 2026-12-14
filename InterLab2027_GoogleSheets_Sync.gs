/**
 * ============================================================================
 * InterLab 2027 (Course 4123932) — Master Google Apps Script Web App
 * รองรับ: Pre-Test, Post-Test, 2D Labs, ChemSafe Game, 3D/AR Suite,
 *         4 Hybrid 2D+3D Labs, Assignments, Admin CMS, และ JSON Snapshot บน Google Drive
 * ============================================================================
 * วิธีติดตั้ง (ทำครั้งเดียว ใช้ได้ทั้ง GitHub Pages และ Dual-Sync จาก XAMPP):
 * 1. เปิด Google Sheets: https://docs.google.com/spreadsheets/d/19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw/edit
 *    (หรือสร้าง Google Sheet ใหม่แล้วนำ Spreadsheet ID มาใส่ใน SPREADSHEET_ID ด้านล่าง)
 * 2. เมนู Extensions (ส่วนขยาย) > Apps Script
 * 3. วางโค้ดทั้งหมดนี้ทับของเดิม แล้วกด Save (Ctrl+S / Cmd+S)
 * 4. กด Deploy > New deployment > Type: Web app
 *    - Description: InterLab 2027 Dual-Sync v2
 *    - Execute as: Me (บัญชีอาจารย์)
 *    - Who has access: Anyone (ทุกคน เพื่อให้เว็บ GitHub Pages ส่งคะแนนเข้ามาได้)
 * 5. กด Deploy > Authorize access > คัดลอก Web App URL (ลงท้าย /exec)
 * 6. นำ URL ไปวางใน data/cloud-config.json ช่อง "gas_webapp_url" (หรือตั้งใน Admin CMS)
 * ============================================================================
 */

const SPREADSHEET_ID = '';
const ADMIN_KEY = 'rbru4123932';
const PASS_CRITERION = 80.0;
const DRIVE_JSON_FILENAME = 'interlab2027_4123932_scores.json';
const DRIVE_FOLDER_NAME = 'InterLab2027_4123932_JSON_DB';

const SHEET_STUDENTS = 'Students_20';
const SHEET_SCORES = 'Scores_Log';
const SHEET_SUMMARY = 'Summary_Gradebook';
const SHEET_ASSIGNMENTS = 'Assignments';
const SHEET_SETTINGS = 'Lab_Settings';
const SHEET_CERTS = 'Public_Certificates';

const DEFAULT_STUDENTS = [
  [1, '6714611001', 'นางสาวขวัญใจ นาคทอง', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1001', 'student'],
  [2, '6714611002', 'นางสาวธัญลักษณ์ ดีรักษา', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1002', 'student'],
  [3, '6714611003', 'นางสาวธิญาดา กันภัย', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1003', 'student'],
  [4, '6714611004', 'นางสาวนัฐทริกา อินทร์อ่ำ', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1004', 'student'],
  [5, '6714611005', 'นางสาวเพียงขวัญ พรมวงค์ษา', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1005', 'student'],
  [6, '6714611006', 'นางสาวภคพร แป้นงาม', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1006', 'student'],
  [7, '6714611007', 'นางสาววรรณกร อุทัยวัน', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1007', 'student'],
  [8, '6714611009', 'นายสิริวัฒน์ บ้านเนิน', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1009', 'student'],
  [9, '6714611011', 'นางสาวธนัชชา ธรรมเสถียร', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1011', 'student'],
  [10, '6714611013', 'นางสาวอัญชัญ ฤกษ์ศรี', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1013', 'student'],
  [11, '6714611014', 'นางสาวเพชรารัตน์ เขียวรัตน์', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1014', 'student'],
  [12, '6714611015', 'นางสาววทันยา กลมทุกสิ่ง', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1015', 'student'],
  [13, '6714611016', 'นางสาววันวิสา บัวทอง', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1016', 'student'],
  [14, '6714611017', 'นางสาวขัตติยา หวังช่วยกลาง', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1017', 'student'],
  [15, '6714611019', 'นางสาววัลฤดี บุญน่วม', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1019', 'student'],
  [16, '6714611020', 'นายวาริศ สุริวงค์', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1020', 'student'],
  [17, '6714611021', 'นางสาวภัครภรณ์ ผ้าขาว', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1021', 'student'],
  [18, '6714611023', 'นางสาวปารวี จำปาทอง', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1023', 'student'],
  [19, '6714611028', 'นายทวีขวัญ อุ่นพา', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1028', 'student'],
  [20, '6714611029', 'นางสาวศศิภา พลพรม', 'ครุศาสตร์', 'วิทยาศาสตร์ทั่วไป', 'SEC 1', '1029', 'student'],
  [21, 'TEACHER01', 'อาจารย์ผู้สอน (ทดสอบระบบ)', 'วิทยาศาสตร์และเทคโนโลยี', 'ฟิสิกส์', 'ADMIN', '9999', 'teacher']
];

const DEFAULT_SETTINGS = [
  ['pretest', 'แบบทดสอบก่อนเรียน (Pre-Test 15 ข้อ)', 1, '2026-12-31'],
  ['posttest', 'แบบทดสอบหลังเรียน (Post-Test 15 ข้อ)', 1, '2027-03-31'],
  ['lab_2d_suite', 'ชุดปฏิบัติการ 2D Interactive Labs (ชีวะ-เคมี-ไฟฟ้า)', 1, '2027-03-15'],
  ['chem_safety_game', 'เกมปฏิบัติการความปลอดภัยสารเคมี ChemSafe Guard 2027', 1, '2027-03-15'],
  ['lab_3d_ar_suite', 'ชุดห้องปฏิบัติการเสมือนจริง 3D PBR & WebAR', 1, '2027-03-20'],
  ['lab_fume_dilution', 'Hybrid Fume Hood Airflow (ACH) & Acid Dilution Studio', 1, '2027-03-25'],
  ['lab_spill_firstaid', 'Code-Red Spill, First-Aid & UN Transport Triage', 1, '2027-03-25'],
  ['lab_labkit_builder', 'School Science Lab Kit & Microscale Builder (ป.4–ม.3)', 1, '2027-03-25'],
  ['lab_iso17025_calib', 'ISO/IEC 17025 Calibration, Inventory & Gas Cylinder', 1, '2027-03-25'],
  ['assignment_esprel', 'ใบงานสัปดาห์ที่ 5: รายงานสำรวจ ESPreL', 1, '2027-02-15'],
  ['assignment_lab_kit', 'ใบงานสัปดาห์ที่ 7: ออกแบบกล่อง Science Lab Kit ป.4–ม.3', 1, '2027-03-01'],
  ['assignment_msds', 'ใบงานสัปดาห์ที่ 10: แฟ้ม SDS & คัดแยกขยะเคมี', 1, '2027-03-15'],
  ['assignment_inventory', 'ใบงานสัปดาห์ที่ 14: บัญชีครุภัณฑ์และคลังสารเคมี', 1, '2027-03-25'],
  ['assignment_final', 'โครงงานปลายภาค: คู่มือการจัดการห้องปฏิบัติการโรงเรียน', 1, '2027-03-31']
];

function getSpreadsheet_() {
  return SPREADSHEET_ID ? SpreadsheetApp.openById(SPREADSHEET_ID) : SpreadsheetApp.getActiveSpreadsheet();
}

function nowIso_() {
  return Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function ensureSheets_(ss) {
  let shStudents = ss.getSheetByName(SHEET_STUDENTS);
  if (!shStudents) {
    shStudents = ss.insertSheet(SHEET_STUDENTS);
    shStudents.appendRow(['no', 'student_id', 'full_name', 'faculty', 'major', 'section', 'pin', 'role']);
    shStudents.setFrozenRows(1);
    DEFAULT_STUDENTS.forEach(function (r) { shStudents.appendRow(r); });
  }

  let shScores = ss.getSheetByName(SHEET_SCORES);
  if (!shScores) {
    shScores = ss.insertSheet(SHEET_SCORES);
    shScores.appendRow(['id', 'student_id', 'module_id', 'module_type', 'title', 'score', 'max_score', 'clo', 'payload_json', 'created_at']);
    shScores.setFrozenRows(1);
  }

  let shSummary = ss.getSheetByName(SHEET_SUMMARY);
  if (!shSummary) {
    shSummary = ss.insertSheet(SHEET_SUMMARY);
    shSummary.appendRow([
      'no', 'student_id', 'full_name', 'pre_pct', 'post_pct', 'hake_gain',
      'lab_avg', 'assignment_avg', 'total_pct', 'clo1', 'clo2', 'clo3', 'clo4',
      'passed_80', 'modules_done', 'updated_at'
    ]);
    shSummary.setFrozenRows(1);
  }

  let shAssign = ss.getSheetByName(SHEET_ASSIGNMENTS);
  if (!shAssign) {
    shAssign = ss.insertSheet(SHEET_ASSIGNMENTS);
    shAssign.appendRow(['id', 'student_id', 'week', 'title', 'content', 'link', 'teacher_score', 'teacher_feedback', 'status', 'created_at']);
    shAssign.setFrozenRows(1);
  }

  let shSettings = ss.getSheetByName(SHEET_SETTINGS);
  if (!shSettings) {
    shSettings = ss.insertSheet(SHEET_SETTINGS);
    shSettings.appendRow(['module_id', 'title', 'is_open', 'due_date']);
    shSettings.setFrozenRows(1);
    DEFAULT_SETTINGS.forEach(function (r) { shSettings.appendRow(r); });
  }

  let shCerts = ss.getSheetByName(SHEET_CERTS);
  if (!shCerts) {
    shCerts = ss.insertSheet(SHEET_CERTS);
    shCerts.appendRow(['cert_no', 'full_name', 'affiliation', 'learner_type', 'email', 'module_id', 'module_title', 'score', 'issued_at']);
    shCerts.setFrozenRows(1);
  }

  return { shStudents, shScores, shSummary, shAssign, shSettings, shCerts };
}

function readTable_(sheet) {
  const vals = sheet.getDataRange().getValues();
  if (vals.length < 2) return [];
  const headers = vals[0].map(function (h) { return String(h).trim(); });
  const rows = [];
  for (let i = 1; i < vals.length; i++) {
    const obj = {};
    let empty = true;
    for (let c = 0; c < headers.length; c++) {
      const v = vals[i][c];
      if (v !== '' && v !== null && v !== undefined) empty = false;
      obj[headers[c]] = v;
    }
    if (!empty) rows.push(obj);
  }
  return rows;
}

function normalizePercent_(score, maxScore) {
  const s = Number(score) || 0;
  const m = Number(maxScore) || 100;
  if (m <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round((s / m) * 10000) / 100));
}

function computeStudentMetrics_(studentScores, studentAssignments) {
  // Deduplicate by module_id keeping latest entry
  const latestByMod = {};
  studentScores.forEach(function (s) {
    latestByMod[String(s.module_id)] = s;
  });
  const uniqueScores = Object.keys(latestByMod).map(function (k) { return latestByMod[k]; });

  let prePct = null;
  let postPct = null;
  const labPcts = [];
  const cloBuckets = { CLO1: [], CLO2: [], CLO3: [], CLO4: [] };

  uniqueScores.forEach(function (s) {
    const mid = String(s.module_id || '').toLowerCase();
    const pct = normalizePercent_(s.score, s.max_score);
    if (mid === 'pretest' || mid.indexOf('pretest') === 0) {
      prePct = pct;
      return; // diagnostic pretest excluded from lab avg & CLO
    }
    if (mid === 'posttest' || mid.indexOf('posttest') === 0) {
      postPct = pct;
    } else {
      labPcts.push(pct);
    }
    const clos = String(s.clo || 'CLO1').toUpperCase().split(/[,\s;]+/);
    clos.forEach(function (c) {
      if (cloBuckets[c]) cloBuckets[c].push(pct);
    });
  });

  const gradedAssign = studentAssignments.filter(function (a) {
    return a.teacher_score !== '' && a.teacher_score !== null && !isNaN(Number(a.teacher_score));
  });
  const assignAvg = gradedAssign.length
    ? Math.round((gradedAssign.reduce(function (acc, a) { return acc + Number(a.teacher_score); }, 0) / gradedAssign.length) * 100) / 100
    : 0;
  const labAvg = labPcts.length
    ? Math.round((labPcts.reduce(function (acc, v) { return acc + v; }, 0) / labPcts.length) * 100) / 100
    : 0;

  let hakeGain = null;
  if (prePct !== null && postPct !== null) {
    const preClamped = Math.max(0, prePct);
    if (preClamped < 100) {
      hakeGain = Math.round(((postPct - preClamped) / (100 - preClamped)) * 1000) / 1000;
    }
  }

  // Weighted total: 60% lab/module avg + 20% posttest + 20% assignments (or available components)
  const parts = [];
  if (labPcts.length) parts.push({ w: 0.6, v: labAvg });
  if (postPct !== null) parts.push({ w: 0.2, v: postPct });
  if (gradedAssign.length) parts.push({ w: 0.2, v: assignAvg });
  let totalPct = 0;
  if (parts.length) {
    const wSum = parts.reduce(function (a, p) { return a + p.w; }, 0);
    totalPct = Math.round((parts.reduce(function (a, p) { return a + p.w * p.v; }, 0) / wSum) * 100) / 100;
  }

  const cloAvg = {};
  ['CLO1', 'CLO2', 'CLO3', 'CLO4'].forEach(function (k) {
    const arr = cloBuckets[k];
    cloAvg[k] = arr.length ? Math.round((arr.reduce(function (a, b) { return a + b; }, 0) / arr.length) * 100) / 100 : 0;
  });

  return {
    pretest_pct: prePct,
    posttest_pct: postPct,
    hake_gain: hakeGain,
    lab_avg: labAvg,
    assignment_avg: assignAvg,
    total_pct: totalPct,
    passed: totalPct >= PASS_CRITERION,
    clo: cloAvg,
    modules_done: uniqueScores.length
  };
}

function rebuildSummarySheet_(sheets) {
  const students = readTable_(sheets.shStudents);
  const scores = readTable_(sheets.shScores);
  const assigns = readTable_(sheets.shAssign);
  const stamp = nowIso_();

  const outRows = [[
    'no', 'student_id', 'full_name', 'pre_pct', 'post_pct', 'hake_gain',
    'lab_avg', 'assignment_avg', 'total_pct', 'clo1', 'clo2', 'clo3', 'clo4',
    'passed_80', 'modules_done', 'updated_at'
  ]];

  students.forEach(function (st) {
    const sid = String(st.student_id);
    const sScores = scores.filter(function (x) { return String(x.student_id) === sid; });
    const sAssign = assigns.filter(function (x) { return String(x.student_id) === sid; });
    const m = computeStudentMetrics_(sScores, sAssign);
    outRows.push([
      st.no,
      sid,
      st.full_name,
      m.pretest_pct !== null ? m.pretest_pct : '',
      m.posttest_pct !== null ? m.posttest_pct : '',
      m.hake_gain !== null ? m.hake_gain : '',
      m.lab_avg,
      m.assignment_avg,
      m.total_pct,
      m.clo.CLO1,
      m.clo.CLO2,
      m.clo.CLO3,
      m.clo.CLO4,
      m.passed ? 'ผ่าน (≥80%)' : (m.modules_done > 0 ? 'กำลังพัฒนา' : 'ยังไม่เริ่ม'),
      m.modules_done,
      stamp
    ]);
  });

  sheets.shSummary.clearContents();
  sheets.shSummary.getRange(1, 1, outRows.length, outRows[0].length).setValues(outRows);
  sheets.shSummary.setFrozenRows(1);
}

function saveJsonSnapshotToDrive_(sheets) {
  try {
    const snapshot = buildFullJsonSnapshot_(sheets);
    const folders = DriveApp.getFoldersByName(DRIVE_FOLDER_NAME);
    const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(DRIVE_FOLDER_NAME);
    const files = folder.getFilesByName(DRIVE_JSON_FILENAME);
    const content = JSON.stringify(snapshot, null, 2);
    let file;
    if (files.hasNext()) {
      file = files.next();
      file.setContent(content);
    } else {
      file = folder.createFile(DRIVE_JSON_FILENAME, content, MimeType.PLAIN_TEXT);
    }
    return { ok: true, file_id: file.getId(), file_url: file.getUrl(), updated_at: snapshot.exported_at };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
}

function buildFullJsonSnapshot_(sheets) {
  const students = readTable_(sheets.shStudents).map(function (s) {
    return {
      no: Number(s.no),
      student_id: String(s.student_id),
      full_name: String(s.full_name),
      faculty: String(s.faculty),
      major: String(s.major),
      section: String(s.section),
      role: String(s.role || 'student')
    };
  });
  const scores = readTable_(sheets.shScores);
  const assignments = readTable_(sheets.shAssign);
  const lab_settings = readTable_(sheets.shSettings);
  const public_certificates = sheets.shCerts ? readTable_(sheets.shCerts) : [];
  return {
    exported_at: nowIso_(),
    course: {
      course_code: '4123932',
      course_code_full: '4123932-62',
      course_name_th: 'การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล',
      course_name_en: 'Science Laboratory Management',
      semester: 'ภาคเรียนที่ 2 ปีการศึกษา 2569',
      instructors: ['ผศ.ดร.ชีวะ ทัศนา', 'ผศ.ดร.วิญญู ภักดี']
    },
    students: students,
    scores: scores,
    assignments: assignments,
    lab_settings: lab_settings,
    public_certificates: public_certificates
  };
}

function autoEvaluateAssignment_(title, content, link) {
  const txt = (String(title) + ' ' + String(content) + ' ' + String(link)).toLowerCase();
  const safetyKw = ['esprel', 'ghs', 'sds', 'msds', 'ppe', 'bsl-2', 'loto', 'rcd', 'eyewash', 'spill', 'iso', 'ความปลอดภัย'];
  const methodKw = ['สมมติฐาน', 'ตัวแปร', 'ชัยพฤกษ์', 'kda', '5p', '1c', 'ทดลอง', 'อุปกรณ์', 'ขั้นตอน', 'บันทึกผล'];
  let sHits = 0;
  let mHits = 0;
  safetyKw.forEach(function (k) { if (txt.indexOf(k) !== -1) sHits++; });
  methodKw.forEach(function (k) { if (txt.indexOf(k) !== -1) mHits++; });
  const len = String(content || '').length;
  const p1 = Math.min(40, Math.round((18 + sHits * 3.5 + (len >= 120 ? 4 : 2)) * 10) / 10);
  const p2 = Math.min(35, Math.round((15 + mHits * 3.4 + (len >= 150 ? 3.5 : 0)) * 10) / 10);
  const p3 = Math.min(25, Math.round((12 + (String(link || '').trim() ? 5 : 0) + (len >= 100 ? 5 : 2)) * 10) / 10);
  const total = Math.min(100, Math.round((p1 + p2 + p3) * 10) / 10);
  return {
    score: total,
    status: total >= 60 ? 'graded' : 'revision',
    feedback: '【ผลประเมินอัตโนมัติ Cloud AI Rubric】 คะแนนรวม ' + total + '/100 (ความปลอดภัย ' + p1 + '/40 · กระบวนการ/ชัยพฤกษ์ ' + p2 + '/35 · ความสมบูรณ์ ' + p3 + '/25)'
  };
}

function doGet(e) {
  try {
    const params = (e && e.parameter) ? e.parameter : {};
    const action = String(params.action || 'ping').trim();
    const ss = getSpreadsheet_();
    const sheets = ensureSheets_(ss);

    if (action === 'ping') {
      return jsonOut_({ ok: true, service: 'InterLab 2027 Google Sheets Dual-Sync', version: '2.1-certs', timestamp: nowIso_() });
    }

    if (action === 'verify_certificate') {
      const certNo = String(params.cert_no || '').trim().toUpperCase();
      if (!certNo) return jsonOut_({ ok: false, valid: false, error: 'กรุณาระบุเลขที่เกียรติบัตร (cert_no)' });
      const certs = readTable_(sheets.shCerts);
      const found = certs.find(function (c) { return String(c.cert_no || '').trim().toUpperCase() === certNo; });
      if (!found) {
        return jsonOut_({ ok: true, valid: false, cert_no: certNo, error: 'ไม่พบเลขที่เกียรติบัตรนี้ในฐานข้อมูล RBRU InterLab 2027' });
      }
      return jsonOut_({
        ok: true,
        valid: true,
        certificate: {
          cert_no: String(found.cert_no),
          full_name: String(found.full_name),
          affiliation: String(found.affiliation || ''),
          learner_type: String(found.learner_type || 'บุคคลภายนอก'),
          module_id: String(found.module_id || ''),
          module_title: String(found.module_title || ''),
          score: Number(found.score || 0),
          issued_at: String(found.issued_at || '')
        }
      });
    }

    if (action === 'list_certificates') {
      const key = String(params.admin_key || '').trim();
      if (key !== ADMIN_KEY) return jsonOut_({ ok: false, error: 'รหัสผ่านอาจารย์ไม่ถูกต้อง' });
      const certs = readTable_(sheets.shCerts);
      return jsonOut_({ ok: true, total: certs.length, certificates: certs });
    }

    if (action === 'students') {
      const students = readTable_(sheets.shStudents).map(function (s) {
        return {
          no: Number(s.no),
          student_id: String(s.student_id),
          full_name: String(s.full_name),
          faculty: String(s.faculty),
          major: String(s.major),
          section: String(s.section),
          role: String(s.role || 'student')
        };
      });
      return jsonOut_({ ok: true, students: students });
    }

    if (action === 'lab_settings') {
      const settings = readTable_(sheets.shSettings).map(function (r) {
        return {
          module_id: String(r.module_id),
          title: String(r.title),
          is_open: Number(r.is_open) === 1 ? 1 : 0,
          due_date: String(r.due_date || '')
        };
      });
      return jsonOut_({ ok: true, lab_settings: settings });
    }

    if (action === 'progress') {
      const sid = String(params.student_id || '').trim();
      const students = readTable_(sheets.shStudents);
      const st = students.find(function (x) { return String(x.student_id) === sid; });
      if (!st) return jsonOut_({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid });
      const scores = readTable_(sheets.shScores).filter(function (x) { return String(x.student_id) === sid; });
      const assigns = readTable_(sheets.shAssign).filter(function (x) { return String(x.student_id) === sid; });
      const metrics = computeStudentMetrics_(scores, assigns);
      return jsonOut_({
        ok: true,
        student: {
          no: Number(st.no),
          student_id: sid,
          full_name: String(st.full_name),
          faculty: String(st.faculty),
          major: String(st.major),
          section: String(st.section),
          role: String(st.role || 'student')
        },
        scores: scores,
        assignments: assigns,
        metrics: metrics
      });
    }

    if (action === 'admin_overview' || action === 'export_json') {
      const key = String(params.admin_key || '').trim();
      if (key !== ADMIN_KEY) return jsonOut_({ ok: false, error: 'รหัสผ่านอาจารย์ไม่ถูกต้อง' });

      if (action === 'export_json') {
        const snapshot = buildFullJsonSnapshot_(sheets);
        const driveInfo = saveJsonSnapshotToDrive_(sheets);
        return jsonOut_({ ok: true, drive: driveInfo, snapshot: snapshot });
      }

      const studentsRaw = readTable_(sheets.shStudents);
      const allScores = readTable_(sheets.shScores);
      const allAssign = readTable_(sheets.shAssign);
      const labSettings = readTable_(sheets.shSettings);

      const enriched = studentsRaw.map(function (st) {
        const sid = String(st.student_id);
        const sc = allScores.filter(function (x) { return String(x.student_id) === sid; });
        const asg = allAssign.filter(function (x) { return String(x.student_id) === sid; });
        const m = computeStudentMetrics_(sc, asg);
        return {
          no: Number(st.no),
          student_id: sid,
          full_name: String(st.full_name),
          faculty: String(st.faculty),
          major: String(st.major),
          section: String(st.section),
          pin: String(st.pin),
          role: String(st.role || 'student'),
          metrics: m,
          scores: sc,
          assignments: asg
        };
      });

      const realStudents = enriched.filter(function (s) { return s.role !== 'teacher'; });
      const evaluated = realStudents.filter(function (s) { return s.metrics.modules_done > 0; });
      const passedCount = realStudents.filter(function (s) { return s.metrics.passed; }).length;
      const totals = evaluated.map(function (s) { return s.metrics.total_pct; });
      const meanTotal = totals.length ? Math.round((totals.reduce(function (a, b) { return a + b; }, 0) / totals.length) * 100) / 100 : 0;

      return jsonOut_({
        ok: true,
        source: 'google_sheets',
        course: buildFullJsonSnapshot_(sheets).course,
        students: enriched,
        assignments: allAssign,
        lab_settings: labSettings,
        tqf5: {
          total_students: realStudents.length,
          evaluated_students: evaluated.length,
          passed_count: passedCount,
          pass_rate_pct: realStudents.length ? Math.round((passedCount / realStudents.length) * 10000) / 100 : 0,
          mean_total_pct: meanTotal
        }
      });
    }

    return jsonOut_({ ok: false, error: 'ไม่รู้จักคำสั่ง GET action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000);
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : '{}';
    const body = JSON.parse(raw);
    const action = String(body.action || 'submit_score').trim();
    const ss = getSpreadsheet_();
    const sheets = ensureSheets_(ss);

    if (action === 'login') {
      const sid = String(body.student_id || '').trim();
      const pin = String(body.pin || '').trim();
      const students = readTable_(sheets.shStudents);
      const st = students.find(function (x) { return String(x.student_id) === sid; });
      if (!st) return jsonOut_({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid });
      if (String(st.pin).trim() !== pin) return jsonOut_({ ok: false, error: 'รหัส PIN ไม่ถูกต้อง' });
      return jsonOut_({
        ok: true,
        student: {
          no: Number(st.no),
          student_id: sid,
          full_name: String(st.full_name),
          faculty: String(st.faculty),
          major: String(st.major),
          section: String(st.section),
          role: String(st.role || 'student')
        }
      });
    }

    if (action === 'submit_score') {
      const sid = String(body.student_id || '').trim();
      const pin = String(body.pin || '').trim();
      const moduleId = String(body.module_id || '').trim();
      if (!sid || !moduleId) return jsonOut_({ ok: false, error: 'กรุณาระบุ student_id และ module_id' });

      const students = readTable_(sheets.shStudents);
      const st = students.find(function (x) { return String(x.student_id) === sid; });
      if (!st) return jsonOut_({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid });
      if (pin && String(st.pin).trim() !== pin) return jsonOut_({ ok: false, error: 'รหัส PIN ไม่ถูกต้อง' });

      const isTeacher = String(st.role || '') === 'teacher';
      if (!isTeacher) {
        const settings = readTable_(sheets.shSettings);
        let settingRow = settings.find(function (r) { return String(r.module_id) === moduleId; });
        if (!settingRow && (String(body.module_type || '') === 'lab_2d' || moduleId.indexOf('lab2d_') === 0)) {
          settingRow = settings.find(function (r) { return String(r.module_id) === 'lab_2d_suite'; });
        }
        if (settingRow && Number(settingRow.is_open) === 0) {
          return jsonOut_({ ok: false, error: 'โมดูลนี้ถูกปิดรับคะแนนชั่วคราวโดยอาจารย์ผู้สอน' });
        }
      }

      const maxScore = Math.max(1, Number(body.max_score || 100));
      const score = Math.max(0, Math.min(maxScore, Number(body.score || 0)));
      const nextId = sheets.shScores.getLastRow();
      const stamp = nowIso_();
      const payloadStr = typeof body.payload === 'string'
        ? body.payload
        : JSON.stringify(body.payload || body.payload_json || {});

      sheets.shScores.appendRow([
        nextId,
        sid,
        moduleId,
        String(body.module_type || 'lab'),
        String(body.title || moduleId),
        score,
        maxScore,
        String(body.clo || 'CLO1'),
        payloadStr,
        stamp
      ]);

      rebuildSummarySheet_(sheets);
      const driveSnap = saveJsonSnapshotToDrive_(sheets);
      return jsonOut_({
        ok: true,
        saved_to: 'google_sheets',
        student_id: sid,
        module_id: moduleId,
        score: score,
        max_score: maxScore,
        drive_json: driveSnap.ok ? driveSnap.file_url : null,
        timestamp: stamp
      });
    }

    if (action === 'submit_assignment') {
      const sid = String(body.student_id || '').trim();
      const pin = String(body.pin || '').trim();
      const title = String(body.title || '').trim();
      const content = String(body.content || '').trim();
      const link = String(body.link || '').trim();
      const week = Number(body.week || 1);
      if (!sid || !title) return jsonOut_({ ok: false, error: 'กรุณาระบุรหัสนักศึกษาและชื่อชิ้นงาน' });

      const students = readTable_(sheets.shStudents);
      const st = students.find(function (x) { return String(x.student_id) === sid; });
      if (!st) return jsonOut_({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid });
      if (pin && String(st.pin).trim() !== pin) return jsonOut_({ ok: false, error: 'รหัส PIN ไม่ถูกต้อง' });

      const aiEval = autoEvaluateAssignment_(title, content, link);
      const nextId = sheets.shAssign.getLastRow();
      const stamp = nowIso_();
      sheets.shAssign.appendRow([
        nextId, sid, week, title, content, link,
        aiEval.score, aiEval.feedback, aiEval.status, stamp
      ]);

      rebuildSummarySheet_(sheets);
      saveJsonSnapshotToDrive_(sheets);
      return jsonOut_({
        ok: true,
        id: nextId,
        ai_evaluation: aiEval,
        timestamp: stamp
      });
    }

    if (action === 'admin_grade_assignment' || action === 'admin_save_lab_setting' || action === 'admin_save_pin') {
      const key = String(body.admin_key || '').trim();
      if (key !== ADMIN_KEY) return jsonOut_({ ok: false, error: 'รหัสผ่านอาจารย์ไม่ถูกต้อง' });

      if (action === 'admin_grade_assignment') {
        const aid = Number(body.id || 0);
        const vals = sheets.shAssign.getDataRange().getValues();
        for (let r = 1; r < vals.length; r++) {
          if (Number(vals[r][0]) === aid) {
            sheets.shAssign.getRange(r + 1, 7, 1, 3).setValues([[
              Number(body.teacher_score || 0),
              String(body.teacher_feedback || ''),
              String(body.status || 'graded')
            ]]);
            rebuildSummarySheet_(sheets);
            saveJsonSnapshotToDrive_(sheets);
            return jsonOut_({ ok: true, id: aid });
          }
        }
        return jsonOut_({ ok: false, error: 'ไม่พบใบงาน #' + aid });
      }

      if (action === 'admin_save_lab_setting') {
        const mid = String(body.module_id || '').trim();
        const vals = sheets.shSettings.getDataRange().getValues();
        for (let r = 1; r < vals.length; r++) {
          if (String(vals[r][0]) === mid) {
            sheets.shSettings.getRange(r + 1, 3, 1, 2).setValues([[
              Number(body.is_open) ? 1 : 0,
              String(body.due_date || vals[r][3] || '')
            ]]);
            saveJsonSnapshotToDrive_(sheets);
            return jsonOut_({ ok: true, module_id: mid });
          }
        }
        return jsonOut_({ ok: false, error: 'ไม่พบโมดูล ' + mid });
      }

      if (action === 'admin_save_pin') {
        const sid = String(body.student_id || '').trim();
        const newPin = String(body.pin || '').trim();
        const vals = sheets.shStudents.getDataRange().getValues();
        for (let r = 1; r < vals.length; r++) {
          if (String(vals[r][1]) === sid) {
            sheets.shStudents.getRange(r + 1, 7).setValue(newPin);
            return jsonOut_({ ok: true, student_id: sid });
          }
        }
        return jsonOut_({ ok: false, error: 'ไม่พบรหัสนักศึกษา ' + sid });
      }
    }

    if (action === 'issue_certificate') {
      const fullName = String(body.full_name || '').trim();
      const affiliation = String(body.affiliation || 'บุคคลทั่วไป / ผู้เรียนอิสระ').trim();
      const learnerType = String(body.learner_type || 'บุคคลภายนอก').trim();
      const email = String(body.email || '').trim();
      const moduleId = String(body.module_id || 'chem_safety_game').trim();
      const moduleTitle = String(body.module_title || moduleId).trim();
      const score = Math.max(0, Math.min(100, Math.round((Number(body.score) || 0) * 100) / 100));

      if (!fullName || fullName.length < 2) {
        return jsonOut_({ ok: false, error: 'กรุณาระบุชื่อ-นามสกุลผู้รับเกียรติบัตร' });
      }
      if (score < PASS_CRITERION) {
        return jsonOut_({ ok: false, error: 'คะแนนต้องไม่ต่ำกว่า ' + PASS_CRITERION + '% จึงจะสามารถออกเกียรติบัตรได้ (คะแนนปัจจุบัน ' + score + '%)' });
      }

      const existing = readTable_(sheets.shCerts);
      let maxSeq = existing.length;
      existing.forEach(function (row) {
        const m = String(row.cert_no || '').match(/(\d{4,})$/);
        if (m) {
          const n = parseInt(m[1], 10);
          if (!isNaN(n) && n > maxSeq) maxSeq = n;
        }
      });
      const nextSeq = maxSeq + 1;
      const padded = ('0000' + nextSeq).slice(-4);
      const certNo = 'RBRU-4123932-2569-' + padded;
      const stamp = nowIso_();

      sheets.shCerts.appendRow([
        certNo,
        fullName,
        affiliation,
        learnerType,
        email,
        moduleId,
        moduleTitle,
        score,
        stamp
      ]);

      saveJsonSnapshotToDrive_(sheets);
      return jsonOut_({
        ok: true,
        saved_to: 'google_sheets',
        certificate: {
          cert_no: certNo,
          full_name: fullName,
          affiliation: affiliation,
          learner_type: learnerType,
          email: email,
          module_id: moduleId,
          module_title: moduleTitle,
          score: score,
          issued_at: stamp
        }
      });
    }

    return jsonOut_({ ok: false, error: 'ไม่รู้จักคำสั่ง POST action: ' + action });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    try { lock.releaseLock(); } catch (_) {}
  }
}
