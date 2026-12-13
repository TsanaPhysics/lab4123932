/**
 * Google Apps Script สำหรับเชื่อมต่อเว็บ 3D Simulator (GitHub Pages / chewa.rbru.ac.th)
 * เข้ากับ Google Sheets: 4123932-62 คะแนนปฏิบัติการ 3D Virtual Lab (2/2569)
 * Spreadsheet ID: 19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw
 *
 * วิธีเปิดใช้งาน Web App (ทำครั้งเดียว):
 * 1. เปิดไฟล์ Google Sheet: https://docs.google.com/spreadsheets/d/19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw/edit
 * 2. ไปที่เมนู Extensions (ส่วนขยาย) > Apps Script
 * 3. วางโค้ดนี้ลงไป แล้วกด Deploy > New deployment > เลือกประเภท Web app
 * 4. ตั้งค่า Execute as: Me และ Who has access: Anyone > กด Deploy
 * 5. คัดลอก Web App URL มาใส่ในไฟล์ data/cloud-config.json หรือในหน้า teacher.html
 */

const SPREADSHEET_ID = '19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw';

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const sheet = ss.getSheets()[0];
    const data = sheet.getDataRange().getValues();

    const studentId = String(body.student_id || '').trim();
    const completedStr = (body.completed_count || 0) + '/' + (body.total_modules || 10);
    const score = body.auto_score || 0;
    const clo = body.clo || {};
    const note = body.student_note || '-';
    const timestamp = Utilities.formatDate(new Date(), 'Asia/Bangkok', 'yyyy-MM-dd HH:mm:ss');

    let updated = false;
    for (let r = 1; r < data.length; r++) {
      if (String(data[r][1]).trim() === studentId) {
        const rowNum = r + 1;
        sheet.getRange(rowNum, 9, 1, 10).setValues([[
          completedStr,
          score,
          clo['1'] || 0,
          clo['2'] || 0,
          clo['3'] || 0,
          clo['4'] || 0,
          clo['5'] || 0,
          'ส่งแล้ว',
          note,
          timestamp
        ]]);
        updated = true;
        break;
      }
    }

    if (!updated) {
      sheet.appendRow([
        data.length,
        studentId,
        body.full_name || '-',
        'ครุศาสตร์',
        'วิทยาศาสตร์ทั่วไป',
        'SEC 1',
        '-',
        '-',
        completedStr,
        score,
        clo['1'] || 0,
        clo['2'] || 0,
        clo['3'] || 0,
        clo['4'] || 0,
        clo['5'] || 0,
        'ส่งแล้ว',
        note,
        timestamp
      ]);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, student_id: studentId, updated: updated }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}
