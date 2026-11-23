# แผนแม่บทสถาปัตยกรรมและการพัฒนาเว็บไซต์สื่อการเรียนรู้ออนไลน์เชิงโต้ตอบเรียลไทม์
## สำหรับนักศึกษาหลักสูตรครุศาสตรบัณฑิต (ค.บ.) สาขาวิชาวิทยาศาสตร์ทั่วไป / ฟิสิกส์
### รายวิชา: การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล (รหัสวิชา 4123932)
**คณะครุศาสตร์ มหาวิทยาลัยราชภัฏรำไพพรรณี**

---

## 1. บทนำและหลักการและเหตุผล (Executive Summary & Rationale)

การพัฒนาสื่อการเรียนรู้ออนไลน์สำหรับนักศึกษาหลักสูตร **ครุศาสตรบัณฑิต (ค.บ.)** มีความแตกต่างจากเว็บไซต์การศึกษาทั่วไป เนื่องจากผู้เรียนไม่ได้เป็นเพียง "ผู้รับความรู้ (Learner)" แต่กำลังเตรียมความพร้อมสู่การเป็น **"ผู้ถ่ายทอดความรู้และจัดการเรียนรู้ในอนาคต (Future Teacher)"** 

เว็บไซต์สื่อการเรียนรู้นี้จึงต้องตอบโจทย์ 3 มิติหลัก:
1. **มิติด้านเนื้อหาวิชาการ (Subject Matter):** ความรู้มาตรฐานสากลด้านความปลอดภัยในห้องปฏิบัติการ (ESPreL, GHS, MSDS, การจัดการสารเคมีและของเสีย)
2. **มิติด้านวิทยาการสอน (Pedagogical Excellence):** การออกแบบประสบการณ์การเรียนรู้ (Learning Experience Design) ที่ผู้เรียนสามารถนำแนวคิด รูปแบบกิจกรรม และวิธีจัดกระบวนการทางวิทยาศาสตร์ไปประยุกต์ใช้สอนในโรงเรียนประถมและมัธยมศึกษาได้จริง
3. **มิติด้านวิศวกรรมซอฟต์แวร์และสถาปัตยกรรมเว็บ (Web Architecture & Modular Code):** การออกแบบโครงสร้างโค้ดแบบแยกส่วน (Component-Based Modular Architecture) เพื่อความยืดหยุ่น บำรุงรักษาง่าย โหลดเร็วระดับมิลลิวินาที และพร้อมต่อเติมฟีเจอร์จำลองเสมือนจริง (Interactive Simulators) ในอนาคต

---

## 2. การวิเคราะห์สภาพปัจจุบันและแนวทางแก้ปัญหา (Current State vs. Target State)

| ประเด็นการวิเคราะห์ | สภาพปัจจุบัน (Legacy HTML 15 สัปดาห์) | สถาปัตยกรรมใหม่แบบแยกส่วน (Target Modular Architecture) |
| :--- | :--- | :--- |
| **โครงสร้างไฟล์** | ไฟล์เดี่ยวขนาดใหญ่ 15 ไฟล์ (`deepseek_html_*.html`) แยกกันอิสระ ขนาด ~30KB ต่อไฟล์ | โครงสร้างระบบแยกส่วน (Decoupled): แยก **Data (JSON/MD)**, **Style (CSS)**, **Logic (JS)** และ **View (HTML Shell)** |
| **การจัดการสไตล์ (CSS)** | แต่ละไฟล์มีแท็ก `<style>` ฝังอยู่ในตัว ซ้ำซ้อน 15 เท่า แก้ไขธีม 1 จุดต้องแก้ 15 ไฟล์ | **Unified Design Tokens (CSS Variables)** รวมศูนย์ที่ไฟล์เดียว ปรับเปลี่ยนธีม (Theme) มีผลทันทีทั้งระบบ |
| **ระบบการนำทาง (Navigation)** | ไม่มีแถบเชื่อมโยงระหว่างสัปดาห์ ผู้เรียนต้องเปิดทีละไฟล์ | **App Shell & Unified Curriculum Drawer** สามารถสลับสัปดาห์ที่ 1 - 15 ได้แบบเรียลไทม์ พร้อมจำสเตตัสการเข้าเรียน |
| **การมีปฏิสัมพันธ์ (Interactivity)** | เป็นเนื้อหาแบบอ่านอย่างเดียว (Static Text & Tables) | **Real-time Stateful Widgets:** ระบบคำนวณข้อมูลแล็บอัตโนมัติ, แบบทดสอบวินิจฉัยเชิงโต้ตอบ (Diagnostic Quiz Engine), ระบบเสียงสังเคราะห์ (Web Audio API) |
| **มิติด้านครุศาสตร์ (Pedagogy)** | เน้นเฉพาะเนื้อหาบทเรียนของสัปดาห์นั้นๆ | **Dual-Role View Switcher:** สลับมุมมองระหว่าง "โหมดนักศึกษาทดลอง" และ "โหมดเทคนิคการสอนสำหรับครู (Teacher's Guide)" |

