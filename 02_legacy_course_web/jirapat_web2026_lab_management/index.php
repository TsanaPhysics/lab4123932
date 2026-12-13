<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>รายละเอียดรายวิชา: 4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล</title>
    <style>
        /* --- CSS for Styling and Responsiveness (Orange Theme) --- */
        @import url('https://fonts.googleapis.com/css2?family=Sarabun:wght@400;700&display=swap');

        :root {
            --primary-color: #e65100;      /* Deep Orange */
            --secondary-color: #ff9800;    /* Orange */
            --background-color: #fff3e0;   /* Very Light Orange Background */
            --card-bg-color: #ffffff;
            --text-color: #333;
            --header-text-color: #ffffff;
            --border-radius: 8px;
            --box-shadow: 0 4px 8px rgba(0,0,0,0.1);
        }

        body {
            font-family: 'Sarabun', sans-serif;
            margin: 0;
            padding: 0;
            background-color: var(--background-color);
            color: var(--text-color);
            line-height: 1.7;
        }

        .container {
            max-width: 1000px;
            margin: 20px auto;
            padding: 0 20px;
        }

        header {
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            color: var(--header-text-color);
            padding: 30px 20px;
            text-align: center;
            border-radius: var(--border-radius);
            margin-bottom: 30px;
        }

        header h1 {
            margin: 0;
            font-size: 2.5em;
        }

        header p {
            margin: 5px 0 0;
            font-size: 1.2em;
            opacity: 0.9;
        }

        .card {
            background-color: var(--card-bg-color);
            border-radius: var(--border-radius);
            box-shadow: var(--box-shadow);
            padding: 25px;
            margin-bottom: 25px;
        }

        .card h2 {
            color: var(--primary-color);
            border-bottom: 2px solid var(--secondary-color);
            padding-bottom: 10px;
            margin-top: 0;
        }

        .info-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
            gap: 20px;
        }

        .info-item {
            background-color: #ffe0b2; 
            padding: 15px;
            border-radius: var(--border-radius);
            border-left: 5px solid var(--primary-color);
        }
        
        .info-item strong {
            display: block;
            color: var(--primary-color);
            margin-bottom: 5px;
        }

        .tabs {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            margin-bottom: 20px;
        }

        .tab-button {
            padding: 12px 25px;
            cursor: pointer;
            border: 2px solid var(--primary-color);
            background-color: var(--card-bg-color);
            color: var(--primary-color);
            border-radius: 50px;
            font-weight: bold;
            transition: all 0.3s ease;
            font-size: 1em;
        }

        .tab-button.active, .tab-button:hover {
            background-color: var(--primary-color);
            color: var(--header-text-color);
        }

        .tab-content {
            display: none;
        }

        .tab-content.active {
            display: block;
            animation: fadeIn 0.5s;
        }

        @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }

        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #ddd;
        }

        th {
            background-color: #ffe0b2;
            font-weight: bold;
        }

        .clickable-row {
            cursor: pointer;
            transition: background-color 0.2s ease;
        }

        .clickable-row:hover {
            background-color: #fff3e0;
        }
        
        .assessment-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-top: 20px;
        }
        
        .assessment-item {
            text-align: center;
            padding: 20px;
            border-radius: var(--border-radius);
            background-color: #f9f9f9;
            border: 1px solid #eee;
        }
        
        .assessment-item .percentage {
            font-size: 2.2em;
            font-weight: bold;
            color: var(--secondary-color);
        }
        
        .assessment-item .description {
            font-size: 0.9em;
            color: #666;
            margin-top: 5px;
        }

        footer {
            text-align: center;
            padding: 20px;
            margin-top: 30px;
            color: #777;
        }

        /* Responsive Design */
        @media (max-width: 768px) {
            header h1 { font-size: 2em; }
            .tabs { flex-direction: column; }
            .tab-button { width: 100%; text-align: center; }
        }
    </style>
