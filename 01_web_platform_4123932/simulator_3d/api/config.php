<?php
/**
 * 4123932-62 3D Virtual Lab — Dual-Engine Database Configuration (CS2027 Pattern)
 * รองรับ MySQL (XAMPP / Server) พร้อม SQLite Fallback อัตโนมัติ และ Auto-Seed นักศึกษา 20 คน
 */

define('LAB_TEACHER_PIN', 'physicss');

function is_university_server()
{
    $host = isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : '';
    return strpos($host, 'rbru.ac.th') !== false;
}

function json_response($data, $status = 200)
{
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Cache-Control: no-store, no-cache, must-revalidate');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function get_json_body()
{
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return array();
    }
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : array();
}

function db_driver($pdo)
{
    try {
        return strtolower((string)$pdo->getAttribute(PDO::ATTR_DRIVER_NAME));
    } catch (Exception $e) {
        return 'sqlite';
    }
}

function get_pdo()
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $options = array(
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    );

    // RBRU University Server (chewa.rbru.ac.th) Auto-Detection
    if (is_university_server()) {
        try {
            $dsn = 'mysql:host=localhost;dbname=chewa;charset=utf8mb4';
            $pdo = new PDO($dsn, 'chewa', 'PhysiK66', $options);
            ensure_schema($pdo);
            return $pdo;
        } catch (PDOException $e) {
            // Fall through to SQLite local database if MySQL credentials differ
        }
    }

    $db = 'lab4123932_db';
    $user = 'root';
    $pass = '';
    $xamppSock = '/Applications/XAMPP/xamppfiles/var/mysql/mysql.sock';

    $attempts = array();
    if (@file_exists($xamppSock)) {
        $attempts[] = array(
            'dsn' => sprintf('mysql:unix_socket=%s;dbname=%s;charset=utf8mb4', $xamppSock, $db),
            'rootDsn' => sprintf('mysql:unix_socket=%s;charset=utf8mb4', $xamppSock),
        );
    }
    $attempts[] = array(
        'dsn' => sprintf('mysql:host=127.0.0.1;dbname=%s;charset=utf8mb4', $db),
        'rootDsn' => 'mysql:host=127.0.0.1;charset=utf8mb4',
    );

    foreach ($attempts as $att) {
        try {
            $pdo = new PDO($att['dsn'], $user, $pass, $options);
            ensure_schema($pdo);
            return $pdo;
        } catch (PDOException $e) {
            if ((int)$e->getCode() === 1049 || strpos($e->getMessage(), 'Unknown database') !== false) {
                try {
                    $rootPdo = new PDO($att['rootDsn'], $user, $pass, $options);
                    $rootPdo->exec('CREATE DATABASE IF NOT EXISTS `' . $db . '` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
                    $pdo = new PDO($att['dsn'], $user, $pass, $options);
                    ensure_schema($pdo);
                    return $pdo;
                } catch (PDOException $inner) {
                    // Fallback to next attempt or SQLite
                }
            }
        }
    }

    // Automatic SQLite Fallback (CS2027 standard)
    $dataDir = dirname(__DIR__) . '/data';
    if (!is_dir($dataDir)) {
        @mkdir($dataDir, 0775, true);
    }
    $sqlitePath = $dataDir . '/lab4123932_local.sqlite';
    $pdo = new PDO('sqlite:' . $sqlitePath, null, null, $options);
    $pdo->exec('PRAGMA foreign_keys = ON');
    $pdo->exec('PRAGMA busy_timeout = 5000');
    ensure_schema($pdo);
    return $pdo;
}

