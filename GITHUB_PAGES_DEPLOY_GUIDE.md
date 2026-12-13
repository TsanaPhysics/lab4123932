# คู่มืออัปโหลด InterLab 2027 ขึ้น GitHub Pages + เชื่อม Google Sheets & JSON Google Drive

ชุด **GitHub Pages Dual-Sync** ช่วยให้นักศึกษาทำ `Pre-Test`, `Post-Test`, `2D Interactive Labs`, `ChemSafe Guard`, `3D/AR Suite`, `4 Hybrid 2D+3D Labs` และส่งใบงานผ่านลิงก์ `https://<username>.github.io/<repo>/` โดยคะแนนจะถูกจัดเก็บพร้อมกันทั้งใน **Google Sheets**, **ไฟล์ฐานข้อมูล `.json` บน Google Drive** และ **Offline Queue (`localStorage`)**

---

## ขั้นที่ 1 — ติดตั้ง Google Apps Script Web App (ทำครั้งเดียว 2 นาที)
1. เปิด Google Sheets ของรายวิชา `4123932`:  
   `https://docs.google.com/spreadsheets/d/19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw/edit`  
   *(หรือสร้าง Google Sheet ใหม่แล้วคัดลอก Spreadsheet ID ไปแก้ในบรรทัด `SPREADSHEET_ID`)*
2. ไปที่เมนู **Extensions (ส่วนขยาย) > Apps Script**
3. เปิดไฟล์ **`InterLab2027_GoogleSheets_Sync.gs`** คัดลอกโค้ดทั้งหมดวางทับของเดิมแล้วกด **Save**
4. กด **Deploy > New deployment > เลือกประเภท Web app**:
   - **Execute as**: `Me` (บัญชี Google ของอาจารย์)
   - **Who has access**: `Anyone` (ทุกคน)
5. กด **Deploy > Authorize access** แล้วคัดลอก **Web App URL** (ลงท้ายด้วย `/exec`)

> เมื่อมีการส่งคะแนนครั้งแรก สคริปต์จะสร้าง 5 ชีตให้อัตโนมัติ (`Students_20`, `Scores_Log`, `Summary_Gradebook`, `Assignments`, `Lab_Settings`) และสร้างโฟลเดอร์ `InterLab2027_4123932_JSON_DB/interlab2027_4123932_scores.json` บน Google Drive ของอาจารย์ให้อัตโนมัติ

---

## ขั้นที่ 2 — ใส่ Web App URL ใน `data/cloud-config.json`
เปิดไฟล์ **`data/cloud-config.json`** แล้ววาง URL ที่ได้ลงในช่อง `"gas_webapp_url"`:

```json
{
  "mode": "auto",
  "gas_webapp_url": "https://script.google.com/macros/s/YOUR_DEPLOY_ID/exec",
  "spreadsheet_id": "19hYzsCglQL_Jz5pE3tyVBM64A8AmcosFCgtFuqPw1fw",
  "drive_json_filename": "interlab2027_4123932_scores.json",
  "dual_sync_on_php": true
}
```

*(หมายเหตุ: อาจารย์สามารถวางหรือเปลี่ยน URL ชั่วคราวจากหน้า **Admin CMS > แท็บ 4 > ☁️ GitHub Pages Dual-Sync** ได้เช่นกัน)*

---

## ขั้นที่ 3 — อัปโหลดขึ้น GitHub และเปิด GitHub Pages
```bash
cd /Applications/XAMPP/xamppfiles/htdocs/inter_lab2027
git init
git add .
git commit -m "Deploy InterLab 2027 with GitHub Pages Dual-Sync"
git branch -M main
git remote add origin https://github.com/<USERNAME>/<REPO_NAME>.git
git push -u origin main
```
จากนั้นไปที่ **GitHub Repository > Settings > Pages > Source: Deploy from a branch (`main` / `/ (root)`)** แล้วแชร์ลิงก์ `https://<USERNAME>.github.io/<REPO_NAME>/` ให้นักศึกษาเข้าใช้งานได้ทันที

---

## การทำงานอัตโนมัติ (Dual-Sync)
* **เมื่อเปิดผ่าน GitHub Pages (`*.github.io`)**: `core/js/cloud-sync.js` สลับเข้าโหมด Cloud อัตโนมัติ ส่งและดึงคะแนน Pre/Post/ทุกแล็บจาก Google Sheets + อัปเดต JSON บน Google Drive พร้อมเก็บสำรองลง `localStorage` หากเน็ตหลุด
* **เมื่อเปิดผ่าน XAMPP (`localhost`) หรือเซิร์ฟเวอร์ PHP มหาวิทยาลัย**: บันทึกลง SQLite (`api/lms.php`) เป็นหลัก และส่งสำเนาขึ้น Google Sheets คู่ขนานให้อัตโนมัติ
* **การส่งออกฐานข้อมูล JSON**: เปิดหน้า `admin/index.html` (รหัสผ่าน `rbru4123932`) > แท็บ 4 กด **`📥 ดาวน์โหลดฐานข้อมูล .JSON`** หรือ **`☁️ อัปเดต JSON บน Drive`** ได้ทุกเวลา
