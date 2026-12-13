<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>4123932 Lab Management</title>
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Google Fonts -->
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Font Awesome for icons -->
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    
    <style>
        body {
            font-family: 'Sarabun', sans-serif;
        }
    </style>
</head>
<body class="bg-gray-50 text-gray-800">

    <div class="container mx-auto p-4 sm:p-6 lg:p-8">
        
        <!-- Main Header -->
        <header class="text-left mb-12">
            <h1 class="text-4xl font-bold text-gray-900" style="color: #002d56;">Lab Management</h1>
            <p class="mt-2 text-lg text-gray-600">สำรวจหลักการและแนวปฏิบัติที่ดีที่สุดในการจัดการห้องปฏิบัติการวิทยาศาสตร์ให้ปลอดภัยและมีประสิทธิภาพตามมาตรฐานสากล</p>
        </header>

        <!-- Overview Section -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <!-- First Half Card -->
            <div class="text-center p-8 bg-white rounded-lg border border-gray-200">
                <img src="https://placehold.co/150x150/005a9e/FFFFFF?text=พื้นฐาน" alt="Fundamentals Icon" class="mx-auto rounded-full mb-4">
                <h2 class="text-2xl font-bold mb-2">เนื้อหาภาคต้น (สัปดาห์ที่ 1-8)</h2>
                <p class="text-gray-600 mb-6">เน้นหลักการพื้นฐาน วัฒนธรรมความปลอดภัย การจัดการสารเคมีและของเสีย และการเตรียมความพร้อมก่อนสอบกลางภาค</p>
                <a href="#weekly-details" class="inline-block text-blue-700 font-semibold border border-blue-700 rounded-full py-2 px-6 hover:bg-blue-700 hover:text-white transition-colors duration-300">
                    ดูรายละเอียดภาคต้น →
                </a>
            </div>
            <!-- Second Half Card -->
            <div class="text-center p-8 bg-white rounded-lg border border-gray-200">
                <img src="https://placehold.co/150x150/009fdb/FFFFFF?text=ประยุกต์" alt="Application Icon" class="mx-auto rounded-full mb-4">
                <h2 class="text-2xl font-bold mb-2">เนื้อหาภาคปลาย (สัปดาห์ที่ 9-15)</h2>
                 <p class="text-gray-600 mb-6">เน้นการประยุกต์ใช้ในห้องปฏิบัติการเฉพาะทาง การออกแบบกิจกรรมสำหรับนักเรียน และการนำเสนอโครงการ</p>
                <a href="#weekly-details" class="inline-block text-blue-700 font-semibold border border-blue-700 rounded-full py-2 px-6 hover:bg-blue-700 hover:text-white transition-colors duration-300">
                    ดูรายละเอียดภาคปลาย →
                </a>
            </div>
        </div>

        <!-- Weekly Details Section -->
        <div id="weekly-details" class="course-container">
            <h2 class="text-center text-3xl font-bold mb-8" style="color: #002d56;">รายละเอียดเนื้อหารายสัปดาห์</h2>
            
            <div class="topic-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                <!-- Week 1: Introduction and Safety Culture -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 1: แนะนำรายวิชาและวัฒนธรรมความปลอดภัย</h3>
                        <p class="text-sm text-gray-600">ปฐมนิเทศ, ภาพรวมการจัดการ, และความสำคัญของ "วัฒนธรรมความปลอดภัย"</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">แนะนำเป้าหมายและเกณฑ์การประเมินผล</li>
                            <li class="mb-1">ความสำคัญของมาตรฐานสากล</li>
                            <li class="mb-1">กรณีศึกษา: อุบัติเหตุในห้องปฏิบัติการ</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 2: Basic Lab Safety -->
                 <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 2: ความปลอดภัยในห้องปฏิบัติการเบื้องต้น</h3>
                        <p class="text-sm text-gray-600">หลักปฏิบัติสากล, อุปกรณ์ป้องกัน (PPE), และอุปกรณ์ฉุกเฉิน</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">การใช้งาน PPE ที่ถูกต้อง</li>
                            <li class="mb-1">การจัดการพื้นที่ทำงานและทางออกฉุกเฉิน</li>
                            <li class="mb-1">การปฐมพยาบาลเบื้องต้น</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- ... Add all other weeks here with the same new structure ... -->

                <!-- Week 3: Scientific Process Skills -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 3: ทักษะกระบวนการทางวิทยาศาสตร์</h3>
                        <p class="text-sm text-gray-600">การออกแบบการทดลอง, การตั้งสมมติฐาน, และการควบคุมตัวแปร</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">การกำหนดนิยามเชิงปฏิบัติการ</li>
                            <li class="mb-1">การบันทึกข้อมูลและเขียนรายงานผล</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>
                
                <!-- Week 4: MSDS/SDS and GHS -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 4: เอกสารข้อมูลความปลอดภัย (SDS)</h3>
                        <p class="text-sm text-gray-600">การอ่านและตีความ MSDS/SDS และระบบสัญลักษณ์สากล GHS</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">ทำความเข้าใจเอกสาร SDS ทั้ง 16 ส่วน</li>
                            <li class="mb-1">สัญลักษณ์ GHS: Pictograms, Signal Words</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 5: Chemical Storage -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 5: การจัดเก็บสารเคมี</h3>
                        <p class="text-sm text-gray-600">หลักการจัดเก็บสารเคมีอย่างปลอดภัย และหลักการ "เข้ากันไม่ได้"</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">การจำแนกประเภทสารเคมีตามความเป็นอันตราย</li>
                            <li class="mb-1">การออกแบบตู้เก็บสารเคมี</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 6: Chemical Waste Management -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 6: การจัดการของเสียเคมี</h3>
                        <p class="text-sm text-gray-600">การคัดแยกประเภทของเสียและการกำจัดสารเคมีตามหลักสากล</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">การคัดแยกของเสีย (ทั่วไป, อันตราย, มีคม, ชีวภาพ)</li>
                            <li class="mb-1">การเคลื่อนย้ายของเสียอย่างปลอดภัย</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 7: Equipment Management -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 7: การจัดการอุปกรณ์วิทยาศาสตร์</h3>
                        <p class="text-sm text-gray-600">การจัดเก็บ, บำรุงรักษา, และการจัดทำบัญชีอุปกรณ์</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">การแยกประเภทอุปกรณ์ (เครื่องแก้ว, เครื่องมือวัด)</li>
                            <li class="mb-1">ระบบเบิก-จ่ายอุปกรณ์</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 8: Midterm Exam -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-red-600 mb-2">สัปดาห์ที่ 8: สอบกลางภาค</h3>
                        <p class="text-sm text-gray-600">ขอบเขตเนื้อหาครอบคลุมสัปดาห์ที่ 1-7</p>
                    </div>
                     <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <p>เตรียมตัวสอบกลางภาค</p>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 9: Biological Science Lab -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 9: การจัดการห้องปฏิบัติการชีวภาพ</h3>
                        <p class="text-sm text-gray-600">การจัดการเชื้อจุลินทรีย์, เทคนิคปลอดเชื้อ, และการจัดการของเสียชีวภาพ</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">การใช้กล้องจุลทรรศน์อย่างถูกวิธี</li>
                            <li class="mb-1">Aseptic technique</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>
                
                <!-- Week 10: Physical Science Lab -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 10: การจัดการห้องปฏิบัติการกายภาพ</h3>
                        <p class="text-sm text-gray-600">ความปลอดภัยทางไฟฟ้า, การจัดการอุปกรณ์วัด และสารเคมีเฉพาะทาง</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                         <ul>
                            <li class="mb-1">การจัดการวงจรไฟฟ้า</li>
                            <li class="mb-1">การจัดเก็บอุปกรณ์ที่เปราะบาง</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 11 & 12: Designing Student Activities -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1 md:col-span-2 lg:col-span-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 11-12: การจัดกิจกรรมปฏิบัติการ</h3>
                        <p class="text-sm text-gray-600">ออกแบบและเตรียมปฏิบัติการ, การประเมินความเสี่ยง, และ Workshop</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <ul>
                            <li class="mb-1">วิเคราะห์สาระการเรียนรู้เพื่อออกแบบกิจกรรม</li>
                            <li class="mb-1">Workshop: ฝึกปฏิบัติการจัดเตรียมห้อง Lab</li>
                        </ul>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 13: Laws and Regulations -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 13: กฎหมายและข้อบังคับ</h3>
                        <p class="text-sm text-gray-600">ภาพรวมกฎหมายที่เกี่ยวข้องกับความปลอดภัยในสถานศึกษาและห้องปฏิบัติการ</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <p>บทบาทและความรับผิดชอบของผู้ดูแลห้องปฏิบัติการ</p>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>
                
                <!-- Week 14: Project Presentation -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-blue-800 mb-2">สัปดาห์ที่ 14: นำเสนอโครงการ</h3>
                        <p class="text-sm text-gray-600">นำเสนอ "แผนการจัดการห้องปฏิบัติการวิทยาศาสตร์สำหรับโรงเรียน"</p>
                    </div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                       <p>ทบทวนเนื้อหาสำคัญทั้งหมดเพื่อเตรียมสอบปลายภาค</p>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 15: Final Exam -->
                <div class="topic-card bg-white rounded-lg border border-gray-200 shadow-sm flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-red-600 mb-2">สัปดาห์ที่ 15: สอบปลายภาค</h3>
                        <p class="text-sm text-gray-600">ขอบเขตเนื้อหาครอบคลุมสัปดาห์ที่ 9-14 (เน้นการประยุกต์ใช้)</p>
                    </div>
                     <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <p>เตรียมตัวสอบปลายภาค</p>
                    </div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-blue-600 font-semibold rounded-b-lg hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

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
                content.classList.toggle('hidden');
                const icon = this.querySelector('.fas');
                if (content.classList.contains('hidden')) {
                    this.innerHTML = '<i class="fas fa-book-open mr-2"></i> ดูรายละเอียด';
                } else {
                    this.innerHTML = '<i class="fas fa-book mr-2"></i> ซ่อนรายละเอียด';
                }
            }
        });
    });
});
</script>

</body>
</html>
