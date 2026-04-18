<?php
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

require __DIR__ . '/db.php';

$method = $_SERVER['REQUEST_METHOD'];
$uri    = isset($_GET['path']) ? trim($_GET['path'], '/') : '';
$path   = empty($uri) ? [] : explode('/', $uri);

if (isset($_GET['debug'])) {
    echo json_encode(['method' => $method, 'raw' => $uri, 'path' => $path, 'count' => count($path)]);
    exit;
}

// GET stores
if ($method === 'GET' && count($path) === 1 && $path[0] === 'stores') {
    $stmt = $db->query("SELECT * FROM stores ORDER BY name ASC");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit;
}
// POST stores
if ($method === 'POST' && count($path) === 1 && $path[0] === 'stores') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['name'])) { http_response_code(400); echo json_encode(['error'=>'Name required']); exit; }
    try {
        $stmt = $db->prepare("INSERT INTO stores (name) VALUES (?)");
        $stmt->execute([trim($data['name'])]);
        $id = $db->lastInsertId();
        echo json_encode($db->query("SELECT * FROM stores WHERE id=$id")->fetch(PDO::FETCH_ASSOC));
    } catch (PDOException $e) { http_response_code(409); echo json_encode(['error'=>'Name exists']); }
    exit;
}
// DELETE stores/{id}
if ($method === 'DELETE' && count($path) === 2 && $path[0] === 'stores') {
    $db->prepare("DELETE FROM stores WHERE id=?")->execute([$path[1]]);
    echo json_encode(['message'=>'Store deleted']);
    exit;
}
// GET stores/{id}/items
if ($method === 'GET' && count($path) === 3 && $path[0] === 'stores' && $path[2] === 'items') {
    $stmt = $db->prepare("SELECT * FROM items WHERE store_id=? ORDER BY checked ASC, created_at ASC");
    $stmt->execute([$path[1]]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit;
}
// POST stores/{id}/items
if ($method === 'POST' && count($path) === 3 && $path[0] === 'stores' && $path[2] === 'items') {
    $data = json_decode(file_get_contents('php://input'), true);
    if (empty($data['name'])) { http_response_code(400); echo json_encode(['error'=>'Name required']); exit; }
    $qty = isset($data['quantity']) ? intval($data['quantity']) : 1;
    $stmt = $db->prepare("INSERT INTO items (store_id, name, quantity) VALUES (?,?,?)");
    $stmt->execute([$path[1], trim($data['name']), max(1,$qty)]);
    $id = $db->lastInsertId();
    echo json_encode($db->query("SELECT * FROM items WHERE id=$id")->fetch(PDO::FETCH_ASSOC));
    exit;
}
// DELETE items/{id}
if ($method === 'DELETE' && count($path) === 2 && $path[0] === 'items') {
    $db->prepare("DELETE FROM items WHERE id=?")->execute([$path[1]]);
    echo json_encode(['message'=>'Item deleted']);
    exit;
}
// PUT items/{id}
if ($method === 'PUT' && count($path) === 2 && $path[0] === 'items') {
    $data = json_decode(file_get_contents('php://input'), true);
    $db->prepare("UPDATE items SET name=?,quantity=?,checked=? WHERE id=?")->execute([
        $data['name'], intval($data['quantity']),
        isset($data['checked']) && $data['checked'] ? 1 : 0,
        $path[1]
    ]);
    echo json_encode($db->query("SELECT * FROM items WHERE id={$path[1]}")->fetch(PDO::FETCH_ASSOC));
    exit;
}

http_response_code(404);
echo json_encode(['error'=>'Route not matched','method'=>$method,'path'=>$path,'count'=>count($path)]);
?>