---

## 3. ผังโครงสร้างโครงการแบบแยกส่วน (Modular Directory Structure)

โครงสร้างโฟลเดอร์นี้ออกแบบให้เป็นมาตรฐานสากล สามารถรันผ่านเว็บเซิร์ฟเวอร์ (XAMPP / Apache / Nginx) หรือเปิดบนเบราว์เซอร์ได้ทันทีโดยไม่ต้องพึ่งพา Node.js build tool ที่ซับซ้อน (Zero-Build Vanilla Architecture) ทำให้บำรุงรักษาได้ง่ายที่สุด:

```
cs2027/
├── index.html                     # [Core Shell] หน้าหลักทำหน้าที่เป็น Portal & Weekly Viewer
├── courses.md                     # [Master Spec] เอกสาร มคอ.3 และโครงสร้างหลักสูตร
├── DEVELOPMENT_PLAN.md            # [Architecture] เอกสารแผนแม่บทการพัฒนานี้
│
├── assets/
│   ├── css/
│   │   ├── variables.css          # Design Tokens (สี, ฟอนต์, สเปซซิ่ง, แสงเงา)
│   │   ├── base.css               # Reset, Typography (Sarabun/Outfit), Utilities
│   │   ├── layout.css             # Header, Navigation Drawer, Sidebar, Grid System
│   │   ├── components.css         # UI Cards, Pills, Accordion, Data Tables, Modal
│   │   └── interactive.css        # Interactive Quiz, Simulation Box, Sound Indicator
│   │
│   ├── js/
│   │   ├── app.js                 # Main Application Orchestrator & Hash Router
│   │   ├── state.js               # Reactive State Management (ความก้าวหน้า, สัปดาห์ปัจจุบัน)
│   │   ├── audio-synth.js         # Web Audio API Synthesizer (เสียงคลิก, ถูก/ผิด โดยไม่ต้องโหลดไฟล์ mp3)
│   │   ├── quiz-engine.js         # ตัวขับเคลื่อนแบบทดสอบเชิงวินิจฉัย (Formative Quiz Engine)
│   │   └── lab-calculator.js      # ตัวคำนวณและประมวลผลตารางบันทึกผลแล็บแบบเรียลไทม์
│   │
│   └── icons/
│       ├── ghs/                   # เวกเตอร์ SVG สัญลักษณ์เตือนภัยสารเคมี GHS ทั้ง 9 ประเภท
│       └── lab-tools/             # ไอคอนอุปกรณ์วิทยาศาสตร์ (Beaker, Pipette, Burner, Balance)
│
├── data/
│   ├── curriculum.json            # ฐานข้อมูลภาพรวมรายวิชา, CLOs, และดัชนีทั้ง 15 สัปดาห์
│   └── weeks/                     # แยกเนื้อหาบทเรียนเป็นรายสัปดาห์ (JSON Data Module)
│       ├── week-01.json           # บทนำ มาตรฐานห้องปฏิบัติการและระบบความปลอดภัย
│       ├── week-02.json           # กฎหมาย มาตรฐานสากล และจรรยาบรรณ
│       ├── week-03.json           # การจำแนกประเภทสารเคมีและระบบ GHS
│       ├── week-04.json           # เอกสารข้อมูลความปลอดภัยสารเคมี (SDS/MSDS)
│       ├── week-05.json           # การจัดเก็บสารเคมีตามหลักความเข้ากันได้
│       ├── week-06.json           # การจัดการและการกำจัดของเสียอันตราย
│       ├── week-07.json           # การจำแนก จัดเก็บ และบำรุงรักษาเครื่องแก้ว
│       ├── week-08.json           # การประเมินความเสี่ยงและมาตรการป้องกัน
│       ├── week-09.json           # การประเมินความปลอดภัยตามเกณฑ์ ESPreL
│       ├── week-10.json           # การออกแบบและการเตรียมกิจกรรมปฏิบัติการ
│       ├── week-11.json           # การประยุกต์ใช้วัสดุอุปกรณ์ในท้องถิ่น
│       ├── week-12.json           # การออกแบบการจัดการเรียนรู้สะเต็มศึกษา (STEM)
│       ├── week-13.json           # จิตวิทยาความปลอดภัยและสมรรถนะครู
│       ├── week-14.json           # การจัดทำแผนฉุกเฉินและการซ้อมรับมือ
│       └── week-15.json           # สรุปและประเมินผลสมรรถนะการจัดการห้องแล็บ
│
└── legacy_backup/                 # โฟลเดอร์สำรองไฟล์ HTML เดิมทั้ง 15 สัปดาห์
    ├── deepseek_html_d8a304.html  # สัปดาห์ที่ 1
    ├── deepseek_html_f55e8a.html  # สัปดาห์ที่ 2
    └── ...                        # สัปดาห์ที่ 3 - 15
```

