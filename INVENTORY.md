# คลังข้อมูลรายวิชา 4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล (InterLab 2027)

รวบรวมเมื่อ: 4 ธันวาคม 2026  
ปลายทาง: `/Applications/XAMPP/xamppfiles/htdocs/inter_lab2027`  
หมายเหตุ: ไฟล์ทั้งหมดถูก **คัดลอก (Copy)** มาจากต้นฉบับ โดยไม่มีการลบหรือเคลื่อนย้ายไฟล์ต้นฉบับ

---

## โครงสร้างโฟลเดอร์และแหล่งที่มาเดิม

### 1. `01_web_platform_4123932/` — แพลตฟอร์มเว็บหลัก + 3D Simulator + บทเรียน 15 สัปดาห์
- **แหล่งที่มาเดิม:** `/Applications/XAMPP/xamppfiles/htdocs/G2_Education_Curriculum_Exam/4123932_international_science_laboratory_management/`
- **องค์ประกอบสำคัญ:**
  - `index.html`, `portal.html` — หน้าหลักรายวิชาและ Portal
  - `simulator_3d/` — ห้องปฏิบัติการจำลอง 3 มิติ (พร้อมฐานข้อมูล `data/lab4123932_local.sqlite` และโมดูล `js/modules/lab-modules.js`)
  - `deepseek_html_20261027_*.html` (15 ไฟล์) — สื่อการสอน HTML รายสัปดาห์
  - `DEVELOPMENT_PLAN.md`, `courses.md` — แผนการพัฒนาและโครงสร้างรายวิชา
  - `lab4123932_rbru_deploy.zip` — แพ็กเกจสำหรับ Deploy ขึ้นเซิร์ฟเวอร์ RBRU
  - `เล่มหลักสูตร ค.บ.วิทยาศาสตร์ทั่วไป (30 ก.ย. 2569).pdf`, `เล่มหลักสูตร คบ ฟิสิกส์ 67 ส่งครุสภา.pdf`

### 2. `02_legacy_course_web/` — เว็บรายวิชาและสื่อการสอนเวอร์ชันก่อนหน้า
- `jc-web2026_lab_management/` (`index.php`, `index0.php`, `index-old.php`)
  - จาก `/Applications/XAMPP/xamppfiles/htdocs/G8_Web_Systems_Business_Sandbox/8.3_เว็บส่วนตัว_พอร์ตโฟลิโอ/jc-web2026/courses/lab_management/`
- `jc-web2026_materials/` (`lab_mgt_week1-5.html`, `lab_mgt_week6-8.html`, `lab_mgt_week9-10.html`, `lab_mgt_week11-15.html`)
  - จาก `/Applications/XAMPP/xamppfiles/htdocs/G8_Web_Systems_Business_Sandbox/8.3_เว็บส่วนตัว_พอร์ตโฟลิโอ/jc-web2026/materials/`
- `jirapat_web2026_lab_management/` (`index.php`, `inter_lab.pdf`)
  - จาก `/Applications/XAMPP/xamppfiles/htdocs/G3_Agri_Microbiology_SmartFarm/3.4_จุลชีววิทยาและจุลินทรีย์/03_Courses_Web/jirapat_web2026/`
- `jiarapat2026_storage_4123932/` (`content.json`)
  - จาก `/Applications/XAMPP/xamppfiles/htdocs/G2_Education_Curriculum_Exam/04_Education_Exam/Jiarapat2026/storage/database/courses/4123932/`

### 3. `03_tqf_curriculum/` — มคอ.3, มคอ.5, และแบบทวนสอบผลสัมฤทธิ์
- `2568_1_ReExam/`
  - `25681-t3-4123932-sec1_25936410342.docx` / `.txt`
  - `25681-t5-4123932-sec1_25936410342.docx` / `.txt`
  - `sci_4123932_t3.txt`, `sci_4123932_t5.txt`
  - จาก `/Applications/XAMPP/xamppfiles/htdocs/G2_Education_Curriculum_Exam/04_Education_Exam/ReExam/`
- `2568_2_TQF3_TQF5/`
  - `มคอ 3 ห้องเรียนวิทย์สากล.docx`, `มคอ 3 ห้องเรียนวิทย์สากล.pdf`
  - `มคอ 5 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล.docx`
  - `มคอ_3_ห้องเรียนวิทย์สากล.txt`
  - จาก `~/Documents/01_Teaching_Curriculum/มค3- 5 /` และ `htdocs/.../Jiarapat2026/jirapat_courses2026/`
- `2569_2_TQF3/`
  - `มคอ 3 การจัดการห้องเรียนวิทยาศาสตร์สากล.docx`
  - จาก `~/Documents/01_Teaching_Curriculum/มค3- 5 /มคอ.3 - ปีการศึกษา 2569 ภาคเรียนที่ 2/`
- `verification_2568/`
  - `ฟอร์มทวนสอบ 2568 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล.doc`
  - จาก `~/Downloads/05_ข้อเสนอโครงการ_ทุนวิจัย_และการประเมิน/02_งานประเมินผลงานและบทความวิจัย/ทวนสอบ 2568/`

### 4. `04_exams_and_classlist/` — ข้อสอบและรายชื่อนักศึกษา
- `ข้อสอบปลายภาค การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล  2568.docx`
  - จาก `~/Documents/01_Teaching_Curriculum/ข้อสอบ 2025-2026/`
- `classlist2569_2_4123932_62_1.pdf`
  - จาก `~/Documents/01_Teaching_Curriculum/สอน 2569-2/`

### 5. `05_media_and_assets/` — ภาพปก ภาพประกอบ และสื่อกราฟิก
- `inter_lab1.jpg`, `inter_lab2.png` — จาก `htdocs/.../jirapat_web2026/schedule_img/`
- `lab_management_cover_ct2027.png` — จาก `htdocs/ct-web2027/public/assets/covers/lab_management.png`
- `lab_management_jc2026.png` — จาก `htdocs/.../jc-web2026/chewa/generated/lab_management.png`
- `lab_management.svg` — จาก `htdocs/.../Jiarapat2026/schedule_img/lab_management.svg`
- `ห้องเรียนวิทย์_Sci-Fi_WebAR_AI.png` — จาก `~/Downloads/04_AI_AR_VR_และการเขียนโค้ด/01_AR_VR_Simulations_and_WebApps/`
