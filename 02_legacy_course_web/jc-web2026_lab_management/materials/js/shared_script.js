// --- Modal Control ---
const modal = document.getElementById('gemini-modal');
const modalTitle = document.getElementById('modal-title');
const generatedContent = document.getElementById('generated-content');
const loadingSpinner = document.getElementById('loading-spinner');

function openModal(title) {
    if (!modal) return;
    modalTitle.textContent = title;
    generatedContent.innerHTML = '';
    loadingSpinner.style.display = 'block';
    modal.classList.remove('hidden');
}

function closeModal() {
    if (!modal) return;
    modal.classList.add('hidden');
}

// --- Gemini API Call Logic ---
async function callGemini(prompt, maxRetries = 3) {
    let attempt = 0;
    while (attempt < maxRetries) {
        try {
            const apiKey = "AIzaSyBHgRhJuaYqox-BMA3Zwkc5VlotgVKThHU"; // Provided by environment
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
            const payload = { contents: [{ role: "user", parts: [{ text: prompt }] }] };
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });
            if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
            const result = await response.json();
            if (result.candidates && result.candidates[0]?.content?.parts?.[0]?.text) {
                return result.candidates[0].content.parts[0].text;
            } else {
                throw new Error("Invalid response structure from API");
            }
        } catch (error) {
            console.error(`Attempt ${attempt + 1} failed:`, error);
            attempt++;
            if (attempt >= maxRetries) {
                return `<p class="text-red-500">เกิดข้อผิดพลาด: ${error.message}</p>`;
            }
            const delay = Math.pow(2, attempt) * 1000;
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
}

function formatContent(text) {
    return text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\* (.*?)(?=\n\*|\n\n|$)/g, '<li class="mb-2">$1</li>')
        .replace(/(<li>.*<\/li>)/gs, '<ul class="list-disc list-inside mt-2">$1</ul>')
        .replace(/\n/g, '<br>');
}

function getLessonContext() {
    const theorySection = document.getElementById('theory-section')?.innerText || '';
    const practicalSection = document.getElementById('practical-section')?.innerText || '';
    return `หัวข้อทฤษฎี: ${theorySection}\nกิจกรรมปฏิบัติ: ${practicalSection}`;
}

// --- AI Prompts based on Week ---
const aiPrompts = {
    week1: {
        questions: {
            title: "คำถามนำอภิปราย (AI)",
            prompt: (context) => `จากเนื้อหาแผนการสอนต่อไปนี้:\n${context}\n\nจงสร้างคำถามนำอภิปรายที่น่าสนใจสำหรับนักศึกษา 3-4 ข้อ เพื่อกระตุ้นการคิดวิเคราะห์เกี่ยวกับวัฒนธรรมความปลอดภัยในห้องปฏิบัติการ (ตอบเป็นภาษาไทย)`
        },
        activity: {
            title: "ไอเดียกิจกรรมปฏิบัติ (AI)",
            prompt: (context) => `จากเนื้อหาแผนการสอนต่อไปนี้:\n${context}\n\nจงเสนอไอเดียกิจกรรมปฏิบัติเสริมที่สร้างสรรค์ 1 กิจกรรม สำหรับใช้เวลาประมาณ 30-45 นาที โดยกิจกรรมต้องส่งเสริมความเข้าใจเรื่องวัฒนธรรมความปลอดภัย พร้อมอธิบายขั้นตอนและอุปกรณ์ที่จำเป็น (ตอบเป็นภาษาไทย)`
        }
    },
    week2: {
        questions: {
            title: "คำถามสถานการณ์จำลอง (AI)",
            prompt: (context) => `จากเนื้อหาแผนการสอนเรื่องความปลอดภัยเบื้องต้นและ PPE ต่อไปนี้:\n${context}\n\nจงสร้างคำถามเชิงสถานการณ์ 3 ข้อ เพื่อทดสอบความเข้าใจของนักศึกษาในการเลือกใช้ PPE และการรับมือเหตุฉุกเฉินเบื้องต้น (ตอบเป็นภาษาไทย)`
        },
        activity: {
            title: "ไอเดีย Workshop (AI)",
            prompt: (context) => `จากเนื้อหาแผนการสอนเรื่องความปลอดภัยเบื้องต้นและ PPE ต่อไปนี้:\n${context}\n\nจงเสนอไอเดีย Workshop ที่ให้นักศึกษามีส่วนร่วม 1 กิจกรรม เพื่อฝึกทักษะการประเมินความเสี่ยงและการเลือกใช้ PPE ให้เหมาะสมกับสถานการณ์ต่างๆ พร้อมอธิบายขั้นตอนและอุปกรณ์ที่จำเป็น (ตอบเป็นภาษาไทย)`
        }
    },
    week3: {
        questions: {
            title: "โจทย์ออกแบบการทดลอง (AI)",
            prompt: (context) => `จากเนื้อหาแผนการสอนเรื่องทักษะกระบวนการทางวิทยาศาสตร์ต่อไปนี้:\n${context}\n\nจงสร้างโจทย์สถานการณ์ปลายเปิด 2-3 ข้อ ที่ท้าทายให้นักศึกษาออกแบบการทดลองเพื่อหาคำตอบ โดยระบุตัวแปรที่เกี่ยวข้อง (ตอบเป็นภาษาไทย)`
        },
        activity: {
            title: "ไอเดีย Mini-Project (AI)",
            prompt: (context) => `จากเนื้อหาแผนการสอนเรื่องทักษะกระบวนการทางวิทยาศาสตร์ต่อไปนี้:\n${context}\n\nจงเสนอไอเดีย Mini-Project 1 โครงงาน ที่ให้นักศึกษาได้ใช้ทักษะกระบวนการทางวิทยาศาสตร์อย่างครบถ้วน ตั้งแต่การตั้งคำถามไปจนถึงการสรุปผลและนำเสนอ (ตอบเป็นภาษาไทย)`
        }
    }
    // Add more weeks here...
};

// --- Initialization ---
document.addEventListener('DOMContentLoaded', () => {
    const pageId = document.body.id; // e.g., "page-week1"
    const weekMatch = pageId.match(/page-week(\d+)/);
    if (!weekMatch) return;

    const weekKey = `week${weekMatch[1]}`;
    const promptsForWeek = aiPrompts[weekKey];
    if (!promptsForWeek) return;

    const genQBtn = document.getElementById('generate-questions-btn');
    const genActBtn = document.getElementById('generate-activity-btn');
    
    if (genQBtn) {
        genQBtn.addEventListener('click', async () => {
            const config = promptsForWeek.questions;
            openModal(config.title);
            const context = getLessonContext();
            const prompt = config.prompt(context);
            const resultText = await callGemini(prompt);
            loadingSpinner.style.display = 'none';
            generatedContent.innerHTML = formatContent(resultText);
        });
    }

    if (genActBtn) {
        genActBtn.addEventListener('click', async () => {
            const config = promptsForWeek.activity;
            openModal(config.title);
            const context = getLessonContext();
            const prompt = config.prompt(context);
            const resultText = await callGemini(prompt);
            loadingSpinner.style.display = 'none';
            generatedContent.innerHTML = formatContent(resultText);
        });
    }
});
