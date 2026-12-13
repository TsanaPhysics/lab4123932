<?php 
$pageTitle = "4123932 International Science Laboratory Management";
include '../../includes/header.php'; 
include '../../includes/navbar.php'; 
?>

<!-- Tailwind CSS -->
<script src="https://cdn.tailwindcss.com"></script>

<style>
    /* Prevent Tailwind from overriding the navbar styles too aggressively, though usually it's fine */
    /* Hide the 3D animated background from header.php for this focused course page */
    .background-overlay, .background-gradient, .particles-container { display: none !important; }
    body { background-color: #fff7ed !important; color: #1f2937 !important; } /* orange-50 background */

    /* --- CSS for Styling and Responsiveness (Orange Theme) --- */
    :root {
        --primary-color: #ea580c;      /* Deep Orange */
        --secondary-color: #ea580c;    /* Orange */
        --background-color: #fff3e0;   /* Very Light Orange Background */
        --card-bg-color: #ffffff;
        --border-radius: 8px;
        --box-shadow: 0 4px 8px rgba(0,0,0,0.1);
    }
</style>

<div class="pt-32 pb-12">
    <div class="container mx-auto p-4 sm:p-6 lg:p-8">
        <!-- Main Header -->
        <div class="text-center mb-12">
            <div class="bg-gradient-to-br from-orange-600 to-yellow-700 text-white rounded-2xl shadow-xl p-10 transform hover:scale-[1.01] transition-transform duration-300">
                <h1 class="text-4xl font-bold text-white drop-shadow-md">
                    การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล
                </h1>
                <p class="mt-2 text-lg text-orange-100 font-medium tracking-wide mt-3 drop-shadow-sm">
                    International Science Laboratory Management
                </p>
            </div>
        </div>

        <!-- General Info Card -->
        <div class="bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 mb-8">
            <h2 class="text-2xl font-bold text-orange-600 mb-4 border-b-2 border-orange-400 pb-2">ข้อมูลทั่วไปของรายวิชา</h2>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="bg-orange-100/50 p-4 rounded-lg border-l-4 border-orange-500">
                    <strong class="text-orange-700 block mb-1">รหัสวิชา:</strong> 4123932
                </div>
                <div class="bg-orange-100/50 p-4 rounded-lg border-l-4 border-orange-500">
                    <strong class="text-orange-700 block mb-1">หน่วยกิต:</strong> 3 (2-2-5)
                </div>
                <div class="bg-orange-100/50 p-4 rounded-lg border-l-4 border-orange-500">
                    <strong class="text-orange-700 block mb-1">ชั้นปีที่เรียน:</strong> ภาคเรียนที่ 2/2568
                </div>
                <div class="bg-orange-100/50 p-4 rounded-lg border-l-4 border-orange-500">
                    <strong class="text-orange-700 block mb-1">อาจารย์ผู้สอน:</strong> ผศ.ดร.ชีวะ ทัศนา, ผศ.ดร.จิรภัทร จันทมาลี, ผศ.ดร.ศุทธินี เมฆประยูร
                </div>
            </div>
        </div>

        <!-- Description Card -->
        <div class="bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 mb-12">
            <h2 class="text-2xl font-bold text-orange-600 mb-4 border-b-2 border-orange-400 pb-2">คำอธิบายรายวิชา</h2>
            <p class="text-gray-700 leading-relaxed">
                รู้หลักการเรียกชื่ออุปกรณ์/สารเคมีและวิธีการใช้อย่างถูกต้องปลอดภัย (MSDS) สัญลักษณ์และระดับอันตรายของสารเคมี นำความรู้ด้านการจัดการสารเคมี การแยกประเภทหมวดหมู่ การเก็บ และการกำจัดสารเคมี การแยกประเภทหมวดหมู่และการจัดเก็บอุปกรณ์ทางวิทยาศาสตร์ เพื่อจัดการห้องปฏิบัติการวิทยาศาสตร์ในโรงเรียนตามหลักปฏิบัติสากล จัดเตรียมห้องปฏิบัติการและใช้อุปกรณ์ทางวิทยาศาสตร์เพื่อจัดกิจกรรมปฏิบัติการวิทยาศาสตร์สำหรับนักเรียนผ่านกระบวนการทางวิทยาศาสตร์ ตามสาระการเรียนรู้วิทยาศาสตร์ระดับประถมศึกษาและมัธยมศึกษาตอนต้นของหลักสูตรแกนกลางการศึกษาขั้นพื้นฐาน
            </p>
        </div>

        <!-- Overview Section -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
            <div class="text-center p-8 bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <img src="https://placehold.co/150x150/ea580c/FFFFFF?text=ชีวภาพ" alt="Biology Icon" class="mx-auto rounded-full mb-4">
                <h2 class="text-2xl font-bold mb-2">เนื้อหาภาคแรก (สัปดาห์ที่ 1-10)</h2>
                <p class="text-gray-600 mb-6">ความปลอดภัย การจัดการเคมีภัณฑ์ MSDS และห้องปฏิบัติการชีวภาพ-เคมี</p>
                <a href="#weekly-details" class="inline-block text-orange-600 font-semibold border border-orange-500 rounded-full py-2 px-6 hover:bg-orange-600 hover:text-white transition-colors duration-300">
                    ดูรายละเอียดเนื้อหา →
                </a>
            </div>
            <div class="text-center p-8 bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <img src="https://placehold.co/150x150/ea580c/FFFFFF?text=ฟิสิกส์" alt="Physics Icon" class="mx-auto rounded-full mb-4">
                <h2 class="text-2xl font-bold mb-2">เนื้อหาภาคหลัง (สัปดาห์ที่ 11-16)</h2>
                 <p class="text-gray-600 mb-6">ห้องปฏิบัติการไฟฟ้า ฟิสิกส์ยุคใหม่ และกฎหมายที่เกี่ยวข้อง</p>
                <a href="#weekly-details" class="inline-block text-orange-600 font-semibold border border-orange-500 rounded-full py-2 px-6 hover:bg-orange-600 hover:text-white transition-colors duration-300">
                    ดูรายละเอียดเนื้อหา →
                </a>
            </div>
        </div>

        <!-- Weekly Details Section -->
        <div id="weekly-details" class="course-container">
            <h2 class="text-center text-3xl font-bold mb-8 text-orange-800">รายละเอียดเนื้อหารายสัปดาห์</h2>
            
            <div class="topic-grid grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

                <!-- Week 1-5 -->
                <div class="topic-card bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    
                    <img src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&q=80" alt="Topic Illustration" class="w-full h-48 object-cover rounded-t-2xl border-b border-gray-100" />
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-orange-800 mb-2">สัปดาห์ที่ 1-5: ห้องปฏิบัติการชีวภาพ</h3>
                        <p class="text-sm text-gray-600">การจัดการห้องปฏิบัติการชีวภาพและการจัดเก็บอุปกรณ์</p>
                     <a href="/jc-web2026/materials/lab_mgt_week1-5.html" target="_blank" class="text-orange-600 hover:underline text-sm block mt-4"><i class="fas fa-book-open mr-2"></i> เอกสารอ่านเพิ่มเติม</a>
</div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <div class="bg-orange-50 p-4 rounded-xl mb-6 shadow-inner border border-orange-100">
                            <h4 class="font-bold text-orange-800 mb-2 border-b border-orange-200 pb-1"><i class="fas fa-bullseye mr-2"></i> 1. คำอธิบายเนื้อหา</h4>
                            <div class="text-gray-700 leading-relaxed"><div class="bg-orange-50 p-4 rounded-xl mb-4 shadow-inner">
                            <h4 class="font-bold text-orange-800"><i class="fas fa-bullseye mr-2"></i> เป้าหมายการเรียนรู้</h4>
                            <ul class="list-disc list-inside mt-2 text-orange-700">
                                <li>ฝึกการจัดเตรียมห้องปฏิบัติการและใช้อุปกรณ์ทางวิทยาศาสตร์</li>
                            </ul>
                        </div>
                        <h4 class="text-md font-bold mt-4 mb-2">อาจารย์ผู้สอน</h4>
                        <p>อ.ดร.วิญญู ภักดี</p>
                        <h4 class="text-md font-bold mt-4 mb-2">เนื้อหาหลัก</h4>
                        <p>ความปลอดภัย การจัดกิจกรรมปฏิบัติการวิทยาศาสตร์ตามหลักสูตรแกนกลาง</p></div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-table mr-2"></i> 2. ตารางสรุปเนื้อหา</h4>
                        <div class="overflow-x-auto mb-6">
                            <table class="min-w-full bg-white border border-orange-200 rounded-lg overflow-hidden">
                                <thead class="bg-orange-100 text-orange-800">
                                    <tr><th class="py-2 px-4 text-left border-b border-orange-200">หัวข้อสำคัญ</th><th class="py-2 px-4 text-left border-b border-orange-200">รายละเอียดสังเขป</th></tr>
                                </thead>
                                <tbody class="text-gray-600">
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">หลักการ/ทฤษฎี</td><td class="py-2 px-4">ทำความเข้าใจแนวคิดพื้นฐานที่ใช้ในบทเรียน</td></tr>
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">การประยุกต์ใช้งาน</td><td class="py-2 px-4">การใช้เครื่องมือและการทดลองในสถานการณ์จริง</td></tr>
                                </tbody>
                            </table>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-lightbulb mr-2"></i> 3. ตัวอย่าง (Examples)</h4>
                        <div class="bg-gray-50 p-4 rounded-lg border-l-4 border-orange-400 mb-6 shadow-sm">
                            <p class="text-gray-700 italic">"การนำทฤษฎีไปปรับใช้ในการจัดการเรียนการสอนในห้องเรียนวิทยาศาสตร์ หรือการประยุกต์ใช้อุปกรณ์ในชีวิตประจำวันเพื่อแก้ปัญหา"</p>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-project-diagram mr-2"></i> 4. แผนภาพสรุป (Summary Diagram)</h4>
                        <div class="mb-6 p-2 bg-white rounded-lg border border-gray-100 shadow-sm text-center">
                            <div class="py-8 bg-orange-50 text-orange-600 rounded flex flex-col items-center justify-center border-2 border-dashed border-orange-200">
                                <i class="fas fa-image text-3xl mb-2 opacity-50"></i>
                                <span class="text-sm font-semibold opacity-75">แผนภาพสรุปเนื้อหาสำหรับหัวข้อนี้</span>
                            </div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-tasks mr-2"></i> 5. แบบฝึกหัด (Exercises)</h4>
                        <div class="bg-white p-4 rounded-lg border border-gray-200 mb-6">
                            <ul class="list-decimal list-inside text-gray-700 space-y-2 text-sm">
                                <li>อธิบายหลักการทำงานและทฤษฎีที่เกี่ยวข้องในบทเรียนนี้</li>
                                <li>วิเคราะห์และเปรียบเทียบข้อดีข้อเสียของระบบ/เครื่องมือ</li>
                                <li>ออกแบบการทดลองหรือแผนการสอนจำลองสถานการณ์จริง</li>
                            </ul>
                        </div>
                        
                        <div class="border-t border-gray-200 pt-4 mt-2">
                            
                        </div>
</div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-orange-600 font-semibold rounded-b-2xl hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 6-8 -->
                <div class="topic-card bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    
                    <img src="https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=600&q=80" alt="Topic Illustration" class="w-full h-48 object-cover rounded-t-2xl border-b border-gray-100" />
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-orange-800 mb-2">สัปดาห์ที่ 6-8: ความปลอดภัยสารเคมี</h3>
                        <p class="text-sm text-gray-600">ข้อมูล MSDS สัญลักษณ์เคมี และการสอบกลางภาค</p>
                     <a href="/jc-web2026/materials/lab_mgt_week6-8.html" target="_blank" class="text-orange-600 hover:underline text-sm block mt-4"><i class="fas fa-book-open mr-2"></i> เอกสารอ่านเพิ่มเติม</a>
</div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <div class="bg-orange-50 p-4 rounded-xl mb-6 shadow-inner border border-orange-100">
                            <h4 class="font-bold text-orange-800 mb-2 border-b border-orange-200 pb-1"><i class="fas fa-bullseye mr-2"></i> 1. คำอธิบายเนื้อหา</h4>
                            <div class="text-gray-700 leading-relaxed"><div class="bg-orange-50 p-4 rounded-xl mb-4 shadow-inner">
                             <h4 class="font-bold text-orange-800"><i class="fas fa-bullseye mr-2"></i> เป้าหมายการเรียนรู้</h4>
                            <ul class="list-disc list-inside mt-2 text-orange-700">
                                <li>เข้าใจ MSDS และหลักการเรียกชื่อสารเคมี</li>
                            </ul>
                        </div>
                        <h4 class="text-md font-bold mt-4 mb-2">อาจารย์ผู้สอน</h4>
                        <p>อ.ดร.ศุทธินี เมฆประยูร</p>
                        <h4 class="text-md font-bold mt-4 mb-2">เนื้อหาหลัก</h4>
                        <p>อันตรายจากสารเคมี การปฐมพยาบาล และการสอบกลางภาคเรียน</p></div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-table mr-2"></i> 2. ตารางสรุปเนื้อหา</h4>
                        <div class="overflow-x-auto mb-6">
                            <table class="min-w-full bg-white border border-orange-200 rounded-lg overflow-hidden">
                                <thead class="bg-orange-100 text-orange-800">
                                    <tr><th class="py-2 px-4 text-left border-b border-orange-200">หัวข้อสำคัญ</th><th class="py-2 px-4 text-left border-b border-orange-200">รายละเอียดสังเขป</th></tr>
                                </thead>
                                <tbody class="text-gray-600">
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">หลักการ/ทฤษฎี</td><td class="py-2 px-4">ทำความเข้าใจแนวคิดพื้นฐานที่ใช้ในบทเรียน</td></tr>
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">การประยุกต์ใช้งาน</td><td class="py-2 px-4">การใช้เครื่องมือและการทดลองในสถานการณ์จริง</td></tr>
                                </tbody>
                            </table>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-lightbulb mr-2"></i> 3. ตัวอย่าง (Examples)</h4>
                        <div class="bg-gray-50 p-4 rounded-lg border-l-4 border-orange-400 mb-6 shadow-sm">
                            <p class="text-gray-700 italic">"การนำทฤษฎีไปปรับใช้ในการจัดการเรียนการสอนในห้องเรียนวิทยาศาสตร์ หรือการประยุกต์ใช้อุปกรณ์ในชีวิตประจำวันเพื่อแก้ปัญหา"</p>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-project-diagram mr-2"></i> 4. แผนภาพสรุป (Summary Diagram)</h4>
                        <div class="mb-6 p-2 bg-white rounded-lg border border-gray-100 shadow-sm text-center">
                            <div class="py-8 bg-orange-50 text-orange-600 rounded flex flex-col items-center justify-center border-2 border-dashed border-orange-200">
                                <i class="fas fa-image text-3xl mb-2 opacity-50"></i>
                                <span class="text-sm font-semibold opacity-75">แผนภาพสรุปเนื้อหาสำหรับหัวข้อนี้</span>
                            </div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-tasks mr-2"></i> 5. แบบฝึกหัด (Exercises)</h4>
                        <div class="bg-white p-4 rounded-lg border border-gray-200 mb-6">
                            <ul class="list-decimal list-inside text-gray-700 space-y-2 text-sm">
                                <li>อธิบายหลักการทำงานและทฤษฎีที่เกี่ยวข้องในบทเรียนนี้</li>
                                <li>วิเคราะห์และเปรียบเทียบข้อดีข้อเสียของระบบ/เครื่องมือ</li>
                                <li>ออกแบบการทดลองหรือแผนการสอนจำลองสถานการณ์จริง</li>
                            </ul>
                        </div>
                        
                        <div class="border-t border-gray-200 pt-4 mt-2">
                            
                        </div>
</div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-orange-600 font-semibold rounded-b-2xl hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 9-10 -->
                <div class="topic-card bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    
                    <img src="https://images.unsplash.com/photo-1606326608606-aa0b62935f2b?w=600&q=80" alt="Topic Illustration" class="w-full h-48 object-cover rounded-t-2xl border-b border-gray-100" />
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-orange-800 mb-2">สัปดาห์ที่ 9-10: การจัดการของเสียเคมี</h3>
                        <p class="text-sm text-gray-600">การกำจัดของเสีย ขนส่ง และมาตรฐานสากล</p>
                     <a href="/jc-web2026/materials/lab_mgt_week9-10.html" target="_blank" class="text-orange-600 hover:underline text-sm block mt-4"><i class="fas fa-book-open mr-2"></i> เอกสารอ่านเพิ่มเติม</a>
</div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <div class="bg-orange-50 p-4 rounded-xl mb-6 shadow-inner border border-orange-100">
                            <h4 class="font-bold text-orange-800 mb-2 border-b border-orange-200 pb-1"><i class="fas fa-bullseye mr-2"></i> 1. คำอธิบายเนื้อหา</h4>
                            <div class="text-gray-700 leading-relaxed"><div class="bg-orange-50 p-4 rounded-xl mb-4 shadow-inner">
                             <h4 class="font-bold text-orange-800"><i class="fas fa-bullseye mr-2"></i> เป้าหมายการเรียนรู้</h4>
                            <ul class="list-disc list-inside mt-2 text-orange-700">
                                <li>ปฏิบัติการจัดการของเสียเคมีตามมาตรฐานสากลได้</li>
                            </ul>
                        </div>
                        <h4 class="text-md font-bold mt-4 mb-2">อาจารย์ผู้สอน</h4>
                        <p>อ.ดร.ศุทธินี เมฆประยูร</p>
                        <h4 class="text-md font-bold mt-4 mb-2">เนื้อหาหลัก</h4>
                        <p>การเคลื่อนย้ายและขนส่งสารเคมี การจัดการห้องปฏิบัติการเคมี</p></div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-table mr-2"></i> 2. ตารางสรุปเนื้อหา</h4>
                        <div class="overflow-x-auto mb-6">
                            <table class="min-w-full bg-white border border-orange-200 rounded-lg overflow-hidden">
                                <thead class="bg-orange-100 text-orange-800">
                                    <tr><th class="py-2 px-4 text-left border-b border-orange-200">หัวข้อสำคัญ</th><th class="py-2 px-4 text-left border-b border-orange-200">รายละเอียดสังเขป</th></tr>
                                </thead>
                                <tbody class="text-gray-600">
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">หลักการ/ทฤษฎี</td><td class="py-2 px-4">ทำความเข้าใจแนวคิดพื้นฐานที่ใช้ในบทเรียน</td></tr>
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">การประยุกต์ใช้งาน</td><td class="py-2 px-4">การใช้เครื่องมือและการทดลองในสถานการณ์จริง</td></tr>
                                </tbody>
                            </table>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-lightbulb mr-2"></i> 3. ตัวอย่าง (Examples)</h4>
                        <div class="bg-gray-50 p-4 rounded-lg border-l-4 border-orange-400 mb-6 shadow-sm">
                            <p class="text-gray-700 italic">"การนำทฤษฎีไปปรับใช้ในการจัดการเรียนการสอนในห้องเรียนวิทยาศาสตร์ หรือการประยุกต์ใช้อุปกรณ์ในชีวิตประจำวันเพื่อแก้ปัญหา"</p>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-project-diagram mr-2"></i> 4. แผนภาพสรุป (Summary Diagram)</h4>
                        <div class="mb-6 p-2 bg-white rounded-lg border border-gray-100 shadow-sm text-center">
                            <div class="py-8 bg-orange-50 text-orange-600 rounded flex flex-col items-center justify-center border-2 border-dashed border-orange-200">
                                <i class="fas fa-image text-3xl mb-2 opacity-50"></i>
                                <span class="text-sm font-semibold opacity-75">แผนภาพสรุปเนื้อหาสำหรับหัวข้อนี้</span>
                            </div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-tasks mr-2"></i> 5. แบบฝึกหัด (Exercises)</h4>
                        <div class="bg-white p-4 rounded-lg border border-gray-200 mb-6">
                            <ul class="list-decimal list-inside text-gray-700 space-y-2 text-sm">
                                <li>อธิบายหลักการทำงานและทฤษฎีที่เกี่ยวข้องในบทเรียนนี้</li>
                                <li>วิเคราะห์และเปรียบเทียบข้อดีข้อเสียของระบบ/เครื่องมือ</li>
                                <li>ออกแบบการทดลองหรือแผนการสอนจำลองสถานการณ์จริง</li>
                            </ul>
                        </div>
                        
                        <div class="border-t border-gray-200 pt-4 mt-2">
                            
                        </div>
</div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-orange-600 font-semibold rounded-b-2xl hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 11-15 -->
                <div class="topic-card bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1 md:col-span-2 lg:col-span-1">
                    
                    <img src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&q=80" alt="Topic Illustration" class="w-full h-48 object-cover rounded-t-2xl border-b border-gray-100" />
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-orange-800 mb-2">สัปดาห์ที่ 11-15: ห้องปฏิบัติการฟิสิกส์</h3>
                        <p class="text-sm text-gray-600">การจัดการห้องปฏิบัติการไฟฟ้าและฟิสิกส์ยุคใหม่</p>
                     <a href="/jc-web2026/materials/lab_mgt_week11-15.html" target="_blank" class="text-orange-600 hover:underline text-sm block mt-4"><i class="fas fa-book-open mr-2"></i> เอกสารอ่านเพิ่มเติม</a>
</div>
                    <div class="topic-card-content hidden p-6 border-t border-gray-200 text-sm">
                        <div class="bg-orange-50 p-4 rounded-xl mb-6 shadow-inner border border-orange-100">
                            <h4 class="font-bold text-orange-800 mb-2 border-b border-orange-200 pb-1"><i class="fas fa-bullseye mr-2"></i> 1. คำอธิบายเนื้อหา</h4>
                            <div class="text-gray-700 leading-relaxed"><div class="bg-orange-50 p-4 rounded-xl mb-4 shadow-inner">
                             <h4 class="font-bold text-orange-800"><i class="fas fa-bullseye mr-2"></i> เป้าหมายการเรียนรู้</h4>
                            <ul class="list-disc list-inside mt-2 text-orange-700">
                                <li>บริหารจัดการห้องปฏิบัติการฟิสิกส์และปฏิบัติตามกฎหมาย</li>
                            </ul>
                        </div>
                        <h4 class="text-md font-bold mt-4 mb-2">อาจารย์ผู้สอน</h4>
                        <p>ผศ.ดร.ชีวะ ทัศนา</p>
                        <h4 class="text-md font-bold mt-4 mb-2">เนื้อหาหลัก</h4>
                        <p>การจัดเก็บอุปกรณ์ กฎหมายที่เกี่ยวข้องกับการจัดการห้องปฏิบัติการ</p></div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-table mr-2"></i> 2. ตารางสรุปเนื้อหา</h4>
                        <div class="overflow-x-auto mb-6">
                            <table class="min-w-full bg-white border border-orange-200 rounded-lg overflow-hidden">
                                <thead class="bg-orange-100 text-orange-800">
                                    <tr><th class="py-2 px-4 text-left border-b border-orange-200">หัวข้อสำคัญ</th><th class="py-2 px-4 text-left border-b border-orange-200">รายละเอียดสังเขป</th></tr>
                                </thead>
                                <tbody class="text-gray-600">
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">หลักการ/ทฤษฎี</td><td class="py-2 px-4">ทำความเข้าใจแนวคิดพื้นฐานที่ใช้ในบทเรียน</td></tr>
                                    <tr class="border-b border-orange-50"><td class="py-2 px-4 bg-gray-50">การประยุกต์ใช้งาน</td><td class="py-2 px-4">การใช้เครื่องมือและการทดลองในสถานการณ์จริง</td></tr>
                                </tbody>
                            </table>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-lightbulb mr-2"></i> 3. ตัวอย่าง (Examples)</h4>
                        <div class="bg-gray-50 p-4 rounded-lg border-l-4 border-orange-400 mb-6 shadow-sm">
                            <p class="text-gray-700 italic">"การนำทฤษฎีไปปรับใช้ในการจัดการเรียนการสอนในห้องเรียนวิทยาศาสตร์ หรือการประยุกต์ใช้อุปกรณ์ในชีวิตประจำวันเพื่อแก้ปัญหา"</p>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-project-diagram mr-2"></i> 4. แผนภาพสรุป (Summary Diagram)</h4>
                        <div class="mb-6 p-2 bg-white rounded-lg border border-gray-100 shadow-sm text-center">
                            <div class="py-8 bg-orange-50 text-orange-600 rounded flex flex-col items-center justify-center border-2 border-dashed border-orange-200">
                                <i class="fas fa-image text-3xl mb-2 opacity-50"></i>
                                <span class="text-sm font-semibold opacity-75">แผนภาพสรุปเนื้อหาสำหรับหัวข้อนี้</span>
                            </div>
                        </div>

                        <h4 class="text-md font-bold mt-4 mb-2 text-orange-700"><i class="fas fa-tasks mr-2"></i> 5. แบบฝึกหัด (Exercises)</h4>
                        <div class="bg-white p-4 rounded-lg border border-gray-200 mb-6">
                            <ul class="list-decimal list-inside text-gray-700 space-y-2 text-sm">
                                <li>อธิบายหลักการทำงานและทฤษฎีที่เกี่ยวข้องในบทเรียนนี้</li>
                                <li>วิเคราะห์และเปรียบเทียบข้อดีข้อเสียของระบบ/เครื่องมือ</li>
                                <li>ออกแบบการทดลองหรือแผนการสอนจำลองสถานการณ์จริง</li>
                            </ul>
                        </div>
                        
                        <div class="border-t border-gray-200 pt-4 mt-2">
                            
                        </div>
</div>
                    <button class="toggle-button w-full text-left p-4 bg-gray-50 border-t border-gray-200 text-orange-600 font-semibold rounded-b-2xl hover:bg-gray-100"><i class="fas fa-book-open mr-2"></i> ดูรายละเอียด</button>
                </div>

                <!-- Week 16: Final Exam -->
                <div class="topic-card bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col transition-all duration-300 hover:shadow-lg hover:-translate-y-1">
                    
                    <img src="https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&q=80" alt="Topic Illustration" class="w-full h-48 object-cover rounded-t-2xl border-b border-gray-100" />
                    <div class="p-6 flex-grow">
                        <h3 class="text-lg font-bold text-orange-600 mb-2">สัปดาห์ที่ 16: สอบปลายภาค</h3>
                        <p class="text-sm text-gray-600">ประเมินผลสัมฤทธิ์ปลายภาคเรียน</p>
                    </div>
                </div>

            </div>
        </div>

        <!-- Assessment Section -->
        <div class="bg-white rounded-2xl border border-orange-100 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300 p-6 mb-12 mt-12">
            <h2 class="text-2xl font-bold text-orange-600 mb-4 border-b-2 border-orange-400 pb-2">สัดส่วนการประเมินผล</h2>
            <div class="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
                <div class="p-4 border border-orange-100 bg-orange-50 rounded-lg">
                    <div class="text-3xl font-bold text-orange-600 mb-2">30%</div>
                    <div class="text-sm text-gray-700">ผลการปฏิบัติงาน / โครงงาน</div>
                </div>
                <div class="p-4 border border-orange-100 bg-orange-50 rounded-lg">
                    <div class="text-3xl font-bold text-orange-600 mb-2">30%</div>
                    <div class="text-sm text-gray-700">ภาคทฤษฎี / ตามสภาพจริง</div>
                </div>
                <div class="p-4 border border-orange-100 bg-orange-50 rounded-lg">
                    <div class="text-3xl font-bold text-orange-600 mb-2">20%</div>
                    <div class="text-sm text-gray-700">สอบกลางภาคเรียน</div>
                </div>
                <div class="p-4 border border-orange-100 bg-orange-50 rounded-lg">
                    <div class="text-3xl font-bold text-orange-600 mb-2">20%</div>
                    <div class="text-sm text-gray-700">สอบปลายภาคเรียน</div>
                </div>
            </div>
        </div>

    </div>

<script>
document.addEventListener('DOMContentLoaded', function () {
    const toggleButtons = document.querySelectorAll('.toggle-button');
    toggleButtons.forEach(button => {
        button.addEventListener('click', function () {
            const content = this.parentElement.querySelector('.topic-card-content');
            if (content) {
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

</div>
<?php include('../../includes/footer.php'); ?>

