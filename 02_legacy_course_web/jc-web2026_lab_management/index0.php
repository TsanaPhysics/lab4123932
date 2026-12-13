<?php include '../../includes/header.php'; ?>
<?php include '../../includes/navbar.php'; ?>

<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>4123932 Lab Management</title>
    <link rel="stylesheet" href="../../css/style.css">
    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        :root {
            --background-color: #2d2a26;
            --card-background: #423c37;
            --text-primary: #f7fafc;
            --text-secondary: #a0aec0;
            --accent-color: #f6ad55; /* Main Orange */
            --accent-color-hover: #fbd38d;
            --border-color: #63584e;
        }
        body {
            background-color: var(--background-color);
            color: var(--text-primary);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
        }
        .course-hero {
            background: linear-gradient(45deg, #dd6b20, #f6ad55);
            color: white;
            padding: 4rem 2rem;
            text-align: center;
            border-radius: 12px;
            margin: 2rem auto;
            max-width: 1200px;
            box-shadow: 0 10px 20px rgba(0,0,0,0.2);
        }
        .course-hero h1 {
            font-size: 2.5rem; /* Adjusted for longer title */
            font-weight: 700;
            text-shadow: 1px 1px 3px rgba(0,0,0,0.3);
        }
        .course-hero p {
            font-size: 1.2rem;
            margin-top: 0.5rem;
            opacity: 0.9;
        }
        .course-container {
            max-width: 1200px;
            margin: 2rem auto;
            padding: 0 1rem;
        }
        .section-title {
            text-align: center;
            font-size: 2.5rem;
            margin-bottom: 3rem;
            color: var(--text-primary);
            font-weight: 600;
        }
        .topic-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
            gap: 2rem;
        }
        .topic-card {
            background-color: var(--card-background);
            border-radius: 12px;
            border: 1px solid var(--border-color);
            box-shadow: 0 4px 8px rgba(0,0,0,0.2);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            display: flex;
            flex-direction: column;
        }
        .topic-card:hover {
            transform: translateY(-8px);
            box-shadow: 0 12px 24px rgba(0,0,0,0.3);
        }
        .topic-card .image-container {
            height: 180px;
            padding: 1.5rem;
            background-color: rgba(0,0,0,0.2);
            display: flex;
            align-items: center;
            justify-content: center;
        }
        .topic-card img {
            width: 100%;
            max-height: 100%;
            object-fit: contain;
        }
        .topic-header {
            padding: 1.5rem;
            flex-grow: 1;
        }
        .topic-header h3 {
            font-size: 1.75rem;
            color: var(--accent-color);
            margin-bottom: 1rem;
            font-weight: 600;
        }
        .topic-card-content {
            padding: 0 1.5rem 1.5rem;
            display: none; /* Hidden by default */
            border-top: 1px solid var(--border-color);
            margin-top: 1rem;
        }
        .topic-card-content.show {
            display: block;
        }
        .topic-card-content p {
            font-size: 1rem;
            line-height: 1.7;
            margin-bottom: 1rem;
            color: var(--text-secondary);
        }
        .summary-table {
            width: 100%;
            border-collapse: collapse;
            font-size: 0.9rem;
            margin-bottom: 1rem;
        }
        .summary-table th, .summary-table td {
            padding: 0.75rem;
            text-align: left;
            border-bottom: 1px solid var(--border-color);
        }
        .summary-table th {
            color: var(--text-primary);
        }
        .content-section {
            margin-top: 1.5rem;
            padding-top: 1.5rem;
            border-top: 1px dashed var(--border-color);
        }
        .content-section h4 {
            font-size: 1.2rem;
            color: var(--accent-color);
            margin-bottom: 0.75rem;
        }
        details {
            background-color: rgba(0,0,0,0.2);
            border: 1px solid var(--border-color);
            border-radius: 8px;
            padding: 1rem;
            margin-top: 1rem;
        }
        summary {
            font-weight: 600;
            cursor: pointer;
            color: var(--accent-color-hover);
        }
        .solution, .exercise-problem {
            padding-top: 1rem;
            font-size: 0.95rem;
            color: var(--text-secondary);
        }
        .placeholder-diagram {
            background-color: rgba(0,0,0,0.2);
            border: 2px dashed var(--border-color);
            border-radius: 8px;
            padding: 2rem;
            text-align: center;
            color: var(--text-secondary);
        }
        .toggle-button {
            background-color: var(--accent-color);
            color: var(--background-color);
            border: none;
            border-radius: 8px;
            padding: 0.75rem 1.5rem;
            font-size: 1rem;
            font-weight: 600;
            cursor: pointer;
            transition: background-color 0.3s ease;
            width: calc(100% - 3rem);
            margin: 0 1.5rem 1.5rem;
        }
        .toggle-button:hover {
            background-color: var(--accent-color-hover);
        }
        .toggle-button .fas {
            margin-right: 0.5rem;
        }
    </style>
