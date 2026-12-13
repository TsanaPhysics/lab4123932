<?php
/**
 * InterLab 2027 — Course 4123932 (2/2569, RBRU)
 * LMS & Admin REST API (JSON / PDO SQLite3)
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/ai_engine.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$input = ($method === 'POST') ? getRequestInput() : [];
$action = (string)($_GET['action'] ?? $input['action'] ?? '');

if ($action === '') {
    jsonResponse([
        'ok' => true,
        'service' => 'InterLab 2027 LMS API',
        'course' => getCourseMetadata(),
        'endpoints' => [
            'GET ?action=students',
            'GET ?action=lab_settings',
            'GET ?action=progress&student_id=...',
            'GET ?action=admin_overview&admin_key=...',
            'POST action=login',
            'POST action=submit_score',
            'POST action=submit_assignment',
            'POST action=admin_grade_assignment',
            'POST action=admin_save_pin',
            'POST action=admin_save_lab_setting',
        ],
    ]);
}

try {
    $pdo = getDB();

    switch ($action) {
        case 'students':
            handleGetStudents($pdo);
            break;

        case 'lab_settings':
            handleGetLabSettings($pdo);
            break;

        case 'progress':
            handleGetProgress($pdo);
            break;

        case 'login':
            requirePostMethod();
            handleLogin($pdo, $input);
            break;

        case 'submit_score':
            requirePostMethod();
            handleSubmitScore($pdo, $input);
            break;

        case 'submit_assignment':
            requirePostMethod();
            handleSubmitAssignment($pdo, $input);
            break;

        case 'admin_overview':
            requireAdminKey((string)($_GET['admin_key'] ?? $input['admin_key'] ?? ''));
            handleAdminOverview($pdo);
            break;

        case 'admin_grade_assignment':
            requirePostMethod();
            requireAdminKey((string)($input['admin_key'] ?? $_GET['admin_key'] ?? ''));
            handleAdminGradeAssignment($pdo, $input);
            break;

        case 'admin_save_pin':
            requirePostMethod();
            requireAdminKey((string)($input['admin_key'] ?? $_GET['admin_key'] ?? ''));
            handleAdminSavePin($pdo, $input);
            break;

        case 'admin_save_lab_setting':
            requirePostMethod();
            requireAdminKey((string)($input['admin_key'] ?? $_GET['admin_key'] ?? ''));
            handleAdminSaveLabSetting($pdo, $input);
            break;

        default:
            jsonResponse(['ok' => false, 'error' => 'ไม่รู้จักคำสั่ง action: ' . $action], 400);
    }
} catch (Throwable $e) {
    jsonResponse([
        'ok' => false,
        'error' => 'เกิดข้อผิดพลาดในระบบเซิร์ฟเวอร์',
        'detail' => $e->getMessage(),
    ], 500);
}

function verifyStudentPin(PDO $pdo, string $studentId, string $pin): array
{
    if ($studentId === '' || $pin === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุรหัสนักศึกษาและรหัส PIN 4 หลัก'], 400);
    }

    $stmt = $pdo->prepare("
        SELECT student_id, no, full_name, faculty, major, section, credits_info, gpa, pin, role
        FROM students
        WHERE student_id = ?
        LIMIT 1
    ");
    $stmt->execute([$studentId]);
    $student = $stmt->fetch();

    if (!$student) {
        jsonResponse(['ok' => false, 'error' => 'ไม่พบรหัสนักศึกษาในรายวิชานี้'], 404);
    }

    if (!hash_equals((string)$student['pin'], trim($pin))) {
        jsonResponse(['ok' => false, 'error' => 'รหัส PIN ไม่ถูกต้อง (ค่าเริ่มต้นคือเลขท้าย 4 ตัวของรหัสนักศึกษา)'], 401);
    }

    unset($student['pin']);
    return $student;
}

function handleGetStudents(PDO $pdo): void
{
    $stmt = $pdo->query("
        SELECT student_id, no, full_name, faculty, major, section, credits_info, gpa, role
        FROM students
        ORDER BY CASE WHEN role = 'teacher' THEN 1 ELSE 0 END, no ASC, student_id ASC
    ");
    $rows = $stmt->fetchAll();

    jsonResponse([
        'ok' => true,
        'course' => getCourseMetadata(),
        'count' => count($rows),
        'students' => $rows,
    ]);
}

function handleGetLabSettings(PDO $pdo): void
{
    $stmt = $pdo->query("
        SELECT module_id, title, is_open, due_date
        FROM lab_settings
        ORDER BY rowid ASC
    ");
    $rows = $stmt->fetchAll();
    foreach ($rows as &$r) {
        $r['is_open'] = (int)$r['is_open'];
    }

    jsonResponse([
        'ok' => true,
        'lab_settings' => $rows,
    ]);
}

function handleGetProgress(PDO $pdo): void
{
    $studentId = trim((string)($_GET['student_id'] ?? ''));
    if ($studentId === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุ student_id'], 400);
    }

    $stmt = $pdo->prepare("
        SELECT student_id, no, full_name, faculty, major, section, credits_info, gpa, role
        FROM students
        WHERE student_id = ?
        LIMIT 1
    ");
    $stmt->execute([$studentId]);
    $student = $stmt->fetch();

    if (!$student) {
        jsonResponse(['ok' => false, 'error' => 'ไม่พบรหัสนักศึกษา: ' . $studentId], 404);
    }

    $scoreStmt = $pdo->prepare("
        SELECT id, student_id, module_id, module_type, title, score, max_score, clo, payload_json, created_at
        FROM scores
        WHERE student_id = ?
        ORDER BY created_at DESC, id DESC
    ");
    $scoreStmt->execute([$studentId]);
    $scores = $scoreStmt->fetchAll();

    $asgStmt = $pdo->prepare("
        SELECT id, student_id, week, title, content, link, teacher_score, teacher_feedback, status, created_at
        FROM assignments
        WHERE student_id = ?
        ORDER BY week ASC, created_at DESC, id DESC
    ");
    $asgStmt->execute([$studentId]);
    $assignments = $asgStmt->fetchAll();

    $metrics = computeStudentMetrics($scores, $assignments);

    jsonResponse([
        'ok' => true,
        'course' => getCourseMetadata(),
        'student' => $student,
        'scores' => $scores,
        'assignments' => $assignments,
        'clo_progress' => $metrics['clo'],
        'tqf3_summary' => $metrics,
    ]);
}

function handleLogin(PDO $pdo, array $input): void
{
    $studentId = trim((string)($input['student_id'] ?? ''));
    $pin = trim((string)($input['pin'] ?? ''));
    $student = verifyStudentPin($pdo, $studentId, $pin);

    jsonResponse([
        'ok' => true,
        'message' => 'เข้าสู่ระบบสำเร็จ',
        'student' => $student,
    ]);
}

function handleSubmitScore(PDO $pdo, array $input): void
{
    $studentId = trim((string)($input['student_id'] ?? ''));
    $pin = trim((string)($input['pin'] ?? ''));
    $student = verifyStudentPin($pdo, $studentId, $pin);

    $moduleId = trim((string)($input['module_id'] ?? ''));
    $hybridCatalog = getHybridModuleCatalog();
    $hybridMeta = $hybridCatalog[$moduleId] ?? null;

    $moduleType = trim((string)($input['module_type'] ?? ''));
    if ($moduleType === '') {
        $moduleType = $hybridMeta ? $hybridMeta['module_type'] : 'lab';
    }
    $title = trim((string)($input['title'] ?? ''));
    if ($title === '') {
        $title = $hybridMeta ? $hybridMeta['title'] : $moduleId;
    }

    if ($moduleId === '' || strlen($moduleId) > 100) {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุ module_id ที่ถูกต้อง'], 400);
    }
    if (!isset($input['score']) || !is_numeric($input['score']) || !is_finite((float)$input['score'])) {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุคะแนน (score) เป็นตัวเลขที่ถูกต้อง'], 400);
    }
    $score = (float)$input['score'];

    $rawMax = $input['max_score'] ?? null;
    if ($rawMax === null || $rawMax === '') {
        $maxScore = 100.0;
    } elseif (!is_numeric($rawMax) || !is_finite((float)$rawMax) || (float)$rawMax <= 0.0) {
        jsonResponse(['ok' => false, 'error' => 'คะแนนเต็ม (max_score) ต้องเป็นตัวเลขมากกว่า 0'], 400);
    } else {
        $maxScore = (float)$rawMax;
    }

    if ($score < 0.0 || $score > $maxScore) {
        jsonResponse(['ok' => false, 'error' => 'คะแนนต้องอยู่ระหว่าง 0 ถึง ' . $maxScore], 400);
    }

    $cloInput = trim((string)($input['clo'] ?? ''));
    if ($cloInput === '' && $hybridMeta) {
        $cloInput = $hybridMeta['clo'];
    }
    $clo = implode(',', parseCloTags($cloInput !== '' ? $cloInput : 'CLO1'));

    // Check lab_settings.is_open (teachers bypass closed lock for testing)
    $lsStmt = $pdo->prepare("SELECT is_open, title, due_date FROM lab_settings WHERE module_id = ? LIMIT 1");
    $lsStmt->execute([$moduleId]);
    $labSetting = $lsStmt->fetch();
    if (!$labSetting && ($moduleType === 'lab_2d' || strpos($moduleId, 'lab2d_') === 0)) {
        $lsStmt->execute(['lab_2d_suite']);
        $labSetting = $lsStmt->fetch();
    }
    if ($labSetting && (int)$labSetting['is_open'] === 0 && ($student['role'] ?? 'student') !== 'teacher') {
        jsonResponse([
            'ok' => false,
            'error' => 'กิจกรรม "' . $labSetting['title'] . '" ปิดรับส่งแล้วโดยอาจารย์ผู้สอน',
        ], 403);
    }

    $payloadRaw = $input['payload'] ?? ($input['payload_json'] ?? '{}');
    if (is_array($payloadRaw) || is_object($payloadRaw)) {
        $payloadJson = json_encode($payloadRaw, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '{}';
    } else {
        $payloadJson = trim((string)$payloadRaw);
        if ($payloadJson === '') {
            $payloadJson = '{}';
        } else {
            json_decode($payloadJson, true);
            if (json_last_error() !== JSON_ERROR_NONE) {
                $payloadJson = json_encode(['raw' => $payloadJson], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES) ?: '{}';
            }
        }
    }

    // Transaction-safe upsert by (student_id, module_id)
    $pdo->beginTransaction();
    try {
        $existingStmt = $pdo->prepare("SELECT id FROM scores WHERE student_id = ? AND module_id = ? ORDER BY id DESC LIMIT 1");
        $existingStmt->execute([$studentId, $moduleId]);
        $existing = $existingStmt->fetch();

        if ($existing) {
            $upd = $pdo->prepare("
                UPDATE scores
                SET module_type = ?, title = ?, score = ?, max_score = ?, clo = ?, payload_json = ?, created_at = CURRENT_TIMESTAMP
                WHERE id = ?
            ");
            $upd->execute([$moduleType, $title, $score, $maxScore, $clo, $payloadJson, (int)$existing['id']]);
            $recordId = (int)$existing['id'];
        } else {
            $ins = $pdo->prepare("
                INSERT INTO scores (student_id, module_id, module_type, title, score, max_score, clo, payload_json)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ");
            $ins->execute([$studentId, $moduleId, $moduleType, $title, $score, $maxScore, $clo, $payloadJson]);
            $recordId = (int)$pdo->lastInsertId();
        }
        $pdo->commit();
    } catch (Throwable $e) {
        if ($pdo->inTransaction()) {
            $pdo->rollBack();
        }
        throw $e;
    }

    $pct = round(normalizeScorePercent($score, $maxScore), 2);

    jsonResponse([
        'ok' => true,
        'message' => 'บันทึกคะแนนสำเร็จ',
        'id' => $recordId,
        'student_id' => $studentId,
        'module_id' => $moduleId,
        'score' => $score,
        'max_score' => $maxScore,
        'percentage' => $pct,
        'passed' => $pct >= INTERLAB_PASS_CRITERION,
    ]);
}

function handleSubmitAssignment(PDO $pdo, array $input): void
{
    $studentId = trim((string)($input['student_id'] ?? ''));
    $pin = trim((string)($input['pin'] ?? ''));
    verifyStudentPin($pdo, $studentId, $pin);

    $week = isset($input['week']) ? (int)$input['week'] : 1;
    $title = trim((string)($input['title'] ?? ''));
    $content = trim((string)($input['content'] ?? ''));
    $link = trim((string)($input['link'] ?? ''));

    if ($week < 1 || $week > 15) {
        jsonResponse(['ok' => false, 'error' => 'สัปดาห์ต้องอยู่ระหว่าง 1 ถึง 15'], 400);
    }
    if ($title === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุชื่อชิ้นงานหรือโครงงาน'], 400);
    }
    if ($content === '' && $link === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณากรอกรายละเอียดชิ้นงานหรือแนบลิงก์เอกสาร'], 400);
    }
    if ($link !== '' && preg_match('/^\s*(javascript|data|vbscript):/i', $link)) {
        jsonResponse(['ok' => false, 'error' => 'รูปแบบลิงก์ไม่ปลอดภัย'], 400);
    }

    $stmt = $pdo->prepare("
        INSERT INTO assignments (student_id, week, title, content, link, status)
        VALUES (?, ?, ?, ?, ?, 'submitted')
    ");
    $stmt->execute([$studentId, $week, $title, $content, $link]);
    $newId = (int)$pdo->lastInsertId();

    // Autonomous AI Multi-Rubric Pre-Grading on Submission
    $aiEval = null;
    try {
        $aiEval = aiEvaluateAssignmentData([
            'week' => $week,
            'title' => $title,
            'content' => $content,
            'link' => $link,
        ]);
        aiPersistAssignmentEvaluation($pdo, $newId, $studentId, $aiEval);
    } catch (Throwable $ignored) {
        $aiEval = null;
    }

    $getStmt = $pdo->prepare("SELECT * FROM assignments WHERE id = ? LIMIT 1");
    $getStmt->execute([$newId]);
    $created = $getStmt->fetch();

    jsonResponse([
        'ok' => true,
        'message' => $aiEval ? 'ส่งชิ้นงานและตรวจประเมินอัตโนมัติด้วย AI เรียบร้อยแล้ว (' . $aiEval['score'] . '/100)' : 'ส่งชิ้นงานเรียบร้อยแล้ว',
        'assignment' => $created,
        'ai_evaluation' => $aiEval,
    ]);
}

function handleAdminOverview(PDO $pdo): void
{
    $students = $pdo->query("
        SELECT student_id, no, full_name, faculty, major, section, credits_info, gpa, pin, role
        FROM students
        ORDER BY CASE WHEN role = 'teacher' THEN 1 ELSE 0 END, no ASC, student_id ASC
    ")->fetchAll();

    $scores = $pdo->query("
        SELECT sc.*, st.full_name, st.no AS student_no
        FROM scores sc
        LEFT JOIN students st ON st.student_id = sc.student_id
        ORDER BY sc.created_at DESC, sc.id DESC
    ")->fetchAll();

    $assignments = $pdo->query("
        SELECT a.*, st.full_name, st.no AS student_no
        FROM assignments a
        LEFT JOIN students st ON st.student_id = a.student_id
        ORDER BY CASE WHEN a.status = 'submitted' THEN 0 ELSE 1 END, a.created_at DESC, a.id DESC
    ")->fetchAll();

    $labSettings = $pdo->query("
        SELECT module_id, title, is_open, due_date
        FROM lab_settings
        ORDER BY rowid ASC
    ")->fetchAll();
    foreach ($labSettings as &$ls) {
        $ls['is_open'] = (int)$ls['is_open'];
    }

    // Group scores & assignments by student_id
    $scoresByStudent = [];
    foreach ($scores as $sc) {
        $scoresByStudent[$sc['student_id']][] = $sc;
    }
    $asgByStudent = [];
    foreach ($assignments as $a) {
        $asgByStudent[$a['student_id']][] = $a;
    }

    $matrix = [];
    $enrolledScores = [];
    $evaluatedScores = [];
    $gradeDist8 = ['A' => 0, 'B+' => 0, 'B' => 0, 'C+' => 0, 'C' => 0, 'D+' => 0, 'D' => 0, 'F' => 0];
    $gradeDistAF = ['A' => 0, 'B' => 0, 'C' => 0, 'D' => 0, 'F' => 0];
    $cloCollector = ['CLO1' => [], 'CLO2' => [], 'CLO3' => [], 'CLO4' => []];
    $passedCount = 0;
    $nEnrolled = 0;
    $nEvaluated = 0;

    foreach ($students as $st) {
        $sid = $st['student_id'];
        $stScores = $scoresByStudent[$sid] ?? [];
        $stAsgs = $asgByStudent[$sid] ?? [];
        $metrics = computeStudentMetrics($stScores, $stAsgs);

        $row = array_merge($st, [
            'scores_count' => count($stScores),
            'assignments_count' => count($stAsgs),
            'scores' => $stScores,
            'assignments' => $stAsgs,
            'metrics' => $metrics,
        ]);
        $matrix[] = $row;

        // TQF5 statistics count only the 20 enrolled students (exclude TEACHER01)
        if (($st['role'] ?? 'student') === 'student') {
            $nEnrolled++;
            $enrolledScores[] = $metrics['total_score'];

            if ($metrics['has_activity']) {
                $nEvaluated++;
                $evaluatedScores[] = $metrics['total_score'];
                if ($metrics['passed']) {
                    $passedCount++;
                }
                $g = $metrics['grade'];
                if (isset($gradeDist8[$g])) {
                    $gradeDist8[$g]++;
                }
                $baseG = substr($g, 0, 1);
                if (isset($gradeDistAF[$baseG])) {
                    $gradeDistAF[$baseG]++;
                }
                foreach (['CLO1', 'CLO2', 'CLO3', 'CLO4'] as $ck) {
                    if ($metrics['clo'][$ck]['average'] !== null) {
                        $cloCollector[$ck][] = (float)$metrics['clo'][$ck]['average'];
                    }
                }
            }
        }
    }

    $statSet = count($evaluatedScores) > 0 ? $evaluatedScores : $enrolledScores;
    $mean = count($statSet) > 0 ? array_sum($statSet) / count($statSet) : 0.0;
    $variance = 0.0;
    if (count($statSet) > 1) {
        foreach ($statSet as $val) {
            $variance += pow($val - $mean, 2);
        }
        $variance /= (count($statSet) - 1);
    }
    $sd = sqrt($variance);

    $cloAverages = [];
    foreach ($cloCollector as $ck => $vals) {
        $cloAverages[$ck] = count($vals) > 0 ? round(array_sum($vals) / count($vals), 2) : 0.0;
    }

    $passRate = $nEnrolled > 0 ? round(($passedCount / $nEnrolled) * 100.0, 2) : 0.0;
    $passRateEvaluated = $nEvaluated > 0 ? round(($passedCount / $nEvaluated) * 100.0, 2) : 0.0;

    $pendingAssignments = 0;
    foreach ($assignments as $a) {
        if (($a['status'] ?? '') !== 'graded') {
            $pendingAssignments++;
        }
    }

    jsonResponse([
        'ok' => true,
        'course' => getCourseMetadata(),
        'students' => $matrix,
        'scores' => $scores,
        'assignments' => $assignments,
        'lab_settings' => $labSettings,
        'tqf5' => [
            'n_enrolled' => $nEnrolled,
            'n_evaluated' => $nEvaluated,
            'mean' => round($mean, 2),
            'sd' => round($sd, 2),
            'min' => count($statSet) > 0 ? round(min($statSet), 2) : 0.0,
            'max' => count($statSet) > 0 ? round(max($statSet), 2) : 0.0,
            'pass_criterion' => INTERLAB_PASS_CRITERION,
            'passed_count' => $passedCount,
            'pass_rate' => $passRate,
            'pass_rate_evaluated' => $passRateEvaluated,
            'pending_assignments' => $pendingAssignments,
            'grade_distribution' => $gradeDist8,
            'grade_af' => $gradeDistAF,
            'clo_averages' => $cloAverages,
        ],
    ]);
}

function handleAdminGradeAssignment(PDO $pdo, array $input): void
{
    $assignmentId = (int)($input['assignment_id'] ?? $input['id'] ?? 0);
    if ($assignmentId <= 0) {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุ assignment_id'], 400);
    }

    $rawScore = $input['teacher_score'] ?? null;
    $score = null;
    if ($rawScore !== null && $rawScore !== '') {
        if (!is_numeric($rawScore) || !is_finite((float)$rawScore)) {
            jsonResponse(['ok' => false, 'error' => 'คะแนนต้องเป็นตัวเลขที่ถูกต้อง'], 400);
        }
        $score = (float)$rawScore;
        if ($score < 0.0 || $score > 100.0) {
            jsonResponse(['ok' => false, 'error' => 'คะแนนต้องอยู่ระหว่าง 0 ถึง 100'], 400);
        }
    }

    $feedback = trim((string)($input['teacher_feedback'] ?? ''));
    $status = trim((string)($input['status'] ?? 'graded'));
    if (!in_array($status, ['submitted', 'graded', 'revision'], true)) {
        $status = 'graded';
    }

    $stmt = $pdo->prepare("
        UPDATE assignments
        SET teacher_score = ?, teacher_feedback = ?, status = ?
        WHERE id = ?
    ");
    $stmt->execute([$score, $feedback, $status, $assignmentId]);

    if ($stmt->rowCount() === 0) {
        $chk = $pdo->prepare("SELECT 1 FROM assignments WHERE id = ?");
        $chk->execute([$assignmentId]);
        if (!$chk->fetch()) {
            jsonResponse(['ok' => false, 'error' => 'ไม่พบใบงานที่ระบุ'], 404);
        }
    }

    jsonResponse([
        'ok' => true,
        'message' => 'บันทึกคะแนนและข้อเสนอแนะเรียบร้อยแล้ว',
        'assignment_id' => $assignmentId,
        'teacher_score' => $score,
        'status' => $status,
    ]);
}

function handleAdminSavePin(PDO $pdo, array $input): void
{
    $studentId = trim((string)($input['student_id'] ?? ''));
    $pin = trim((string)($input['pin'] ?? ''));

    if ($studentId === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุ student_id'], 400);
    }
    if (!preg_match('/^\d{4}$/', $pin)) {
        jsonResponse(['ok' => false, 'error' => 'รหัส PIN ต้องเป็นตัวเลข 4 หลักเท่านั้น'], 400);
    }

    $stmt = $pdo->prepare("UPDATE students SET pin = ? WHERE student_id = ?");
    $stmt->execute([$pin, $studentId]);

    if ($stmt->rowCount() === 0) {
        // Check if student exists (in case PIN was unchanged)
        $chk = $pdo->prepare("SELECT 1 FROM students WHERE student_id = ?");
        $chk->execute([$studentId]);
        if (!$chk->fetch()) {
            jsonResponse(['ok' => false, 'error' => 'ไม่พบรหัสนักศึกษา: ' . $studentId], 404);
        }
    }

    jsonResponse([
        'ok' => true,
        'message' => 'อัปเดตรหัส PIN ของ ' . $studentId . ' เรียบร้อยแล้ว',
        'student_id' => $studentId,
    ]);
}

function handleAdminSaveLabSetting(PDO $pdo, array $input): void
{
    $moduleId = trim((string)($input['module_id'] ?? ''));
    $title = trim((string)($input['title'] ?? ''));
    $isOpen = isset($input['is_open']) ? ((int)$input['is_open'] ? 1 : 0) : 1;
    $dueDate = trim((string)($input['due_date'] ?? ''));

    if ($moduleId === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุ module_id'], 400);
    }
    if ($title === '') {
        $title = $moduleId;
    }

    $stmt = $pdo->prepare("
        INSERT INTO lab_settings (module_id, title, is_open, due_date)
        VALUES (?, ?, ?, ?)
        ON CONFLICT(module_id) DO UPDATE SET
            title = excluded.title,
            is_open = excluded.is_open,
            due_date = excluded.due_date
    ");
    $stmt->execute([$moduleId, $title, $isOpen, $dueDate]);

    jsonResponse([
        'ok' => true,
        'message' => 'บันทึกการตั้งค่าแล็บเรียบร้อยแล้ว',
        'lab_setting' => [
            'module_id' => $moduleId,
            'title' => $title,
            'is_open' => $isOpen,
            'due_date' => $dueDate,
        ],
    ]);
}
