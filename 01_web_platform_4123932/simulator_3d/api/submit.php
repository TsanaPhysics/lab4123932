<?php
/**
 * 4123932-62 3D Virtual Lab — Student Roster & Submission API (CS2027 Pattern)
 */
require_once __DIR__ . '/config.php';

$method = isset($_SERVER['REQUEST_METHOD']) ? $_SERVER['REQUEST_METHOD'] : 'GET';

try {
    $pdo = get_pdo();

    if ($method === 'GET') {
        $action = isset($_GET['action']) ? trim((string)$_GET['action']) : '';
        if ($action === 'roster') {
            $students = $pdo->query("
                SELECT student_id, full_name, faculty, major, section, credits_info, gpa
                FROM lab_students
                ORDER BY CASE WHEN student_id = 'TEACHER01' THEN 1 ELSE 0 END, student_id ASC
            ")->fetchAll();
            json_response(array(
                'ok' => true,
                'db_engine' => db_driver($pdo),
                'students' => $students,
            ));
        }

        $studentId = isset($_GET['student_id']) ? trim((string)$_GET['student_id']) : '';
        if ($studentId === '') {
            json_response(array('ok' => false, 'error' => 'กรุณาระบุรหัสนักศึกษา'), 400);
        }

        $stuStmt = $pdo->prepare('SELECT student_id, full_name, faculty, major, section, credits_info, gpa FROM lab_students WHERE student_id = ?');
        $stuStmt->execute(array($studentId));
        $student = $stuStmt->fetch();

        $subStmt = $pdo->prepare('
            SELECT id, module_id, completed_count, total_modules, auto_score,
                   clo_json, student_note, teacher_score, teacher_feedback, status,
                   submitted_at, graded_at
            FROM lab_submissions
            WHERE student_id = ?
            ORDER BY submitted_at DESC, id DESC
            LIMIT 25
        ');
        $subStmt->execute(array($studentId));
        $submissions = $subStmt->fetchAll();

        foreach ($submissions as $i => $row) {
            $submissions[$i]['clo'] = !empty($row['clo_json']) ? json_decode($row['clo_json'], true) : null;
            unset($submissions[$i]['clo_json']);
        }

        json_response(array(
            'ok' => true,
            'db_engine' => db_driver($pdo),
            'student' => $student ? $student : null,
            'submissions' => $submissions,
        ));
    }

    if ($method === 'POST') {
        $body = get_json_body();
        $studentId = isset($body['student_id']) ? trim((string)$body['student_id']) : '';
        $fullName = isset($body['full_name']) ? trim((string)$body['full_name']) : '';
        $moduleId = isset($body['module_id']) ? trim((string)$body['module_id']) : 'all';
        $completedCount = isset($body['completed_count']) ? (int)$body['completed_count'] : 0;
        $totalModules = isset($body['total_modules']) ? (int)$body['total_modules'] : 6;
        $autoScore = isset($body['auto_score']) ? (float)$body['auto_score'] : 0.0;
        $studentNote = isset($body['student_note']) ? trim((string)$body['student_note']) : '';
        $clo = isset($body['clo']) ? $body['clo'] : array();
        $payload = isset($body['payload']) ? $body['payload'] : array();

        if ($studentId === '' || $fullName === '') {
            json_response(array('ok' => false, 'error' => 'กรุณาเลือกรายชื่อนักศึกษาก่อนส่งงาน'), 400);
        }

        // Ensure student exists in DB
        $chk = $pdo->prepare('SELECT 1 FROM lab_students WHERE student_id = ?');
        $chk->execute(array($studentId));
        if (!$chk->fetchColumn()) {
            $insStu = $pdo->prepare('INSERT INTO lab_students (student_id, full_name, section) VALUES (?, ?, ?)');
            $insStu->execute(array($studentId, $fullName, 'SEC 1'));
        }

        $stmt = $pdo->prepare('
            INSERT INTO lab_submissions (
                student_id, module_id, completed_count, total_modules,
                auto_score, clo_json, payload_json, student_note, status
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ');
        $stmt->execute(array(
            $studentId,
            $moduleId,
            $completedCount,
            $totalModules,
            round($autoScore, 2),
            json_encode($clo, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES),
            $studentNote,
            'submitted',
        ));

        json_response(array(
            'ok' => true,
            'submission_id' => (int)$pdo->lastInsertId(),
            'db_engine' => db_driver($pdo),
            'message' => 'บันทึกผลการฝึกปฏิบัติการ 3 มิติลงฐานข้อมูลสำเร็จ',
        ));
    }

    json_response(array('ok' => false, 'error' => 'Method not allowed'), 405);
} catch (Exception $e) {
    json_response(array('ok' => false, 'error' => $e->getMessage()), 500);
}
