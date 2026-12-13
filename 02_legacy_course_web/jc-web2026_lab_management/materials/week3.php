<?php include '../../../includes/header.php'; ?>
<?php include '../../../includes/navbar.php'; ?>
<!DOCTYPE html>
<html lang="th">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>สัปดาห์ที่ 3: ทักษะกระบวนการทางวิทยาศาสตร์</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Sarabun:wght@400;500;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
    <style>
        body { font-family: 'Sarabun', sans-serif; }
        .content-box { background-color: #f0f9ff; border-left: 4px solid #3b82f6; }
        .ai-box { background-color: #f0fdf4; border-left: 4px solid #22c55e; }
        .modal-backdrop { transition: opacity 0.3s ease; }
        .modal-content { transition: transform 0.3s ease; }
    </style>
</head>
<body class="bg-white text-gray-800" id="page-week3">
    <div class="container mx-auto p-4 sm:p-6 lg:p-8">
        <!-- Breadcrumbs -->
        <nav class="text-sm mb-4 text-gray-500">
            <a href="../index.php" class="hover:underline">หน้าหลักรายวิชา</a>
            <span class="mx-2">/</span>
            <span>สัปดาห์ที่ 3</span>
        </nav>

        <!-- Header -->
        <header>
            <h1 class="text-4xl font-bold mb-4" style="color: #002d56;">สัปดาห์ที่ 3: ทักษะกระบวนการทางวิทยาศาสตร์ในงานปฏิบัติการ</h1>
        </header>

        <!-- Main Content -->
        <main class="mt-8">
            <div class="content-box p-6 rounded-lg mb-8">
                <h2 class="text-xl font-bold text-blue-800 mb-3"><i class="fas fa-play-circle mr-2"></i>เริ่มต้นที่นี่</h2>
                <ul class="list-disc list-inside space-y-1 text-gray-700">
                    <li>ทบทวน <a href="#" class="text-blue-600 hover:underline font-semibold">13 ทักษะกระบวนการทางวิทยาศาสตร์</a></li>
                    <li>ศึกษาตัวอย่าง <a href="#" class="text-blue-600 hover:underline font-semibold">การออกแบบการทดลองที่ดี</a></li>
                    <li>ดาวน์โหลดเทมเพลต <a href="#" class="text-blue-600 hover:underline font-semibold">รายงานผลการทดลอง (IMRAD)</a></li>
                </ul>
            </div>

            <!-- AI Assistant Section -->
            <div class="ai-box p-6 rounded-lg mb-8">
                <h2 class="text-xl font-bold text-green-800 mb-3"><i class="fas fa-magic-sparkles mr-2"></i>เครื่องมือช่วยสอน AI</h2>
                <p class="text-gray-700 mb-4">ใช้ AI ช่วยสร้างไอเดียสำหรับกิจกรรมการสอนในสัปดาห์นี้</p>
                <div class="flex flex-col sm:flex-row gap-4">
                    <button id="generate-questions-btn" class="flex-1 bg-green-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-green-700 transition duration-300">
                        <i class="fas fa-comments-question mr-2"></i> สร้างโจทย์ออกแบบการทดลอง
                    </button>
                    <button id="generate-activity-btn" class="flex-1 bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg hover:bg-blue-700 transition duration-300">
                        <i class="fas fa-lightbulb-on mr-2"></i> เสนอไอเดีย Mini-Project
                    </button>
                </div>
            </div>

            <h2 class="text-2xl font-bold mb-4 border-b pb-2">หัวข้อการเรียนรู้</h2>
            
            <!-- Theory Section -->
            <div id="theory-section" class="mb-8">
                <h3 class="text-xl font-semibold mb-3"><i class="fas fa-book mr-2"></i>ทฤษฎี (2 ชั่วโมง)</h3>
                <div class="space-y-4 text-gray-700">
                    <div>
                        <h4 class="font-bold">1. ทบทวนทักษะกระบวนการทางวิทยาศาสตร์</h4>
                        <p class="ml-4">เจาะลึกทักษะที่สำคัญในการออกแบบการทดลอง: การตั้งสมมติฐานที่ทดสอบได้, การกำหนดและควบคุมตัวแปร (ต้น, ตาม, ควบคุม), และการกำหนดนิยามเชิงปฏิบัติการ</p>
                    </div>
                    <div>
                        <h4 class="font-bold">2. การออกแบบการทดลองเพื่อความปลอดภัยและประสิทธิภาพ</h4>
                        <p class="ml-4">หลักการออกแบบการทดลองโดยคำนึงถึงความปลอดภัยเป็นอันดับแรก การเลือกใช้อุปกรณ์และสารเคมีในปริมาณที่เหมาะสม</p>
                    </div>
                     <div>
                        <h4 class="font-bold">3. การบันทึกข้อมูลและการเขียนรายงานผลการทดลอง</h4>
                        <p class="ml-4">เทคนิคการบันทึกข้อมูลอย่างเป็นระบบและครบถ้วน การเขียนรายงานผลการทดลองตามรูปแบบสากล (IMRAD: Introduction, Methods, Results, and Discussion)</p>
                    </div>
                </div>
            </div>

            <!-- Practical Section -->
            <div id="practical-section">
                <h3 class="text-xl font-semibold mb-3"><i class="fas fa-flask-vial mr-2"></i>กิจกรรมปฏิบัติ (2 ชั่วโมง)</h3>
                 <div class="space-y-4 text-gray-700">
                    <div>
                        <h4 class="font-bold">Workshop: Design an Experiment</h4>
                        <p class="ml-4">ให้โจทย์สถานการณ์ (เช่น "ปัจจัยใดมีผลต่ออัตราการเกิดสนิมของตะปูเหล็ก?") ให้นักศึกษาแบ่งกลุ่มออกแบบแผนการทดลองอย่างละเอียด ตั้งแต่การตั้งคำถาม, สมมติฐาน, การกำหนดตัวแปร, ขั้นตอน, ไปจนถึงตารางบันทึกผล</p>
                    </div>
                    <div>
                        <h4 class="font-bold">กิจกรรม Peer Review</h4>
                        <p class="ml-4">แต่ละกลุ่มแลกเปลี่ยนแผนการทดลองกันเพื่อวิจารณ์และให้ข้อเสนอแนะ โดยเน้นที่ความถูกต้องของกระบวนการและความปลอดภัย</p>
                    </div>
                </div>
            </div>
        </main>
    </div>
    <!-- Modal is shared -->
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