---

## 4. ระบบการออกแบบส่วนติดต่อผู้ใช้ (UI/UX Design System for B.Ed.)

### 4.1 จิตวิทยาชุดสี (Color Psychology & Semantic Tokens)
เลือกใช้ชุดสีที่สะท้อนถึง **"ความปลอดภัย ความสะอาด และห้องปฏิบัติการวิทยาศาสตร์มาตรฐานสากล (Laboratory Emerald & Modern Slate)"**:

```css
:root {
  /* Brand Core - วิทยาศาสตร์ปลอดภัยและน่าเชื่อถือ */
  --color-primary: #0f4c3a;        /* Deep Emerald Lab */
  --color-primary-light: #1e8e6d;  /* Fresh Science Green */
  --color-primary-accent: #2f855a; /* Pine Accent */
  
  /* Interface Surfaces */
  --color-bg-base: #f0fdf4;        /* Soft Mint Tinted Background */
  --color-surface-card: #ffffff;   /* Pure White for high readability */
  --color-surface-glass: rgba(255, 255, 255, 0.85); /* Glassmorphism */
  
  /* Typography */
  --color-text-main: #1a202c;      /* Slate 900 - คมชัดสูง */
  --color-text-muted: #4a5568;     /* Slate 600 - สำหรับคำอธิบายรอง */
  --color-text-inverse: #ffffff;
  
  /* Status & GHS Safety Colors */
  --color-danger: #dc2626;         /* Flammable / Toxic Red */
  --color-warning: #d97706;        /* Warning Orange / Caution */
  --color-info: #0284c7;           /* PPE / Mandatory Blue */
  --color-success: #16a34a;        /* Safe / Passed Green */
  
  /* Interactive Feedback */
  --shadow-sm: 0 2px 4px rgba(15, 76, 58, 0.06);
  --shadow-md: 0 6px 16px rgba(15, 76, 58, 0.10);
  --shadow-lg: 0 12px 28px rgba(15, 76, 58, 0.16);
  --radius-card: 16px;
  --radius-pill: 9999px;
  --transition-smooth: all 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}
```

### 4.2 ระบบตัวอักษร (Typography)
* **ภาษาไทย:** `font-family: 'Sarabun', -apple-system, sans-serif;` 
  * ให้น้ำหนักชัดเจน (Regular 400 สำหรับเนื้อหา, SemiBold 600 สำหรับหัวข้อย่อย, Bold 700 สำหรับชื่อบท)
  * Line-height: `1.75` เพื่อความสบายตาในการอ่านเนื้อหาทางวิชาการ
* **ภาษาอังกฤษและสูตรวิทยาศาสตร์:** `font-family: 'Outfit', 'Sarabun', sans-serif;`
  * ออกแบบตัวเลขและรหัสสารเคมี (เช่น $H_2SO_4$, CAS No., CLO-1) ให้คมชัดเป็นสากล