function ensure_schema($pdo)
{
    static $done = false;
    if ($done) {
        return;
    }
    $driver = db_driver($pdo);

    if ($driver === 'sqlite') {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS lab_students (
                student_id TEXT PRIMARY KEY,
                full_name TEXT NOT NULL,
                faculty TEXT NOT NULL DEFAULT 'ครุศาสตร์',
                major TEXT NOT NULL DEFAULT 'วิทยาศาสตร์ทั่วไป',
                section TEXT NOT NULL DEFAULT 'SEC 1',
                credits_info TEXT NOT NULL DEFAULT '',
                gpa REAL DEFAULT NULL,
                updated_at TEXT DEFAULT CURRENT_TIMESTAMP
            )
        ");
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS lab_submissions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                student_id TEXT NOT NULL,
                module_id TEXT NOT NULL DEFAULT 'all',
                completed_count INTEGER NOT NULL DEFAULT 0,
                total_modules INTEGER NOT NULL DEFAULT 6,
                auto_score REAL NOT NULL DEFAULT 0,
                clo_json TEXT,
                payload_json TEXT,
                student_note TEXT DEFAULT '',
                teacher_score REAL DEFAULT NULL,
                teacher_feedback TEXT DEFAULT NULL,
                status TEXT NOT NULL DEFAULT 'submitted',
                submitted_at TEXT DEFAULT CURRENT_TIMESTAMP,
                graded_at TEXT DEFAULT NULL,
                FOREIGN KEY (student_id) REFERENCES lab_students(student_id)
            )
        ");
    } else {
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS lab_students (
                student_id VARCHAR(32) NOT NULL PRIMARY KEY,
                full_name VARCHAR(120) NOT NULL,
                faculty VARCHAR(80) NOT NULL DEFAULT 'ครุศาสตร์',
                major VARCHAR(80) NOT NULL DEFAULT 'วิทยาศาสตร์ทั่วไป',
                section VARCHAR(32) NOT NULL DEFAULT 'SEC 1',
                credits_info VARCHAR(32) NOT NULL DEFAULT '',
                gpa DECIMAL(4,2) DEFAULT NULL,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
        $pdo->exec("
            CREATE TABLE IF NOT EXISTS lab_submissions (
                id INT AUTO_INCREMENT PRIMARY KEY,
                student_id VARCHAR(32) NOT NULL,
                module_id VARCHAR(64) NOT NULL DEFAULT 'all',
                completed_count INT NOT NULL DEFAULT 0,
                total_modules INT NOT NULL DEFAULT 6,
                auto_score DECIMAL(5,2) NOT NULL DEFAULT 0,
                clo_json LONGTEXT,
                payload_json LONGTEXT,
                student_note TEXT,
                teacher_score DECIMAL(5,2) DEFAULT NULL,
                teacher_feedback TEXT,
                status VARCHAR(24) NOT NULL DEFAULT 'submitted',
                submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                graded_at DATETIME DEFAULT NULL,
                INDEX idx_student (student_id),
                FOREIGN KEY (student_id) REFERENCES lab_students(student_id)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
        ");
    }

    seed_default_students($pdo);
    $done = true;
}

function seed_default_students($pdo)
{
    $count = (int)$pdo->query('SELECT COUNT(*) FROM lab_students')->fetchColumn();
    if ($count >= 25) {
        return;
    }

    $jsonPath = dirname(__DIR__) . '/data/students.json';
    if (!file_exists($jsonPath)) {
        return;
    }
    $raw = json_decode(file_get_contents($jsonPath), true);
    if (!is_array($raw) || empty($raw['students'])) {
        return;
    }

    $driver = db_driver($pdo);
    $sql = ($driver === 'sqlite')
        ? 'INSERT OR REPLACE INTO lab_students (student_id, full_name, faculty, major, section, credits_info, gpa) VALUES (?, ?, ?, ?, ?, ?, ?)'
        : 'INSERT INTO lab_students (student_id, full_name, faculty, major, section, credits_info, gpa) VALUES (?, ?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE full_name=VALUES(full_name), major=VALUES(major), section=VALUES(section), credits_info=VALUES(credits_info), gpa=VALUES(gpa)';

    $stmt = $pdo->prepare($sql);
    foreach ($raw['students'] as $st) {
        $stmt->execute(array(
            $st['student_id'],
            $st['full_name'],
            isset($st['faculty']) ? $st['faculty'] : 'ครุศาสตร์',
            isset($st['major']) ? $st['major'] : 'วิทยาศาสตร์ทั่วไป',
            isset($st['section']) ? $st['section'] : 'SEC 1',
            isset($st['credits_info']) ? $st['credits_info'] : '',
            isset($st['gpa']) ? $st['gpa'] : null,
        ));
    }
}
