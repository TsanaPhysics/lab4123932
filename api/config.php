<?php
/**
 * InterLab 2027 — Course 4123932 (2/2569, RBRU)
 * Database Configuration & Auto-Initialization (PDO SQLite3)
 * Compatible with PHP 7.4+ and PHP 8.x
 */

declare(strict_types=1);

define('INTERLAB_ADMIN_KEY', 'rbru4123932');
define('INTERLAB_PASS_CRITERION', 80.0);
define('INTERLAB_DB_PATH', __DIR__ . '/../data/interlab2027.sqlite');
define('INTERLAB_STUDENTS_JSON', __DIR__ . '/../data/students.json');

function getCourseMetadata(): array
{
    return [
        'course_code' => '4123932',
        'course_code_full' => '4123932-62',
        'course_name_th' => 'การจัดการห้องปฏิบัติการวิทยาศาสตร์สากล',
        'course_name_en' => 'Science Laboratory Management According to International Standardization',
        'semester' => '2/2569',
        'section' => 'SEC 1',
        'campus' => 'จันทบุรี',
        'room' => 'อาคาร 9 ห้อง 9210',
        'enrolled' => 20,
        'pass_criterion' => INTERLAB_PASS_CRITERION,
        'instructors' => [
            'ผศ.ดร.ชีวะ ทัศนา',
            'ผศ.ดร.วิญญู ภักดี',
        ],
        'phases' => [
            [
                'phase' => 1,
                'weeks' => '1–7',
                'topic' => 'การจัดการห้องปฏิบัติการชีววิทยาและวิทยาศาสตร์พื้นฐาน (ป.4–ม.3)',
                'instructor' => 'ผศ.ดร.วิญญู ภักดี',
            ],
            [
                'phase' => 2,
                'weeks' => '8–12',
                'topic' => 'การจัดการสารเคมี ความปลอดภัย ระบบ GHS/MSDS และการจัดการของเสีย',
                'instructor' => 'ผศ.ดร.ชีวะ ทัศนา',
            ],
            [
                'phase' => 3,
                'weeks' => '13–15',
                'topic' => 'ความปลอดภัยทางไฟฟ้า ฟิสิกส์ มาตรฐาน ISO/IEC 17025 และกฎหมายที่เกี่ยวข้อง',
                'instructor' => 'ผศ.ดร.ชีวะ ทัศนา',
            ],
        ],
        'clos' => [
            'CLO1' => 'อธิบายหลักการจัดการห้องปฏิบัติการวิทยาศาสตร์ตามมาตรฐานสากล (ESPReL / ISO/IEC 17025) และกฎหมายความปลอดภัย',
            'CLO2' => 'วิเคราะห์ความเสี่ยง อ่านฉลาก GHS/MSDS และวางแผนป้องกันอุบัติภัยทางชีวภาพ เคมี และไฟฟ้า',
            'CLO3' => 'ออกแบบและจัดทำคู่มือปฏิบัติการพกพา ชุดกล่องปฏิบัติการ (Science Lab Kit) และระบบบัญชีสารเคมี-ครุภัณฑ์',
            'CLO4' => 'ประยุกต์ใช้เทคโนโลยีดิจิทัลและการจำลองเสมือนในการจัดการเรียนรู้และฝึกทักษะความปลอดภัยในห้องปฏิบัติการ',
        ],
    ];
}

function sendCorsHeaders(): void
{
    if (PHP_SAPI === 'cli' || headers_sent()) {
        return;
    }
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, X-Admin-Key');
    if (isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function jsonResponse(array $payload, int $statusCode = 200): void
{
    if (PHP_SAPI !== 'cli' && !headers_sent()) {
        http_response_code($statusCode);
        header('Content-Type: application/json; charset=utf-8');
    }
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function requireAdminKey(string $key = ''): void
{
    $headerKey = $_SERVER['HTTP_X_ADMIN_KEY'] ?? '';
    $provided = $key !== '' ? $key : (string)$headerKey;
    if (!hash_equals(INTERLAB_ADMIN_KEY, $provided)) {
        jsonResponse(['ok' => false, 'error' => 'รหัสผ่านผู้ดูแลระบบ (Admin Key) ไม่ถูกต้อง'], 401);
    }
}

function requirePostMethod(): void
{
    $method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
    if ($method !== 'POST') {
        jsonResponse(['ok' => false, 'error' => 'คำสั่งนี้รองรับเฉพาะเมธอด POST เท่านั้น'], 405);
    }
}

function getRequestInput(): array
{
    $raw = file_get_contents('php://input');
    $json = [];
    if (is_string($raw) && trim($raw) !== '') {
        $decoded = json_decode($raw, true);
        if (is_array($decoded)) {
            $json = $decoded;
        }
    }
    return array_merge($_POST, $json);
}

function getDB(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $dataDir = dirname(INTERLAB_DB_PATH);
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0775, true);
    }

    $pdo = new PDO('sqlite:' . INTERLAB_DB_PATH, null, null, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_TIMEOUT => 5,
    ]);

    $pdo->exec('PRAGMA busy_timeout = 5000;');
    $pdo->exec('PRAGMA foreign_keys = ON;');
    $pdo->exec('PRAGMA journal_mode = WAL;');
    $pdo->exec('PRAGMA synchronous = NORMAL;');

    initializeSchemaAndSeeds($pdo);

    return $pdo;
}

