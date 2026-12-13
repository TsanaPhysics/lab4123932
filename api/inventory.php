<?php
/**
 * InterLab 2027 — Course 4123932 (2/2569, RBRU)
 * Lab Equipment & Chemical Inventory CMS REST API (JSON / PDO SQLite3)
 */

declare(strict_types=1);

require_once __DIR__ . '/config.php';

sendCorsHeaders();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$input = ($method === 'POST') ? getRequestInput() : [];
$action = (string)($_GET['action'] ?? $input['action'] ?? 'list');

try {
    $pdo = getDB();

    switch ($action) {
        case 'list':
            handleListInventory($pdo);
            break;

        case 'save':
            requirePostMethod();
            requireAdminKey((string)($input['admin_key'] ?? $_GET['admin_key'] ?? ''));
            handleSaveInventory($pdo, $input);
            break;

        case 'delete':
            requirePostMethod();
            requireAdminKey((string)($input['admin_key'] ?? $_GET['admin_key'] ?? ''));
            handleDeleteInventory($pdo, $input);
            break;

        default:
            jsonResponse(['ok' => false, 'error' => 'ไม่รู้จักคำสั่ง action: ' . $action], 400);
    }
} catch (Throwable $e) {
    jsonResponse([
        'ok' => false,
        'error' => 'เกิดข้อผิดพลาดในระบบคลังอุปกรณ์และสารเคมี',
        'detail' => $e->getMessage(),
    ], 500);
}

function handleListInventory(PDO $pdo): void
{
    $category = trim((string)($_GET['category'] ?? ''));
    $status = trim((string)($_GET['status'] ?? ''));
    $q = trim((string)($_GET['q'] ?? ''));

    $sql = "SELECT id, code, name, category, hazard_ghs, location, quantity, unit, status, updated_at FROM lab_inventory WHERE 1=1";
    $params = [];

    if ($category !== '' && in_array($category, ['bio', 'chem', 'physics', 'safety'], true)) {
        $sql .= " AND category = ?";
        $params[] = $category;
    }
    if ($status !== '' && in_array($status, ['normal', 'low', 'maintenance'], true)) {
        $sql .= " AND status = ?";
        $params[] = $status;
    }
    if ($q !== '') {
        $sql .= " AND (code LIKE ? OR name LIKE ? OR hazard_ghs LIKE ? OR location LIKE ?)";
        $like = '%' . $q . '%';
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
        $params[] = $like;
    }

    $sql .= " ORDER BY category ASC, code ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $items = $stmt->fetchAll();

    // Summary over entire inventory
    $all = $pdo->query("SELECT category, status FROM lab_inventory")->fetchAll();
    $summary = [
        'total' => count($all),
        'normal' => 0,
        'low' => 0,
        'maintenance' => 0,
        'by_category' => [
            'bio' => 0,
            'chem' => 0,
            'physics' => 0,
            'safety' => 0,
        ],
    ];
    foreach ($all as $r) {
        if (isset($summary[$r['status']])) {
            $summary[$r['status']]++;
        }
        if (isset($summary['by_category'][$r['category']])) {
            $summary['by_category'][$r['category']]++;
        }
    }

    jsonResponse([
        'ok' => true,
        'items' => $items,
        'summary' => $summary,
    ]);
}

