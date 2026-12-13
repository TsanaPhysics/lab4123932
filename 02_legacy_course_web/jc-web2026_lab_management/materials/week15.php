<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>สัปดาห์ที่ 15: สอบปลายภาค</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { font-family: 'Sarabun', sans-serif; }
        .content-box { background-color: #f0f9ff; border-left: 4px solid #3b82f6; }
        .ai-box { background-color: #f0fdf4; border-left: 4px solid #22c55e; }
    </style>
</head>
<body class="bg-white text-gray-800" id="page-week15">
    <div class="container mx-auto p-4 sm:p-6 lg:p-8">
        <nav class="text-sm mb-4 text-gray-500">
            <a href="../index.php" class="hover:underline">หน้าหลักรายวิชา</a>
            <span class="mx-2">/</span>
            <span>สัปดาห์ที่ 15</span>
        </nav>
        <header>
            <h1 class="text-4xl font-bold mb-4" style="color: #002d56;">สัปดาห์ที่ 15: สอบปลายภาค</h1>
        </header>
        <main class="mt-8">
            <div class="content-box p-6 rounded-lg mb-8">
                <h2 class="text-xl font-bold text-blue-800 mb-3"><i class="fas fa-play-circle mr-2"></i>เริ่มต้นที่นี่</h2>
                <ul class="list-disc list-inside space-y-1 text-gray-700">
                    <li>ทบทวน <a href="#" class="text-blue-600 hover:underline font-semibold">สรุปเนื้อหาภาคปลาย (สัปดาห์ที่ 9-14)</a></li>
                    <li>ตรวจสอบ <a href="#" class="text-blue-600 hover:underline font-semibold">กำหนดการและห้องสอบปลายภาค</a></li>
                </ul>
            </div>
            <div class="ai-box p-6 rounded-lg mb-8">
                <h2 class="text-xl font-bold text-green-800 mb-3"><i class="fas fa-magic-sparkles mr-2"></i>เครื่องมือช่วยสอน AI</h2>
                <p class="text-gray-700 mb-4">ใช้ AI ช่วยสร้างโจทย์ปัญหาเพื่อทบทวนการประยุกต์ใช้ความรู้ทั้งหมด</p>
                <div class="flex flex-col sm:flex-row gap-4">
                    <button id="generate-questions-btn" class="flex-1 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition duration-300">
                        <i class="fas fa-file-alt mr-2"></i> สร้างโจทย์สถานการณ์จำลอง
                    </button>
                    <button id="generate-activity-btn" class="flex-1 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300">
                        <i class="fas fa-list-ol mr-2"></i> สร้างแผนการทบทวน 3 วันสุดท้าย
                    </button>
                </div>
            </div>
            <h2 class="text-2xl font-bold mb-4 border-b pb-2">ขอบเขตและกิจกรรม</h2>
            <div id="theory-section" class="mb-8">
                <h3 class="text-xl font-semibold mb-3"><i class="fas fa-book mr-2"></i>ขอบเขตการสอบ (ทฤษฎีและปฏิบัติ)</h3>
                <div class="space-y-4 text-gray-700">
                    <div>
                        <h4 class="font-bold">เน้นการประยุกต์ใช้ความรู้จากเนื้อหาในสัปดาห์ที่ 9-14</h4>
                        <ul class="list-disc list-inside ml-4 mt-2">
                            <li>การจัดการห้องปฏิบัติการชีวภาพและกายภาพ</li>
                            <li>การออกแบบกิจกรรมปฏิบัติการสำหรับนักเรียน</li>
                            <li>การประเมินความเสี่ยง (Risk Assessment)</li>
                            <li>เทคนิคการสาธิตและการควบคุมชั้นเรียน</li>
                            <li>กฎหมายและข้อบังคับที่เกี่ยวข้อง</li>
                            <li>การประยุกต์ใช้ความรู้ทั้งหมดในการวางแผนจัดการห้องปฏิบัติการ</li>
                        </ul>
                    </div>
                </div>
            </div>
            <div id="practical-section">
                <h3 class="text-xl font-semibold mb-3"><i class="fas fa-flask-vial mr-2"></i>กิจกรรมในชั้นเรียน</h3>
                 <div class="space-y-4 text-gray-700">
                    <div>
                        <h4 class="font-bold">การสอบปลายภาค</h4>
                        <p class="ml-4">ดำเนินการสอบปลายภาคตามวันและเวลาที่กำหนด</p>
                    </div>
                </div>
            </div>
        </main>
    </div>
    <div id="gemini-modal" class="fixed inset-0 bg-gray-900 bg-opacity-50 flex items-center justify-center p-4 z-50 hidden modal-backdrop" onclick="closeModal()">
        <div class="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col modal-content" onclick="event.stopPropagation()">
            <header class="flex items-center justify-between p-4 border-b">
                <h3 id="modal-title" class="text-xl font-bold">ผลลัพธ์จาก AI</h3>
                <button onclick="closeModal()" class="text-gray-400 hover:text-gray-600">&times;</button>
            </header>
            <main id="modal-body" class="p-6 overflow-y-auto">
                <div id="loading-spinner" class="text-center">
                    <i class="fas fa-spinner fa-spin text-4xl text-blue-600"></i>
                    <p class="mt-2 text-gray-600">กำลังสร้างเนื้อหา...</p>
                </div>
                <div id="generated-content" class="prose max-w-none"></div>
            </main>
            <footer class="p-4 bg-gray-50 border-t rounded-b-lg">
                 <button onclick="closeModal()" class="bg-gray-200 text-gray-800 font-semibold py-2 px-4 rounded-lg hover:bg-gray-300 transition duration-300">ปิด</button>
            </footer>
        </div>
    </div>
    <script src="js/shared-script.js"></script>
</body>
</html>
<?php include('../../../includes/footer.php'); ?>