</head>
<body>

    <div class="container">
        <header>
            <h1>4123932 การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล</h1>
            <p>คณะวิทยาศาสตร์และเทคโนโลยี มหาวิทยาลัยราชภัฏรำไพพรรณี</p>
        </header>

        <main>
            <div class="card">
                <h2>ข้อมูลทั่วไปของรายวิชา</h2>
                <div class="info-grid">
                    <div class="info-item">
                        <strong>รหัสวิชา:</strong> 4123932
                    </div>
                    <div class="info-item">
                        <strong>หน่วยกิต:</strong> 3 (2-2-5)
                    </div>
                    <div class="info-item">
                        <strong>ประเภท:</strong> หมวดวิชาเฉพาะ (วิชาแกน)
                    </div>
                    <div class="info-item">
                        <strong>อาจารย์ผู้สอน:</strong> ผศ.ดร.ชีวะ ทัศนา, อ.ดร.วิญญู ภักดี, ผศ.ดร.ศุทธินี เมฆประยูร
                    </div>
                    <div class="info-item">
                        <strong>ชั้นปีที่เรียน:</strong> ปีที่ 3 ภาคเรียนที่ 2/2568
                    </div>
                    <div class="info-item">
                        <strong>วิชาบังคับก่อน:</strong> ไม่มี
                    </div>
                </div>
            </div>

            <div class="card">
                <h2>คำอธิบายรายวิชา</h2>
                <p>รู้หลักการเรียกชื่ออุปกรณ์/สารเคมีและวิธีการใช้อย่างถูกต้องปลอดภัย (MSDS) สัญลักษณ์และระดับอันตรายของสารเคมี นำความรู้ด้านการจัดการสารเคมี การแยกประเภทหมวดหมู่ การเก็บ และการกำจัดสารเคมี การแยกประเภทหมวดหมู่และการจัดเก็บอุปกรณ์ทางวิทยาศาสตร์ เพื่อจัดการห้องปฏิบัติการวิทยาศาสตร์ในโรงเรียนตามหลักปฏิบัติสากล จัดเตรียมห้องปฏิบัติการและใช้อุปกรณ์ทางวิทยาศาสตร์เพื่อจัดกิจกรรมปฏิบัติการวิทยาศาสตร์สำหรับนักเรียนผ่านกระบวนการทางวิทยาศาสตร์ ตามสาระการเรียนรู้วิทยาศาสตร์ระดับประถมศึกษาและมัธยมศึกษาตอนต้นของหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน</p>
            </div>

            <div class="card">
                <h2>แผนการสอนและการประเมินผล</h2>
                <div class="tabs">
                    <button class="tab-button active" onclick="openTab(event, 'schedule')">แผนการสอน บรรยาย-ปฏิบัติการ</button>
                    <button class="tab-button" onclick="openTab(event, 'assessment')">การวัดผลและประเมินผล</button>
                </div>

                <div id="schedule" class="tab-content active">
                    <h3>ตารางการสอน บรรยาย-ปฏิบัติการ</h3>
                    <table>
                        <thead>
                            <tr><th>สัปดาห์ที่</th><th>สาระการเรียนรู้/เนื้อหา และ กิจกรรมการเรียนรู้</th><th>ผู้สอน</th></tr>
                        </thead>
                        <tbody>
                            <tr><td>1-5</td><td><strong>การจัดการห้องปฏิบัติการทางวิทยาศาสตร์ชีวภาพ</strong><br>ปฐมนิเทศ, ความปลอดภัยในการใช้ห้องปฏิบัติการ, การแยกประเภทและการจัดเก็บอุปกรณ์, ฝึกจัดเตรียมกิจกรรมการทดลองระดับประถมศึกษาและมัธยมต้น</td><td>อ.ดร.วิญญู ภักดี</td></tr>
                            <tr><td>6-8</td><td><strong>การจัดการห้องปฏิบัติการเคมีตามมาตรฐานสากล</strong><br>MSDS ข้อมูลความปลอดภัยเคมีภัณฑ์, สัญลักษณ์ทางเคมี, อันตรายเบื้องต้นและการปฐมพยาบาล<br><em>สอบกลางภาค</em></td><td>ผศ.ดร.ศุทธินี เมฆประยูร</td></tr>
                            <tr><td>9-10</td><td><strong>การจัดการสารเคมี (ต่อ)</strong><br>การจัดการของเสีย การเคลื่อนย้าย และการขนส่งสารเคมี</td><td>ผศ.ดร.ศุทธินี เมฆประยูร</td></tr>
                            <tr><td>11-15</td><td><strong>การจัดการห้องปฏิบัติการฟิสิกส์และกฎหมาย</strong><br>การจัดการห้องปฏิบัติการทางไฟฟ้าและฟิสิกส์ยุคใหม่, การจัดเก็บอุปกรณ์, กฎหมายที่เกี่ยวข้องกับการจัดการห้องปฏิบัติการ<br><em>สอบปลายภาค</em></td><td>ผศ.ดร.ชีวะ ทัศนา</td></tr>
                        </tbody>
                    </table>
                </div>

                <div id="assessment" class="tab-content">
                    <h3>สัดส่วนการประเมินผล</h3>
                    <div class="assessment-grid">
                        <div class="assessment-item">
                            <div class="percentage">30%</div>
                            <div class="description">การปฏิบัติงานและภาระงานในแฟ้มสะสมผลงาน</div>
                        </div>
                        <div class="assessment-item">
                            <div class="percentage">20%</div>
                            <div class="description">สอบกลางภาค</div>
                        </div>
                        <div class="assessment-item">
                            <div class="percentage">20%</div>
                            <div class="description">สอบปลายภาค</div>
                        </div>
                        <div class="assessment-item">
                            <div class="percentage">20%</div>
                            <div class="description">ประเมินตามสภาพจริงและชิ้นงาน</div>
                        </div>
                        <div class="assessment-item">
                            <div class="percentage">10%</div>
                            <div class="description">การประเมินตนเองและกิจกรรมเสริม</div>
                        </div>
                    </div>
                </div>
            </div>
        </main>

        <footer>
            <p>CopyRight 2026 | JIRAPAT CHANTHAMALEE</p>
        </footer>
    </div>

    <script>
        // --- JavaScript for Interactivity ---
        function openTab(evt, tabName) {
            var i, tabcontent, tablinks;
            tabcontent = document.getElementsByClassName("tab-content");
            for (i = 0; i < tabcontent.length; i++) {
                tabcontent[i].style.display = "none";
            }

            tablinks = document.getElementsByClassName("tab-button");
            for (i = 0; i < tablinks.length; i++) {
                tablinks[i].className = tablinks[i].className.replace(" active", "");
            }

            document.getElementById(tabName).style.display = "block";
            evt.currentTarget.className += " active";
        }
        // Set the first tab to be active on page load
        document.addEventListener('DOMContentLoaded', (event) => {
            document.querySelector('.tab-button').click();
        });
    </script>

</body>
</html>