### 4.3 โหมดการแสดงผลแบบคู่ขนาน (Dual-Role Educational Switcher)
สวิตช์บนแถบเมนูด้านบนที่นักศึกษาครูสามารถกดสลับได้ทันที:
1. **Student Learner Mode (โหมดผู้เรียน):** แสดงเนื้อหาบทเรียน, ตารางบันทึกผล, คำถามชวนคิด และแบบทดสอบ
2. **Pedagogical / Teacher Mode (โหมดครูผู้สอน):** ไฮไลต์กล่องสีเหลืองอำพันระบุ:
   * **มโนทัศน์ที่มักเข้าใจคลาดเคลื่อน (Common Misconceptions)** ของนักเรียนระดับประถม-มัธยม
   * **คำถามกระตุ้นการสืบเสาะ (Inquiry Prompt Questions)** ที่ครูควรใช้ถามในชั้นเรียน
   * **ข้อควรระวังพิเศษด้านความปลอดภัย (Teacher Safety Guardrails)**

---

## 5. สถาปัตยกรรมโมดูลฟังก์ชันเชิงโต้ตอบเรียลไทม์ (Real-Time Interactive Modules)

เพื่อยกระดับเว็บไซต์จาก "เอกสารอ่านออนไลน์" ให้เป็น **"สื่อการเรียนรู้เชิงโต้ตอบเสมือนจริง"** ระบบจะมีโมดูลสำคัญ 4 ตัวดังนี้:

### 5.1 ระบบนำทางและจำสถานะแบบเรียลไทม์ (Stateful Router & Progress Tracking)
* ใช้งาน URL Hash Routing (เช่น `index.html#week-01` ถึง `#week-15`) ทำให้นักศึกษาสามารถบุ๊กมาร์กหรือส่งลิงก์ตรงไปยังสัปดาห์ที่ต้องการได้ทันที
* บันทึกความก้าวหน้าการเรียนรู้ (Progress Indicator) ลงใน `localStorage` ของเบราว์เซอร์อัตโนมัติ (เช่น สัปดาห์ที่เรียนจบแล้ว, คะแนนแบบทดสอบย่อย)

### 5.2 โมดูลตารางบันทึกผลการทดลองและคำนวณอัตโนมัติ (Smart Experiment Data Table)
* ช่องกรอกข้อมูลว่างเปล่า (Strict Blank Inputs) ให้นักศึกษากรอกค่าตัวเลขจากการปฏิบัติการจริง
* ฟังก์ชันคำนวณผลลัพธ์แบบเรียลไทม์ (Live Computation):
  * คำนวณค่าเฉลี่ย ($\bar{X}$), ส่วนเบี่ยงเบนมาตรฐาน ($SD$), และร้อยละความคลาดเคลื่อน (% Error)
  * อัปเดตเส้นกราฟหรือแผนภาพผลลัพธ์ทันทีเมื่อกรอกตัวเลขครบ

### 5.3 โมดูลแบบทดสอบประเมินผลเชิงวินิจฉัย (Formative Diagnostic Quiz Engine)
* ข้อสอบแบบปรนัยและสถานการณ์จำลอง (Scenario-Based Assessment)
* ตรวจคำตอบทันที (Instant Grading) เมื่อกดเลือกตัวเลือก:
  * แสดงกล่องอธิบายเหตุผลว่าทำไมข้อนั้นถูก หรือทำไมข้ออื่นถึงผิด
  * ผูกคะแนนเข้ากับผลลัพธ์การเรียนรู้รายสัปดาห์ (CLOs)
* ระบบเสียงสังเคราะห์ผ่าน Web Audio API:
  * เสียงติ๊ง (Success Chime) เมื่อตอบถูก
  * เสียงทุ้มนุ่มนวล (Soft Thud) เมื่อตอบผิด โดยไม่มีไฟล์เสียง mp3 ภายนอกให้เปลืองแบนด์วิดท์