</head>
<body>
    <div class="course-hero">
        <h1>4123932 Lab Management</h1>
        <h1>International Science Laboratory Management</h1>
    </div>

    <div class="course-container">
        <h2 class="section-title">คำอธิบายรายวิชา</h2>
        <div class="course-description" style="padding: 1.5rem; background-color: var(--card-background); border-radius: 12px; margin-bottom: 2rem; font-size: 1.1rem; line-height: 1.8; color: var(--text-secondary);">
            <p>รู้หลักการเรียกชื่ออุปกรณ์/สารเคมีและวิธีการใช้อย่างถูกต้องปลอดภัย (MSDS) สัญลักษณ์และระดับอันตรายของสารเคมี นำความรู้ด้านการจัดการสารเคมี การแยกประเภทหมวดหมู่ การเก็บ และการกำจัดสารเคมี การแยกประเภทหมวดหมู่และการจัดเก็บอุปกรณ์ทางวิทยาศาสตร์ เพื่อจัดการห้องปฏิบัติการวิทยาศาสตร์ในโรงเรียนตามหลักปฏิบัติสากล จัดเตรียมห้องปฏิบัติการและใช้อุปกรณ์ทางวิทยาศาสตร์เพื่อจัดกิจกรรมปฏิบัติการวิทยาศาสตร์สำหรับนักเรียนผ่านกระบวนการทางวิทยาศาสตร์ ตามสาระการเรียนรู้วิทยาศาสตร์ระดับประถมศึกษาและมัธยมศึกษาตอนต้นของหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน</p>
            <p style="background-color: aliceblue; color:blue">Explain the principles for naming equipment/chemicals and how to use them correctly and safely based on MSDS. Indicate symbols and danger levels of chemicals. Apply knowledge for chemical management, classification, storage, and disposal of chemicals. Classify and storage scientific equipment to manage scientific laboratories in schools followed by International practices. Prepare experiments and use scientific equipment to organize science hands-on activities for students through scientific processes based on the science learning content for primary and secondary educations.</p>
        </div>

        <div class="topic-grid">

            <!-- Week 1: Introduction and Safety Culture -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/1_handling.svg" alt="Lab Introduction"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 1: แนะนำรายวิชาและวัฒนธรรมความปลอดภัย</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> ปฐมนิเทศและภาพรวมการจัดการห้องปฏิบัติการ</p>
                    <ul>
                        <li>แนะนำเป้าหมาย คำอธิบายรายวิชา และเกณฑ์การประเมินผล</li>
                        <li>ความสำคัญของการจัดการห้องปฏิบัติการตามมาตรฐานสากล</li>
                        <li>"วัฒนธรรมความปลอดภัย" (Safety Culture) ในห้องปฏิบัติการ</li>
                        <li>กรณีศึกษา: อุบัติเหตุในห้องปฏิบัติการและบทเรียนที่ได้รับ</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> เหตุใดวัฒนธรรมความปลอดภัยจึงสำคัญในห้องปฏิบัติการ?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ช่วยสร้างสภาพแวดล้อมที่ปลอดภัย ลดความเสี่ยงของอุบัติเหตุ และส่งเสริมการทำงานอย่างมีประสิทธิภาพ</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 2: Basic Lab Safety -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/2_hazards.svg" alt="Lab Safety"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 2: ความปลอดภัยในห้องปฏิบัติการเบื้องต้น</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> หลักปฏิบัติเพื่อความปลอดภัยที่เป็นสากล (Universal Safety Precautions)</p>
                    <ul>
                        <li>อุปกรณ์ป้องกันส่วนบุคคล (PPE) และการใช้งานที่ถูกต้อง</li>
                        <li>การจัดการพื้นที่ทำงาน: การระบายอากาศ, แสงสว่าง, ทางออกฉุกเฉิน</li>
                        <li>อุปกรณ์ฉุกเฉิน: ที่ล้างตา, ฝักบัวฉุกเฉิน, ถังดับเพลิง</li>
                        <li>การปฐมพยาบาลเบื้องต้นสำหรับการบาดเจ็บในห้องปฏิบัติการ</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> ยกตัวอย่างอุปกรณ์ PPE ที่จำเป็นในห้องปฏิบัติการมา 3 ชนิด</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>แว่นตานิรภัย, ถุงมือ, เสื้อกาวน์</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 3: Scientific Process Skills -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/scientific_process.svg" alt="Scientific Process"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 3: ทักษะกระบวนการทางวิทยาศาสตร์ในงานปฏิบัติการ</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การออกแบบการทดลองอย่างเป็นระบบ</p>
                    <ul>
                        <li>ทบทวนทักษะกระบวนการทางวิทยาศาสตร์ที่สำคัญ: การสังเกต, การตั้งสมมติฐาน, การกำหนดและควบคุมตัวแปร, การกำหนดนิยามเชิงปฏิบัติการ</li>
                        <li>การออกแบบการทดลองเพื่อความปลอดภัยและประสิทธิภาพ</li>
                        <li>การบันทึกข้อมูลและการเขียนรายงานผลการทดลอง</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> "ตัวแปรต้น" และ "ตัวแปรตาม" ในการทดลองคืออะไร?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ตัวแปรต้นคือสิ่งที่ถูกควบคุมหรือเปลี่ยนแปลงโดยผู้ทดลอง ส่วนตัวแปรตามคือผลลัพธ์ที่เกิดขึ้นจากการเปลี่ยนแปลงนั้น</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 4: MSDS/SDS and GHS -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/2_hazards.svg" alt="MSDS GHS"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 4: เอกสารข้อมูลความปลอดภัยและสัญลักษณ์ความเป็นอันตราย</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การอ่านและตีความ MSDS/SDS และระบบ GHS</p>
                    <ul>
                        <li>ทำความเข้าใจเอกสารข้อมูลความปลอดภัยของสารเคมี (MSDS/SDS) ทั้ง 16 ส่วน</li>
                        <li>ระบบสัญลักษณ์แสดงความเป็นอันตรายสากล (GHS): รูปสัญลักษณ์ (Pictograms), คำสัญญาณ (Signal Words)</li>
                        <li>การเรียกชื่อสารเคมีและอุปกรณ์เบื้องต้น</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> สัญลักษณ์ GHS รูปกะโหลกไขว้หมายถึงอะไร?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>สารเคมีมีพิษร้ายแรงถึงตายได้</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 5: Chemical Storage and Classification -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/3_chem_mgmt.svg" alt="Chemical Storage"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 5: การจัดเก็บและแยกประเภทสารเคมี</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> หลักการจัดเก็บสารเคมีอย่างปลอดภัย</p>
                    <ul>
                        <li>การจำแนกประเภทสารเคมีตามความเป็นอันตราย (เช่น สารไวไฟ, สารกัดกร่อน, สารออกซิไดซ์)</li>
                        <li>หลักการ "เข้ากันไม่ได้" (Incompatibility) ในการจัดเก็บ</li>
                        <li>การออกแบบและจัดการตู้เก็บสารเคมีและพื้นที่จัดเก็บ</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> เหตุใดจึงไม่ควรเก็บสารไวไฟไว้ใกล้แหล่งความร้อน?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>เพื่อป้องกันการระเหยและติดไฟได้ง่าย</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 6: Chemical Waste Management -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/3_chem_mgmt.svg" alt="Waste Management"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 6: การจัดการของเสียและการกำจัดสารเคมี</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การจัดการของเสียในห้องปฏิบัติการ</p>
                    <ul>
                        <li>การคัดแยกประเภทของเสีย (ของเสียทั่วไป, ของเสียอันตราย, ของมีคม, ของเสียชีวภาพ)</li>
                        <li>วิธีการกำจัดสารเคมีเบื้องต้นตามหลักปฏิบัติสากล</li>
                        <li>การเคลื่อนย้ายและขนส่งสารเคมีและของเสียอย่างปลอดภัย</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> ควรทิ้งสารเคมีอันตรายลงในท่อระบายน้ำโดยตรงหรือไม่?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ไม่ควร เพราะอาจก่อให้เกิดอันตรายต่อสิ่งแวดล้อมและระบบบำบัดน้ำเสีย</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 7: Equipment Management -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/4_equip_mgmt.svg" alt="Equipment Management"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 7: การจัดการอุปกรณ์และเครื่องมือทางวิทยาศาสตร์</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การจัดเก็บและบำรุงรักษาอุปกรณ์</p>
                    <ul>
                        <li>การแยกประเภทหมวดหมู่และการจัดเก็บอุปกรณ์ (เครื่องแก้ว, เครื่องมือวัด, อุปกรณ์ไฟฟ้า)</li>
                        <li>การทำความสะอาดและบำรุงรักษาอุปกรณ์เบื้องต้น</li>
                        <li>การจัดทำบัญชีและระบบเบิก-จ่ายอุปกรณ์</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> เหตุใดการทำบัญชีอุปกรณ์จึงสำคัญ?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ช่วยให้ทราบจำนวนอุปกรณ์ที่มีอยู่ สถานะการใช้งาน และวางแผนการจัดซื้อหรือซ่อมบำรุงได้</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 8: Midterm Exam -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/midterm_exam.svg" alt="Midterm Exam"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 8: สอบกลางภาค</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>ขอบเขต:</strong> เนื้อหาในสัปดาห์ที่ 1-7</p>
                    <p>เตรียมตัวให้พร้อมสำหรับการสอบกลางภาค ซึ่งจะครอบคลุมหลักการพื้นฐานความปลอดภัยสากล การจัดการสารเคมีและวัสดุ</p>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 9: Biological Science Lab Management -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/biological_lab.svg" alt="Biological Lab"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 9: การจัดการห้องปฏิบัติการวิทยาศาสตร์ชีวภาพ</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การประยุกต์ใช้หลักการกับห้องปฏิบัติการชีววิทยา</p>
                    <ul>
                        <li>การจัดการเชื้อจุลินทรีย์, การใช้กล้องจุลทรรศน์</li>
                        <li>การจัดการของเสียชีวภาพ, เทคนิคปลอดเชื้อ (Aseptic technique)</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> เหตุใดจึงต้องใช้เทคนิคปลอดเชื้อในการทำงานกับเชื้อจุลินทรีย์?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>เพื่อป้องกันการปนเปื้อนของเชื้อจุลินทรีย์ที่ไม่ต้องการและรักษาความบริสุทธิ์ของตัวอย่าง</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 10: Physical Science Lab Management -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/physical_lab.svg" alt="Physical Lab"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 10: การจัดการห้องปฏิบัติการวิทยาศาสตร์กายภาพ</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การประยุกต์ใช้หลักการกับห้องปฏิบัติการฟิสิกส์/เคมี</p>
                    <ul>
                        <li>ความปลอดภัยทางไฟฟ้า, การจัดการอุปกรณ์วัดและวงจรไฟฟ้า</li>
                        <li>การจัดเก็บอุปกรณ์ที่เปราะบาง, การจัดการสารเคมีเฉพาะทาง</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> ข้อควรระวังในการใช้อุปกรณ์ไฟฟ้าในห้องปฏิบัติการคืออะไร?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ตรวจสอบสายไฟและปลั๊กให้พร้อมใช้งาน ไม่ใช้มือเปียกสัมผัสอุปกรณ์ และระมัดระวังการลัดวงจร</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 11: Designing Student Activities Part 1 -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/6_activities.svg" alt="Designing Activities"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 11: การจัดกิจกรรมปฏิบัติการสำหรับนักเรียน (ส่วนที่ 1)</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การออกแบบและเตรียมปฏิบัติการวิทยาศาสตร์ในโรงเรียน</p>
                    <ul>
                        <li>วิเคราะห์สาระการเรียนรู้วิทยาศาสตร์ (ระดับประถมศึกษาและมัธยมศึกษา) เพื่อออกแบบกิจกรรม</li>
                        <li>การประเมินความเสี่ยง (Risk Assessment) สำหรับกิจกรรมของนักเรียน</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> การประเมินความเสี่ยงก่อนจัดกิจกรรมปฏิบัติการมีประโยชน์อย่างไร?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ช่วยระบุอันตรายที่อาจเกิดขึ้นและวางแผนมาตรการป้องกันเพื่อความปลอดภัยของนักเรียน</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 12: Designing Student Activities Part 2 (Workshop) -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/6_activities.svg" alt="Activities Workshop"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 12: การจัดกิจกรรมปฏิบัติการสำหรับนักเรียน (ส่วนที่ 2)</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> Workshop: การจัดเตรียมห้องปฏิบัติการ</p>
                    <ul>
                        <li>ฝึกปฏิบัติการจัดเตรียมห้องปฏิบัติการและอุปกรณ์สำหรับกิจกรรมที่ออกแบบ</li>
                        <li>การสาธิตและการควบคุมดูแลนักเรียนในห้องปฏิบัติการ</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> สิ่งสำคัญที่สุดในการควบคุมดูแลนักเรียนในห้องปฏิบัติการคืออะไร?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>การสื่อสารกฎระเบียบและขั้นตอนความปลอดภัยอย่างชัดเจน และการสังเกตการณ์อย่างใกล้ชิด</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 13: Relevant Laws and Regulations -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/5_standards.svg" alt="Laws and Regulations"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 13: กฎหมายและข้อบังคับที่เกี่ยวข้อง</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> กฎหมายที่เกี่ยวข้องกับการจัดการห้องปฏิบัติการ</p>
                    <ul>
                        <li>ภาพรวมกฎหมาย/ประกาศที่เกี่ยวข้องกับความปลอดภัยในสถานศึกษาและห้องปฏิบัติการ</li>
                        <li>บทบาทและความรับผิดชอบของผู้ดูแลห้องปฏิบัติการ</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> ผู้ดูแลห้องปฏิบัติการมีบทบาทสำคัญอย่างไรในการปฏิบัติตามกฎหมาย?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>มีหน้าที่รับผิดชอบในการตรวจสอบให้แน่ใจว่าห้องปฏิบัติการปฏิบัติตามกฎหมายและข้อบังคับด้านความปลอดภัยทั้งหมด</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 14: Project Presentation and Review -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/project_presentation.svg" alt="Project Presentation"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 14: นำเสนอโครงการและทบทวน</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>หัวข้อ:</strong> การนำเสนอแผนการจัดการห้องปฏิบัติการ</p>
                    <ul>
                        <li>นักศึกษานำเสนอ "แผนการจัดการห้องปฏิบัติการวิทยาศาสตร์สำหรับโรงเรียน" (โครงการกลุ่ม/เดี่ยว)</li>
                        <li>ทบทวนเนื้อหาสำคัญทั้งหมดเพื่อเตรียมสอบปลายภาค</li>
                    </ul>
                    <div class="content-section">
                        <h4><i class="fas fa-project-diagram"></i> แผนผังสรุป</h4>
                        <div class="placeholder-diagram"><p>พื้นที่สำหรับแผนผังสรุปเนื้อหา</p></div>
                    </div>
                    <div class="content-section">
                        <h4><i class="fas fa-pencil-ruler"></i> แบบฝึกหัด</h4>
                        <div class="exercise-problem"><p><strong>คำถาม 1:</strong> การจัดทำแผนการจัดการห้องปฏิบัติการมีประโยชน์อย่างไร?</p>
                            <details><summary>คลิกเพื่อดูเฉลย</summary><div class="solution"><p>ช่วยให้การบริหารจัดการห้องปฏิบัติการเป็นระบบ มีประสิทธิภาพ และเป็นไปตามมาตรฐานความปลอดภัย</p></div></details>
                        </div>
                    </div>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

            <!-- Week 15: Final Exam -->
            <div class="topic-card">
                <div class="image-container"><img src="/jc-web2025/courses/lab_management/assets/final_exam.svg" alt="Final Exam"></div>
                <div class="topic-header">
                    <h3>สัปดาห์ที่ 15: สอบปลายภาค</h3>
                </div>
                <div class="topic-card-content">
                    <p><strong>ขอบเขต:</strong> เนื้อหาในสัปดาห์ที่ 9-14 (เน้นการประยุกต์ใช้)</p>
                    <p>เตรียมตัวให้พร้อมสำหรับการสอบปลายภาค ซึ่งจะครอบคลุมการประยุกต์ใช้หลักการจัดการห้องปฏิบัติการในสถานการณ์จริง</p>
                </div>
                <button class="toggle-button"><i class="fas fa-book-open"></i> ดูรายละเอียด</button>
            </div>

        </div>
    </div>

<script>
document.addEventListener('DOMContentLoaded', function () {
    const toggleButtons = document.querySelectorAll('.toggle-button');
    toggleButtons.forEach(button => {
        button.addEventListener('click', function () {
            const content = this.previousElementSibling;
            if (content.classList.contains('topic-card-content')) {
                content.classList.toggle('show');
                const icon = this.querySelector('.fas');
                if (content.classList.contains('show')) {
                    this.innerHTML = '<i class="fas fa-book"></i> ซ่อนรายละเอียด';
                } else {
                    this.innerHTML = '<i class="fas fa-book-open"></i> ดูรายละเอียด';
                }
            }
        });
    });
});
</script>

<?php include '../../includes/footer.php'; ?>
</body>
</html>