function initializeSchemaAndSeeds(PDO $pdo): void
{
    // 1. Students table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS students (
            student_id TEXT PRIMARY KEY,
            no INTEGER DEFAULT 0,
            full_name TEXT NOT NULL,
            faculty TEXT DEFAULT 'ครุศาสตร์',
            major TEXT DEFAULT 'วิทยาศาสตร์ทั่วไป',
            section TEXT DEFAULT 'SEC 1',
            credits_info TEXT DEFAULT '',
            gpa REAL,
            pin TEXT NOT NULL,
            role TEXT DEFAULT 'student',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ");

    // 2. Scores table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS scores (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id TEXT NOT NULL,
            module_id TEXT NOT NULL,
            module_type TEXT NOT NULL DEFAULT 'lab',
            title TEXT NOT NULL,
            score REAL NOT NULL DEFAULT 0,
            max_score REAL NOT NULL DEFAULT 100,
            clo TEXT DEFAULT 'CLO1',
            payload_json TEXT DEFAULT '{}',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ");
    $pdo->exec("CREATE INDEX IF NOT EXISTS idx_scores_student_module ON scores(student_id, module_id)");

    // 3. Assignments table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS assignments (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_id TEXT NOT NULL,
            week INTEGER DEFAULT 1,
            title TEXT NOT NULL,
            content TEXT DEFAULT '',
            link TEXT DEFAULT '',
            teacher_score REAL DEFAULT NULL,
            teacher_feedback TEXT DEFAULT '',
            status TEXT DEFAULT 'submitted',
            created_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ");
    $pdo->exec("CREATE INDEX IF NOT EXISTS idx_assignments_student ON assignments(student_id)");

    // 4. Lab Settings table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS lab_settings (
            module_id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            is_open INTEGER DEFAULT 1,
            due_date TEXT DEFAULT ''
        )
    ");

    // 5. Lab Inventory table
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS lab_inventory (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            code TEXT UNIQUE NOT NULL,
            name TEXT NOT NULL,
            category TEXT NOT NULL CHECK(category IN ('bio','chem','physics','safety')),
            hazard_ghs TEXT DEFAULT 'ไม่มีสัญลักษณ์อันตราย',
            location TEXT NOT NULL,
            quantity REAL NOT NULL DEFAULT 0,
            unit TEXT NOT NULL DEFAULT 'ชิ้น',
            status TEXT NOT NULL DEFAULT 'normal' CHECK(status IN ('normal','low','maintenance')),
            updated_at TEXT DEFAULT CURRENT_TIMESTAMP
        )
    ");

    seedStudentsIfEmpty($pdo);
    seedLabSettingsIfEmpty($pdo);
    seedInventoryIfEmpty($pdo);
}