### 5.4 โมดูลจำลองการจัดสารเคมีและสัญลักษณ์ GHS (Interactive Drag & Drop Mini-Lab)
* การลากป้ายสัญลักษณ์ GHS ไปจับคู่กับสารเคมี เช่น กรดไฮโดรคลอริก ($HCl$), เอทานอล ($C_2H_5OH$), โซเดียมไฮดรอกไซด์ ($NaOH$)
* การจำลองตู้เก็บสารเคมี (Chemical Compatibility Cabinet): แจ้งเตือนอันตรายทันที (Real-Time Warning) หากผู้เรียนลากสารที่ไม่ควรเก็บร่วมกัน (Incompatible Chemicals) มาไว้ในชั้นเดียวกัน

---

## 6. แผนงานการดำเนินงานแบ่งเป็น 4 ระยะ (Phased Implementation Roadmap)

```mermaid
gantt
    title แผนงานการพัฒนาเว็บไซต์สื่อการเรียนรู้แบบแยกส่วน (4 ระยะ)
    dateFormat  YYYY-MM-DD
    section ระยะที่ 1: วางรากฐานและระบบสไตล์
    สร้าง Modular Architecture & CSS Design Tokens    :a1, 2026-10-28, 2d
    พัฒนา App Shell (index.html) & Navigation Drawer :a2, after a1, 2d
    section ระยะที่ 2: จัดระเบียบเนื้อหา 15 สัปดาห์
    แปลงเนื้อหาจาก Legacy HTML สู่ JSON Data Modules :b1, after a2, 4d
    สร้าง Dynamic Content Renderer Component        :b2, after b1, 2d
    section ระยะที่ 3: ระบบโต้ตอบและเครื่องมือคำนวณ
    พัฒนา Formative Quiz Engine พร้อม Web Audio Synth:c1, after b2, 3d
    พัฒนา Smart Experiment Blank Table & Calculator :c2, after c1, 3d
    section ระยะที่ 4: ยกระดับครุศาสตร์และทดสอบระบบ
    เพิ่ม Dual-Role Teacher Mode & Pedagogical Guides:d1, after c2, 2d
    ทดสอบการแสดงผลบนมือถือ/แท็บเล็ต/สมาร์ทบอร์ด      :d2, after d1, 2d
```

### รายละเอียดในแต่ละระยะ:

### 🔹 ระยะที่ 1: การวางรากฐานและระบบสไตล์รวมศูนย์ (Foundation & Design System)
* จัดตั้งโครงสร้างโฟลเดอร์ `assets/css/`, `assets/js/`, `data/`
* พัฒนา `variables.css`, `base.css`, `layout.css`, `components.css` เพื่อควบคุมมาตรฐานความสวยงามและตอบสนองทุกขนาดหน้าจอ
* พัฒนา `index.html` เป็น Master Shell พร้อม Header, Curriculum Progress Drawer, และ Content Viewport

### 🔹 ระยะที่ 2: การจัดระเบียบเนื้อหาและระบบดึงข้อมูลแบบไดนามิก (Data Separation & Rendering)
* ดึงข้อมูลเนื้อหาจากไฟล์เดิม 15 ไฟล์ (`deepseek_html_*.html`) แปลงเป็นโมดูลข้อมูลที่มีโครงสร้างชัดเจนใน `data/weeks/week-01.json` ถึง `week-15.json`
* โครงสร้างข้อมูลแต่ละสัปดาห์ประกอบด้วย:
  * ชื่อสัปดาห์, รหัส CLO ที่เกี่ยวข้อง, วัตถุประสงค์เชิงพฤติกรรม
  * เนื้อหาหลักและสัญลักษณ์ความปลอดภัย
  * ตารางปฏิบัติการและขั้นตอนการทดลอง
  * ข้อคำถามประเมินผลและคำอธิบายเฉลย
  * คำแนะนำสำหรับครูผู้สอน (Pedagogical Notes)
* สำรองไฟล์เดิมไว้ในโฟลเดอร์ `legacy_backup/` เพื่อความปลอดภัยของข้อมูล

### 🔹 ระยะที่ 3: ระบบปฏิสัมพันธ์เรียลไทม์และตัวประเมินผล (Interactive Engines)
* เขียนโมดูล `quiz-engine.js` ที่เรนเดอร์แบบทดสอบ ตรวจคำตอบ และคำนวณเปอร์เซ็นต์ความเข้าใจทันที
* เขียนโมดูล `audio-synth.js` มอบประสบการณ์เสียงตอบสนองระดับพรีเมียม
* เขียนโมดูล `lab-calculator.js` สำหรับกรอกผลการทดลองและประมวลผลทางสถิติแบบเรียลไทม์

