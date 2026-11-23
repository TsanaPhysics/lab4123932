<?php
/**
 * 4123932-62 3D Virtual Lab — Teacher Grading & Roster Admin API (CS2027 Pattern)
 */
require_once __DIR__ . '/config.php';
session_start();

$action = isset($_GET['action']) ? (string)$_GET['action'] : (isset($_POST['action']) ? (string)$_POST['action'] : 'dashboard');

function is_teacher_auth()
{
    if (!empty($_SESSION['lab4123932_teacher_auth'])) {
        return true;
    }
    $pin = isset($_SERVER['HTTP_X_TEACHER_PIN']) ? (string)$_SERVER['HTTP_X_TEACHER_PIN'] : '';
    return $pin !== '' && hash_equals(LAB_TEACHER_PIN, $pin);
}

try {
    if ($action === 'login') {
        $body = get_json_body();
        $pin = isset($body['pin']) ? trim((string)$body['pin']) : '';
        if ($pin === '' || !hash_equals(LAB_TEACHER_PIN, $pin)) {
            json_response(array('ok' => false, 'error' => 'รหัสผ่านอาจารย์ไม่ถูกต้อง'), 401);
        }
        $_SESSION['lab4123932_teacher_auth'] = true;
        json_response(array('ok' => true));
    }

    if ($action === 'logout') {
        $_SESSION['lab4123932_teacher_auth'] = false;
        session_destroy();
        json_response(array('ok' => true));
    }

    if ($action === 'check') {
        json_response(array('ok' => true, 'authenticated' => is_teacher_auth()));
    }

    if (!is_teacher_auth()) {
        json_response(array('ok' => false, 'error' => 'กรุณาเข้าสู่ระบบอาจารย์ก่อน'), 401);
    }

    $pdo = get_pdo();

    if ($action === 'dashboard') {
        $roster = $pdo->query("
            SELECT st.student_id, st.full_name, st.faculty, st.major, st.section, st.credits_info, st.gpa,
                   COUNT(sub.id) AS submit_count,
                   MAX(sub.submitted_at) AS last_submitted_at,
                   (SELECT s2.id FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_sub_id,
                   (SELECT s2.status FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_status,
                   (SELECT COALESCE(s2.teacher_score, s2.auto_score) FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_score,
                   (SELECT s2.completed_count FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_completed,
                   (SELECT s2.student_note FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_note,
                   (SELECT s2.teacher_feedback FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_feedback
            FROM lab_students st
            LEFT JOIN lab_submissions sub ON sub.student_id = st.student_id
            WHERE st.student_id <> 'TEACHER01'
            GROUP BY st.student_id, st.full_name, st.faculty, st.major, st.section, st.credits_info, st.gpa
            ORDER BY st.student_id ASC
        ")->fetchAll();

        $totalStudents = count($roster);
        $submittedStudents = 0;
        $gradedStudents = 0;
        $scoreSum = 0;
        $scoreCount = 0;

        foreach ($roster as $r) {
            if ((int)$r['submit_count'] > 0) $submittedStudents++;
            if ($r['latest_status'] === 'graded') $gradedStudents++;
            if ($r['latest_score'] !== null) {
                $scoreSum += (float)$r['latest_score'];
                $scoreCount++;
            }
        }

        json_response(array(
            'ok' => true,
            'db_engine' => db_driver($pdo),
            'kpi' => array(
                'total_students' => $totalStudents,
                'submitted_students' => $submittedStudents,
                'graded_students' => $gradedStudents,
                'avg_score' => $scoreCount > 0 ? round($scoreSum / $scoreCount, 2) : 0,
            ),
            'roster' => $roster,
        ));
    }

    if ($action === 'grade' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $body = get_json_body();
        $subId = isset($body['submission_id']) ? (int)$body['submission_id'] : 0;
        $score = isset($body['teacher_score']) ? (float)$body['teacher_score'] : null;
        $feedback = isset($body['teacher_feedback']) ? trim((string)$body['teacher_feedback']) : '';
        $status = isset($body['status']) ? trim((string)$body['status']) : 'graded';

        if ($subId <= 0 || $score === null) {
            json_response(array('ok' => false, 'error' => 'ข้อมูลไม่ครบถ้วน'), 400);
        }

        $upd = $pdo->prepare('UPDATE lab_submissions SET teacher_score = ?, teacher_feedback = ?, status = ?, graded_at = ? WHERE id = ?');
        $upd->execute(array($score, $feedback, $status, date('Y-m-d H:i:s'), $subId));
        json_response(array('ok' => true));
    }

    if ($action === 'export_csv') {
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="4123932_lab_scores_2569.csv"');
        echo "\xEF\xBB\xBF";
        $out = fopen('php://output', 'w');
        fputcsv($out, array('รหัสนักศึกษา', 'ชื่อ-นามสกุล', 'สาขาวิชา', 'กลุ่มเรียน', 'เกรดเฉลี่ยเดิม', 'ส่งงาน(ครั้ง)', 'โมดูลที่ผ่าน', 'คะแนนล่าสุด', 'สถานะ', 'เวลาส่งล่าสุด'));

        $rows = $pdo->query("
            SELECT st.student_id, st.full_name, st.major, st.section, st.gpa,
                   COUNT(sub.id) AS submit_count,
                   (SELECT s2.completed_count FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_completed,
                   (SELECT COALESCE(s2.teacher_score, s2.auto_score) FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_score,
                   (SELECT s2.status FROM lab_submissions s2 WHERE s2.student_id = st.student_id ORDER BY s2.submitted_at DESC, s2.id DESC LIMIT 1) AS latest_status,
                   MAX(sub.submitted_at) AS last_submitted_at
            FROM lab_students st
            LEFT JOIN lab_submissions sub ON sub.student_id = st.student_id
            WHERE st.student_id <> 'TEACHER01'
            GROUP BY st.student_id
            ORDER BY st.student_id ASC
        ")->fetchAll();

        foreach ($rows as $r) {
            fputcsv($out, array(
                $r['student_id'], $r['full_name'], $r['major'], $r['section'], $r['gpa'],
                $r['submit_count'], $r['latest_completed'] !== null ? $r['latest_completed'] . '/10' : '0/10',
                $r['latest_score'] !== null ? $r['latest_score'] : '-',
                $r['latest_status'] ? $r['latest_status'] : 'ยังไม่ส่ง',
                $r['last_submitted_at'] ? $r['last_submitted_at'] : '-',
            ));
        }
        fclose($out);
        exit;
    }

    json_response(array('ok' => false, 'error' => 'Unknown action'), 400);
} catch (Exception $e) {
    json_response(array('ok' => false, 'error' => $e->getMessage()), 500);
}