function handleSaveInventory(PDO $pdo, array $input): void
{
    $id = isset($input['id']) && $input['id'] !== '' ? (int)$input['id'] : 0;
    $code = strtoupper(trim((string)($input['code'] ?? '')));
    $name = trim((string)($input['name'] ?? ''));
    $category = strtolower(trim((string)($input['category'] ?? 'bio')));
    $hazardGhs = trim((string)($input['hazard_ghs'] ?? 'ไม่มีสัญลักษณ์อันตราย'));
    $location = trim((string)($input['location'] ?? 'ห้อง 9210'));
    $rawQty = $input['quantity'] ?? 0;
    $unit = trim((string)($input['unit'] ?? 'ชิ้น'));
    $status = strtolower(trim((string)($input['status'] ?? 'normal')));

    if ($code === '' || $name === '') {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุรหัสครุภัณฑ์/สารเคมี และชื่อรายการ'], 400);
    }
    if (!in_array($category, ['bio', 'chem', 'physics', 'safety'], true)) {
        jsonResponse(['ok' => false, 'error' => 'หมวดหมู่ต้องเป็น bio, chem, physics หรือ safety'], 400);
    }
    if (!in_array($status, ['normal', 'low', 'maintenance'], true)) {
        jsonResponse(['ok' => false, 'error' => 'สถานะต้องเป็น normal, low หรือ maintenance'], 400);
    }
    if ($rawQty === '' || $rawQty === null) {
        $quantity = 0.0;
    } elseif (!is_numeric($rawQty) || !is_finite((float)$rawQty) || (float)$rawQty < 0.0) {
        jsonResponse(['ok' => false, 'error' => 'จำนวนต้องเป็นตัวเลขที่ไม่ติดลบ'], 400);
    } else {
        $quantity = (float)$rawQty;
    }
    if ($hazardGhs === '') {
        $hazardGhs = 'ไม่มีสัญลักษณ์อันตราย';
    }
    if ($location === '') {
        $location = 'ห้อง 9210';
    }
    if ($unit === '') {
        $unit = 'ชิ้น';
    }

    // Check duplicate code cleanly before insert/update
    $dupStmt = $pdo->prepare("SELECT id FROM lab_inventory WHERE code = ? AND id != ? LIMIT 1");
    $dupStmt->execute([$code, $id]);
    if ($dupStmt->fetch()) {
        jsonResponse(['ok' => false, 'error' => 'รหัสครุภัณฑ์/สารเคมี "' . $code . '" มีอยู่ในระบบแล้ว'], 409);
    }

    if ($id > 0) {
        $existStmt = $pdo->prepare("SELECT id FROM lab_inventory WHERE id = ? LIMIT 1");
        $existStmt->execute([$id]);
        if (!$existStmt->fetch()) {
            jsonResponse(['ok' => false, 'error' => 'ไม่พบรายการที่ต้องการแก้ไข'], 404);
        }
        $stmt = $pdo->prepare("
            UPDATE lab_inventory
            SET code = ?, name = ?, category = ?, hazard_ghs = ?, location = ?, quantity = ?, unit = ?, status = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        ");
        $stmt->execute([$code, $name, $category, $hazardGhs, $location, $quantity, $unit, $status, $id]);
        $savedId = $id;
        $msg = 'อัปเดตรายการในคลังเรียบร้อยแล้ว';
    } else {
        $stmt = $pdo->prepare("
            INSERT INTO lab_inventory (code, name, category, hazard_ghs, location, quantity, unit, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ");
        $stmt->execute([$code, $name, $category, $hazardGhs, $location, $quantity, $unit, $status]);
        $savedId = (int)$pdo->lastInsertId();
        $msg = 'เพิ่มรายการใหม่ในคลังเรียบร้อยแล้ว';
    }

    $getStmt = $pdo->prepare("SELECT * FROM lab_inventory WHERE id = ? LIMIT 1");
    $getStmt->execute([$savedId]);
    $item = $getStmt->fetch();

    jsonResponse([
        'ok' => true,
        'message' => $msg,
        'item' => $item,
    ]);
}

function handleDeleteInventory(PDO $pdo, array $input): void
{
    $id = isset($input['id']) ? (int)$input['id'] : 0;
    if ($id <= 0) {
        jsonResponse(['ok' => false, 'error' => 'กรุณาระบุ id รายการที่ต้องการลบ'], 400);
    }

    $stmt = $pdo->prepare("DELETE FROM lab_inventory WHERE id = ?");
    $stmt->execute([$id]);

    if ($stmt->rowCount() === 0) {
        jsonResponse(['ok' => false, 'error' => 'ไม่พบรายการที่ต้องการลบ'], 404);
    }

    jsonResponse([
        'ok' => true,
        'message' => 'ลบรายการออกจากคลังเรียบร้อยแล้ว',
        'id' => $id,
    ]);
}
