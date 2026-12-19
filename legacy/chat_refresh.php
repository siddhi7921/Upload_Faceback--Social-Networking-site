<?php
require __DIR__ . '/config.php';
requireLogin();

$chatStmt = db()->prepare('SELECT c.*, u.name FROM chat_messages c JOIN users u ON u.id = c.user_id WHERE c.room = :room ORDER BY c.id DESC LIMIT 20');
$chatStmt->execute([':room' => 'general']);
$messages = $chatStmt->fetchAll();

header('Content-Type: application/json');
echo json_encode(['messages' => array_reverse($messages)]);