### 🔹 ระยะที่ 4: โหมดครูผู้สอนและการทดสอบคุณภาพ (Teacher Empowerment & QA)
* ผสานฟีเจอร์ **Teacher View** เพื่อให้นักศึกษาครูเห็นแนวทางการสอนเด็กนักเรียน
* ตรวจสอบการใช้งานตามเกณฑ์ Accessibility (WCAG 2.1 AA) เช่น ความตัดกันของสี (Color Contrast), ขนาดตัวอักษร, และการสัมผัสบนจอ Touch Screen
* ทดสอบการทำงานบนเบราว์เซอร์หลัก (Chrome, Safari, Edge, Firefox) ทั้งบนคอมพิวเตอร์และอุปกรณ์พกพา

---

## 7. คู่มือการพัฒนาและต่อเติมในอนาคต (Developer & Extension Guide)

### 7.1 วิธีการปรับปรุงธีมหรือสไตล์ทั้งระบบ (One-Stop Theming)
หากต้องการเปลี่ยนสีหลักหรือฟอนต์ในอนาคต **ไม่ต้องแก้ไฟล์ HTML ใดๆ เลย** ให้เปิดไฟล์:
👉 `assets/css/variables.css`
และแก้ไขค่าตัวแปร เช่น:
```css
/* เปลี่ยนสีหลักจากมรกตเป็นน้ำเงินวิทยาศาสตร์ */
--color-primary: #1e3a8a;
--color-primary-light: #2563eb;
```
ทุกหน้าจอ ทุกสัปดาห์ และทุกคอมโพเนนต์จะเปลี่ยนตามทันที 100%

### 7.2 วิธีการแก้ไขหรือเพิ่มเนื้อหาสัปดาห์ใหม่
เมื่อต้องการอัปเดตเนื้อหาบทเรียน ไม่จำเป็นต้องเขียนโค้ด HTML ใหม่ เพียงแก้ไขไฟล์ข้อมูลใน:
👉 `data/weeks/week-XX.json`
เพิ่มหรือแก้ไขข้อความตาม Schema เช่น:
```json
{
  "weekNumber": 1,
  "title": "บทนำสู่มาตรฐานห้องปฏิบัติการวิทยาศาสตร์",
  "clos": ["CLO-1", "CLO-5"],
  "topics": [
    {
      "title": "ความสำคัญของความปลอดภัย",
      "content": "เนื้อหาคำอธิบาย..."
    }
  ],
  "quiz": [
    {
      "question": "มาตรฐานความปลอดภัยห้องปฏิบัติการของไทยคือข้อใด?",
      "options": ["ISO 9001", "ESPreL", "TIS 17025", "FDA"],
      "answerIndex": 1,
      "explanation": "ESPreL คือมาตรฐานความปลอดภัยห้องปฏิบัติการวิจัยในประเทศไทย"
    }
  ]
}
```

---

## 8. สรุปผลประโยชน์ที่ได้รับ (Expected Outcomes)
1. **โค้ดสะอาด เป็นระเบียบ (High Maintainability):** ลดความซ้ำซ้อนของโค้ดลงกว่า 70% 
2. **โหลดรวดเร็ว ไม่หน่วงเครื่อง (Blazing Fast Performance):** อาศัย Native Vanilla Web API ไม่ต้องใช้เฟรมเวิร์กขนาดใหญ่ รันบน XAMPP และเปิดออฟไลน์ได้อย่างราบรื่น
3. **ส่งเสริมสมรรถนะนักศึกษาครูอย่างแท้จริง (Pedagogically Empowered):** ไม่เพียงได้อ่านเนื้อหา แต่ได้ฝึกวิเคราะห์ วินิจฉัย และมองเห็นวิธีการนำความรู้ไปสอนเด็กนักเรียนในอนาคต
4. **พร้อมขยายผล (Future-Proof):** สถาปัตยกรรมนี้พร้อมรองรับการเชื่อมต่อกับฐานข้อมูล SQLite/MySQL, ระบบประเมินผลออนไลน์ และเซนเซอร์ IoT ในอนาคตได้อย่างไร้รอยต่อ