function seedStudentsIfEmpty(PDO $pdo): void
{
    $count = (int)$pdo->query("SELECT COUNT(*) FROM students")->fetchColumn();
    if ($count > 0) {
        return;
    }

    $students = [];
    if (file_exists(INTERLAB_STUDENTS_JSON)) {
        $raw = file_get_contents(INTERLAB_STUDENTS_JSON);
        $decoded = is_string($raw) ? json_decode($raw, true) : null;
        if (is_array($decoded) && isset($decoded['students']) && is_array($decoded['students'])) {
            $students = $decoded['students'];
        }
    }

    if (empty($students)) {
        $students = [
            ['no' => 21, 'student_id' => 'TEACHER01', 'full_name' => 'อาจารย์ผู้สอน (ทดสอบระบบ)', 'faculty' => 'ครุศาสตร์', 'major' => 'ฟิสิกส์/วิทยาศาสตร์ทั่วไป', 'section' => 'อาจารย์/ทดสอบ', 'credits_info' => '-', 'gpa' => null],
        ];
    }

    $stmt = $pdo->prepare("
        INSERT OR IGNORE INTO students
            (student_id, no, full_name, faculty, major, section, credits_info, gpa, pin, role)
        VALUES
            (:student_id, :no, :full_name, :faculty, :major, :section, :credits_info, :gpa, :pin, :role)
    ");

    foreach ($students as $s) {
        $sid = (string)($s['student_id'] ?? '');
        if ($sid === '') {
            continue;
        }
        $isTeacher = (strtoupper($sid) === 'TEACHER01');
        $pin = $isTeacher ? '0000' : substr($sid, -4);
        $role = $isTeacher ? 'teacher' : 'student';

        $stmt->execute([
            ':student_id' => $sid,
            ':no' => (int)($s['no'] ?? 0),
            ':full_name' => (string)($s['full_name'] ?? $sid),
            ':faculty' => (string)($s['faculty'] ?? 'ครุศาสตร์'),
            ':major' => (string)($s['major'] ?? 'วิทยาศาสตร์ทั่วไป'),
            ':section' => (string)($s['section'] ?? 'SEC 1'),
            ':credits_info' => (string)($s['credits_info'] ?? ''),
            ':gpa' => isset($s['gpa']) && $s['gpa'] !== null ? (float)$s['gpa'] : null,
            ':pin' => $pin,
            ':role' => $role,
        ]);
    }
}

function getHybridModuleCatalog(): array
{
    return [
        'lab_fume_dilution' => [
            'module_id' => 'lab_fume_dilution',
            'module_type' => 'hybrid_2d_3d',
            'title' => 'Hybrid Fume Hood Airflow (ACH) & Acid Dilution Studio',
            'clo' => 'CLO2,CLO4',
            'weeks' => '8–10',
            'due_date' => '2570-02-22',
        ],
        'lab_spill_firstaid' => [
            'module_id' => 'lab_spill_firstaid',
            'module_type' => 'hybrid_2d_3d',
            'title' => 'Code-Red Spill, First-Aid & UN Transport Triage',
            'clo' => 'CLO2,CLO4',
            'weeks' => '11–12',
            'due_date' => '2570-02-27',
        ],
        'lab_labkit_builder' => [
            'module_id' => 'lab_labkit_builder',
            'module_type' => 'hybrid_2d_3d',
            'title' => 'School Science Lab Kit & Microscale Builder (ป.4–ม.3)',
            'clo' => 'CLO3,CLO4',
            'weeks' => '5–7',
            'due_date' => '2570-01-25',
        ],
        'lab_iso17025_calib' => [
            'module_id' => 'lab_iso17025_calib',
            'module_type' => 'hybrid_2d_3d',
            'title' => 'ISO/IEC 17025 Calibration, Inventory & Gas Cylinder',
            'clo' => 'CLO1,CLO3,CLO4',
            'weeks' => '3–4 / 13–14',
            'due_date' => '2570-03-10',
        ],
    ];
}

function ensureHybridLabSettings(PDO $pdo): void
{
    $stmt = $pdo->prepare("
        INSERT OR IGNORE INTO lab_settings (module_id, title, is_open, due_date)
        VALUES (?, ?, 1, ?)
    ");
    foreach (getHybridModuleCatalog() as $mod) {
        $stmt->execute([$mod['module_id'], $mod['title'], $mod['due_date']]);
    }
}

function seedLabSettingsIfEmpty(PDO $pdo): void
{
    $count = (int)$pdo->query("SELECT COUNT(*) FROM lab_settings")->fetchColumn();
    if ($count === 0) {
        $defaults = [
            ['pretest', 'แบบทดสอบก่อนเรียน (Pre-Test 15 ข้อ CLO 1–4)', 1, '2569-11-30'],
            ['posttest', 'แบบทดสอบหลังเรียน (Post-Test 15 ข้อ CLO 1–4)', 1, '2570-03-15'],
            ['bio_lab_p4m3', 'ระยะที่ 1: ปฏิบัติการชีววิทยา ป.4–ม.3 (สัปดาห์ 1–7)', 1, '2570-01-15'],
            ['chem_safety_game', 'ระยะที่ 2: เกมจำลองความปลอดภัยเคมี & MSDS (สัปดาห์ 8–12)', 1, '2570-02-20'],
            ['lab_2d_suite', 'ระยะที่ 2: ห้องปฏิบัติการ 2D Interactive Labs (GHS / PPE / Spill)', 1, '2570-02-25'],
            ['lab_3d_ar_suite', 'ระยะที่ 3: ห้องปฏิบัติการเสมือน 3D/AR Virtual Lab (สัปดาห์ 13–15)', 1, '2570-03-10'],
            ['elec_safety_lab', 'ระยะที่ 3: ความปลอดภัยทางไฟฟ้า กฎหมาย และมาตรฐาน ISO/IEC 17025', 1, '2570-03-12'],
            ['assignment_lab_manual', 'ชิ้นงาน: คู่มือปฏิบัติการพกพา (Pocket Lab Manual)', 1, '2570-02-28'],
            ['assignment_lab_kit', 'โครงงาน: ชุดกล่องปฏิบัติการ Science Lab Kit', 1, '2570-03-10'],
            ['assignment_inventory', 'รายงาน: บัญชีสารเคมีและครุภัณฑ์ห้องปฏิบัติการ (Inventory)', 1, '2570-03-12'],
        ];

        $stmt = $pdo->prepare("
            INSERT OR IGNORE INTO lab_settings (module_id, title, is_open, due_date)
            VALUES (?, ?, ?, ?)
        ");
        foreach ($defaults as $row) {
            $stmt->execute($row);
        }
    }

    // Auto-migrate Phase 1+2 Hybrid 2D+3D modules onto both fresh and existing DBs
    ensureHybridLabSettings($pdo);
}

function seedInventoryIfEmpty(PDO $pdo): void
{
    $count = (int)$pdo->query("SELECT COUNT(*) FROM lab_inventory")->fetchColumn();
    if ($count > 0) {
        return;
    }

    // 15 realistic Bio/Chem/Physics/Safety items per TQF3 (Building 9, Room 9210)
    $items = [
        // Bio (4)
        ['BIO-001', 'กล้องจุลทรรศน์แบบใช้แสงเลนส์ประกอบ (Compound Light Microscope)', 'bio', 'ไม่มีสัญลักษณ์อันตราย', 'ตู้กระจกชีววิทยา A1 (ห้อง 9210)', 12, 'เครื่อง', 'normal'],
        ['BIO-002', 'ชุดสไลด์ถาวรเซลล์พืชและเซลล์สัตว์ (ระดับ ป.4–ม.3)', 'bio', 'ไม่มีสัญลักษณ์อันตราย', 'ชั้นวางสไลด์ A2 (ห้อง 9210)', 20, 'กล่อง', 'normal'],
        ['BIO-003', 'สารละลายไอโอดีน (Lugol\'s Iodine Solution 1%)', 'bio', 'GHS07 ระคายเคือง', 'ตู้สารเคมีชีวภาพ A3 (ห้อง 9210)', 8, 'ขวด (100 mL)', 'low'],
        ['BIO-004', 'ชุดเครื่องมือผ่าตัดชีววิทยาสเตนเลส (Dissection Kit)', 'bio', 'อันตรายจากของมีคม', 'ตู้อุปกรณ์ชีววิทยา A4 (ห้อง 9210)', 15, 'ชุด', 'normal'],

        // Chem (4)
        ['CHM-001', 'กรดไฮโดรคลอริกเข้มข้น (HCl 37% AR Grade)', 'chem', 'GHS05 กัดกร่อน, GHS07 ระคายเคือง', 'ตู้เก็บกรด-ด่าง C1 (ห้องเตรียมสาร)', 4, 'ขวด (2.5 L)', 'normal'],
        ['CHM-002', 'โซเดียมไฮดรอกไซด์เม็ด (NaOH Pellets 98%)', 'chem', 'GHS05 กัดกร่อนรุนแรง', 'ตู้เก็บด่าง C2 (ห้องเตรียมสาร)', 3, 'กระปุก (1 kg)', 'low'],
        ['CHM-003', 'เอทานอล 95% (Ethanol 95% Lab Grade)', 'chem', 'GHS02 ไวไฟสูง', 'ตู้เก็บสารไวไฟสีเหลือง C3', 6, 'แกลลอน (5 L)', 'normal'],
        ['CHM-004', 'เครื่องชั่งดิจิทัลความละเอียด 0.01 g (Analytical Balance)', 'chem', 'ไม่มีสัญลักษณ์อันตราย', 'โต๊ะเครื่องชั่ง C4 (ห้อง 9210)', 6, 'เครื่อง', 'maintenance'],

        // Physics (4)
        ['PHY-001', 'มัลติมิเตอร์ดิจิทัล True-RMS (Digital Multimeter)', 'physics', 'อันตรายจากไฟฟ้าแรงต่ำ', 'ตู้เครื่องมือไฟฟ้า P1 (ห้อง 9210)', 12, 'เครื่อง', 'normal'],
        ['PHY-002', 'แหล่งจ่ายไฟกระแสตรงปรับค่าได้ (DC Power Supply 0–30V)', 'physics', 'อันตรายจากไฟฟ้า/ความร้อน', 'ตู้เครื่องมือไฟฟ้า P2 (ห้อง 9210)', 8, 'เครื่อง', 'normal'],
        ['PHY-003', 'ชุดทดลองกฎของโอห์มและวงจรไฟฟ้าอนุกรม-ขนาน', 'physics', 'ไม่มีสัญลักษณ์อันตราย', 'ชั้นวางอุปกรณ์ฟิสิกส์ P3 (ห้อง 9210)', 10, 'ชุด', 'normal'],
        ['PHY-004', 'เวอร์เนียร์คาลิปเปอร์และไมโครมิเตอร์ความละเอียดสูง', 'physics', 'ไม่มีสัญลักษณ์อันตราย', 'ลิ้นชักเครื่องมือวัด P4 (ห้อง 9210)', 15, 'ชุด', 'low'],

        // Safety (3)
        ['SAF-001', 'ถังดับเพลิงชนิดคาร์บอนไดออกไซด์ (CO2 10 lb)', 'safety', 'GHS04 ก๊าซภายใต้ความดัน', 'ประตูทางออกหลัก ห้อง 9210', 2, 'ถัง', 'normal'],
        ['SAF-002', 'ชุดล้างตาฉุกเฉินและฝักบัวล้างตัว (Eyewash & Safety Shower)', 'safety', 'อุปกรณ์ความปลอดภัยฉุกเฉิน', 'โซนเปียก มุมห้อง 9210 (S1)', 1, 'ชุด', 'normal'],
        ['SAF-003', 'ชุดป้องกันส่วนบุคคล PPE (แว่นตานิรภัย + ถุงมือไนไตรล์ + เสื้อกาวน์)', 'safety', 'อุปกรณ์ PPE มาตรฐาน', 'ตู้ PPE หน้าห้อง 9210 (S2)', 24, 'ชุด', 'normal'],
    ];

    $stmt = $pdo->prepare("
        INSERT OR IGNORE INTO lab_inventory
            (code, name, category, hazard_ghs, location, quantity, unit, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");
    foreach ($items as $item) {
        $stmt->execute($item);
    }
}

function computeGradeFromScore(float $pct): string
{
    if ($pct >= 80.0) return 'A';
    if ($pct >= 75.0) return 'B+';
    if ($pct >= 70.0) return 'B';
    if ($pct >= 65.0) return 'C+';
    if ($pct >= 60.0) return 'C';
    if ($pct >= 55.0) return 'D+';
    if ($pct >= 50.0) return 'D';
    return 'F';
}

function normalizeScorePercent($score, $maxScore = 100.0): float
{
    $raw = is_numeric($score) ? (float)$score : 0.0;
    $max = is_numeric($maxScore) ? (float)$maxScore : 100.0;
    if (!is_finite($max) || $max <= 0.0) {
        $max = 100.0;
    }
    if (!is_finite($raw)) {
        $raw = 0.0;
    }
    return min(100.0, max(0.0, ($raw / $max) * 100.0));
}

function parseCloTags(string $cloRaw): array
{
    $upper = strtoupper(trim($cloRaw));
    if ($upper === '' || strpos($upper, 'CLO1-4') !== false || $upper === 'ALL') {
        return $upper === '' ? ['CLO1'] : ['CLO1', 'CLO2', 'CLO3', 'CLO4'];
    }
    $matched = [];
    if (preg_match_all('/CLO\s*([1-4])/', $upper, $m)) {
        foreach ($m[1] as $num) {
            $key = 'CLO' . $num;
            if (!in_array($key, $matched, true)) {
                $matched[] = $key;
            }
        }
    }
    return empty($matched) ? ['CLO1'] : $matched;
}

function computeStudentMetrics(array $scores, array $assignments): array
{
    $cloBuckets = [
        'CLO1' => [],
        'CLO2' => [],
        'CLO3' => [],
        'CLO4' => [],
    ];

    $labPcts = [];
    $pretestPct = null;
    $posttestPct = null;
    $seenModules = [];

    foreach ($scores as $sc) {
        $modId = strtolower(trim((string)($sc['module_id'] ?? '')));
        $modType = strtolower(trim((string)($sc['module_type'] ?? '')));

        // Deduplicate by module_id if caller passed multiple rows (newest-first expected)
        if ($modId !== '') {
            if (isset($seenModules[$modId])) {
                continue;
            }
            $seenModules[$modId] = true;
        }

        $pct = normalizeScorePercent($sc['score'] ?? 0, $sc['max_score'] ?? 100);
        $isPretest = ($modType === 'pretest' || $modId === 'pretest' || strpos($modId, 'pretest') === 0);
        $isPosttest = ($modType === 'posttest' || $modId === 'posttest' || strpos($modId, 'posttest') === 0);

        if ($isPretest) {
            if ($pretestPct === null) {
                $pretestPct = round($pct, 2);
            }
            // Pre-Test is diagnostic baseline; do not count into CLO attainment or 60% lab average
            continue;
        }

        if ($isPosttest && $posttestPct === null) {
            $posttestPct = round($pct, 2);
        }
        $labPcts[] = $pct;

        foreach (parseCloTags((string)($sc['clo'] ?? 'CLO1')) as $cKey) {
            $cloBuckets[$cKey][] = $pct;
        }
    }

    $gradedAssignPcts = [];
    foreach ($assignments as $asg) {
        if ($asg['teacher_score'] !== null && $asg['teacher_score'] !== '' && is_numeric($asg['teacher_score'])) {
            $apct = normalizeScorePercent($asg['teacher_score'], 100.0);
            $gradedAssignPcts[] = $apct;
            // Assignments contribute primarily to CLO3 (Lab Manual / Lab Kit / Inventory)
            $cloBuckets['CLO3'][] = $apct;
        }
    }

    $labAvg = count($labPcts) > 0 ? array_sum($labPcts) / count($labPcts) : null;
    $assignAvg = count($gradedAssignPcts) > 0 ? array_sum($gradedAssignPcts) / count($gradedAssignPcts) : null;

    // TQF3 Weighted Score: 60% Labs/Quizzes/Simulations + 40% Assignments/Lab Kit
    // If only one category has scores, scale to 100% of available weight; if only pretest exists, use pretest
    $hasActivity = ($labAvg !== null || $assignAvg !== null || $pretestPct !== null);
    if ($labAvg !== null && $assignAvg !== null) {
        $totalScore = ($labAvg * 0.60) + ($assignAvg * 0.40);
    } elseif ($labAvg !== null) {
        $totalScore = $labAvg;
    } elseif ($assignAvg !== null) {
        $totalScore = $assignAvg;
    } elseif ($pretestPct !== null) {
        $totalScore = $pretestPct;
    } else {
        $totalScore = 0.0;
    }

    $totalScore = round($totalScore, 2);

    $cloSummary = [];
    foreach ($cloBuckets as $k => $vals) {
        $cloSummary[$k] = [
            'average' => count($vals) > 0 ? round(array_sum($vals) / count($vals), 2) : null,
            'count' => count($vals),
            'passed' => count($vals) > 0 ? (array_sum($vals) / count($vals)) >= INTERLAB_PASS_CRITERION : false,
        ];
    }

    $hakeGain = null;
    if ($pretestPct !== null && $posttestPct !== null && $pretestPct < 100.0) {
        $hakeGain = round(($posttestPct - $pretestPct) / (100.0 - $pretestPct), 3);
    }

    return [
        'has_activity' => $hasActivity,
        'lab_avg' => $labAvg !== null ? round($labAvg, 2) : null,
        'assignment_avg' => $assignAvg !== null ? round($assignAvg, 2) : null,
        'pretest_pct' => $pretestPct,
        'posttest_pct' => $posttestPct,
        'hake_gain' => $hakeGain,
        'total_score' => $totalScore,
        'pass_criterion' => INTERLAB_PASS_CRITERION,
        'passed' => $hasActivity && $totalScore >= INTERLAB_PASS_CRITERION,
        'grade' => $hasActivity ? computeGradeFromScore($totalScore) : '-',
        'clo' => $cloSummary,
    ];
}
