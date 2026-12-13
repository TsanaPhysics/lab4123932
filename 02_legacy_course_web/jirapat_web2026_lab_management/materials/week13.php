<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>สัปดาห์ที่ 13: หัวข้อที่ 13</title>
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Kanit:wght@400;600;700&display=swap');

        :root {
            --primary-color: #F97316;      /* Vibrant Orange */
            --secondary-color: #FB923C;    /* Lighter Orange */
            --background-color: #FFF7ED;   /* Light, warm off-white */
            --text-color: #1E293B;         /* Dark Slate Gray */
            --card-bg-color: #FFFFFF;
            --border-radius: 12px;
            --box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 10px 15px rgba(0, 0, 0, 0.1);
        }

        body {
            font-family: 'Kanit', sans-serif;
            margin: 0;
            padding: 0;
            background-color: var(--background-color);
            color: var(--text-color);
            line-height: 1.8;
        }

        .container {
            max-width: 900px;
            margin: 0 auto;
            padding: 20px;
        }

        .main-header {
            background: linear-gradient(135deg, var(--primary-color), var(--secondary-color));
            color: white;
            padding: 40px 20px;
            text-align: center;
            border-radius: var(--border-radius);
            margin-bottom: 30px;
        }

        .main-header h1 {
            margin: 0;
            font-size: 2.8em;
            font-weight: 700;
        }

        .card {
            background-color: var(--card-bg-color);
            border-radius: var(--border-radius);
            box-shadow: var(--box-shadow);
            padding: 30px;
            margin-bottom: 25px;
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }

        .card:hover {
            transform: translateY(-5px);
            box-shadow: 0 6px 12px rgba(0, 0, 0, 0.08), 0 15px 25px rgba(0, 0, 0, 0.12);
        }

        .card h2 {
            color: var(--primary-color);
            border-bottom: 3px solid var(--secondary-color);
            padding-bottom: 10px;
            margin-top: 0;
            font-size: 1.8em;
        }

        .illustration-svg-container {
            width: 100%;
            height: auto;
            margin: 20px 0;
            text-align: center;
        }
        
        .summary-table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
            overflow-x: auto;
            display: block;
        }
        .summary-table th, .summary-table td {
            border: 1px solid #ddd;
            padding: 12px 15px;
            text-align: left;
        }
        .summary-table th {
            background-color: #FEF3C7; 
            color: var(--primary-color);
            font-weight: 600;
        }
        .summary-table tbody tr:nth-child(even) { background-color: #FFFBEB; }
        .summary-table tbody tr:hover { background-color: #FDE68A; }

        .collapsible-header {
            cursor: pointer;
            display: flex;
            justify-content: space-between;
            align-items: center;
        }
        .collapsible-header .arrow { transition: transform 0.3s ease; }
        .collapsible-content {
            max-height: 0;
            overflow: hidden;
            transition: max-height 0.5s ease-out;
        }
        #to-top-btn {
            display: none; position: fixed; bottom: 20px; right: 30px; z-index: 99;
            border: none; outline: none; background-color: var(--primary-color);
            color: white; cursor: pointer; padding: 15px; border-radius: 50%;
            font-size: 18px; box-shadow: var(--box-shadow);
        }
        #to-top-btn:hover { background-color: var(--secondary-color); }
        @media (max-width: 768px) { .main-header h1 { font-size: 2.2em; } .card { padding: 20px; } }
    </style>
</head>
<body>

    <div class="container">
        <header class="main-header">
            <h1>สัปดาห์ที่ 13: หัวข้อที่ 13</h1>
        </header>

        <div class="card">
            <h2>รายละเอียดเนื้อหา</h2>
            <p><strong>หัวข้อที่ 13</strong> เป็นหนึ่งในหัวข้อและกระบวนการที่มีความสำคัญอย่างยิ่งในเนื้อหารายวิชานี้ โดยครอบคลุมประเด็นหลักที่เกี่ยวกับ <em>เนื้อหาสำหรับสัปดาห์ที่ 13</em> ซึ่งถือเป็นรากฐานสำคัญในการทำความเข้าใจทั้งในแง่ของโครงสร้าง การทำงาน และกลไกที่เกี่ยวข้อง</p>
<p>ในการศึกษาหัวข้อนี้ ผู้เรียนจะได้เรียนรู้ถึงหลักการพื้นฐาน ทฤษฎีที่เกี่ยวข้อง และการประยุกต์ใช้งานจริงในห้องปฏิบัติการหรือภาคอุตสาหกรรม การทำความเข้าใจอย่างถ่องแท้ในเรื่อง <strong>หัวข้อที่ 13</strong> จะช่วยเสริมสร้างทักษะในการวิเคราะห์ การแก้ปัญหา และการนำความรู้ไปต่อยอดในงานวิจัยและการค้นคว้าทางวิทยาศาสตร์แขนงต่างๆ ได้อย่างมีประสิทธิภาพ</p>
<p>นอกจากนี้ ยังมีการเชื่อมโยงความรู้เกี่ยวกับ เนื้อหาสำหรับสัปดาห์ที่ 13 เข้ากับสถานการณ์จริง เพื่อให้เห็นภาพลึกซึ้งถึงกลไกการทำงาน กระบวนการทางชีวเคมี และการพัฒนาเทคโนโลยีที่เกี่ยวข้อง</p>
        </div>

        <div class="card">
            <h2>ภาพประกอบ</h2>
            <div class="illustration-svg-container">
                <img src="../../images/course_illustrations/micro_intro.png" alt="หัวข้อที่ 13" style="max-width:100%; border-radius:12px; box-shadow: 0 4px 20px rgba(0,0,0,0.15);" />
            </div>
            <p style="text-align:center;"><em>รูปที่ 1: ภาพจำลอง หัวข้อที่ 13</em></p>
        </div>

        <div class="card">
            <div class="collapsible-header" id="scope-header">
                <h2>เอกสารอ้างอิงและเนื้อหาเพิ่มเติม</h2>
                <span class="arrow">&#9660;</span>
            </div>
            <div class="collapsible-content" id="scope-content">
                <p>หัวข้อที่จะเรียนรู้เพิ่มเติม:</p>
                <ul>
    <li>ภาพรวม แนวคิด และความสำคัญของ หัวข้อที่ 13</li>
    <li>หลักการ กลไก และกระบวนการของ <em>เนื้อหาสำหรับสัปดาห์ที่ 13</em></li>
    <li>การนำความรู้ทางทฤษฎีไปปรับใช้ในกรณีศึกษาต่างๆ ทั่วโลก</li>
    <li>เครื่องมือและเทคโนโลยีที่เข้ามามีบทบาทในการศึกษาเรื่องนี้</li>
</ul>
            </div>
        </div>
        
         <div class="card">
            <h2>ตารางสรุป</h2>
            <div style="overflow-x:auto;">
                <table class="summary-table">
                    <thead>
                        <tr>
                            <th>หัวข้อย่อย</th>
                            <th>คำอธิบาย</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
    <td><strong>นิยามและหลักการ</strong></td>
    <td>เนื้อหาหลักและการทำความเข้าใจพื้นฐานที่เกี่ยวกับรหัสและทฤษฎีของ หัวข้อที่ 13</td>
</tr>
<tr>
    <td><strong>กระบวนการ/เทคนิค</strong></td>
    <td>รายละเอียดขั้นตอนที่ครอบคลุมถึงข้ออธิบายของ เนื้อหาสำหรับสัปดาห์ที่ 13 อย่างเป็นระบบ</td>
</tr>
<tr>
    <td><strong>อุปกรณ์และเครื่องมือ</strong></td>
    <td>สิ่งจำเป็นสำหรับการทดลองหรือการค้นคว้าเพิ่มเติมที่มีความเกี่ยวเนื่องกับเนื้อหานี้</td>
</tr>
<tr>
    <td><strong>การประยุกต์ใช้</strong></td>
    <td>ผลผลิตจากการศึกษาเรื่อง หัวข้อที่ 13 ต่อวงการวิจัย การแพทย์ อุตสาหกรรม หรือสิ่งแวดล้อม</td>
</tr>
<tr>
    <td><strong>ตัวอย่างกรณีศึกษา</strong></td>
    <td>เหตุการณ์หรือปรากฏการณ์จริงอธิบายด้วยหลักการของ เนื้อหาสำหรับสัปดาห์ที่ 13</td>
</tr>
                    </tbody>
                </table>
            </div>
        </div>

    </div>

    <button onclick="scrollToTop()" id="to-top-btn" title="Go to top">&#9650;</button>

    <script>
        const toTopBtn = document.getElementById("to-top-btn");
        window.onscroll = function() {
            if (document.body.scrollTop > 100 || document.documentElement.scrollTop > 100) {
                toTopBtn.style.display = "block";
            } else {
                toTopBtn.style.display = "none";
            }
        };
        function scrollToTop() {
            document.body.scrollTop = 0; 
            document.documentElement.scrollTop = 0; 
        }

        const scopeHeader = document.getElementById("scope-header");
        scopeHeader.addEventListener("click", function() {
            this.classList.toggle("active");
            const content = this.nextElementSibling;
            const arrow = this.querySelector(".arrow");
            if (content.style.maxHeight) {
                content.style.maxHeight = null;
                arrow.style.transform = "rotate(0deg)";
            } else {
                content.style.maxHeight = content.scrollHeight + "px";
                arrow.style.transform = "rotate(180deg)";
            }
        });
    </script>
</body>
</html>