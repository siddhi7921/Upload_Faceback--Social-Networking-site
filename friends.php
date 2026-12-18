<?php
require __DIR__ . '/config.php';
requireLogin();

$user = currentUser();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';

    if ($action === 'send_request') {
        $friendId = (int)($_POST['friend_id'] ?? 0);
        if ($friendId > 0 && $friendId !== (int)$user['id']) {
            $existing = db()->prepare('SELECT id FROM friend_requests WHERE from_user_id = :from AND to_user_id = :to LIMIT 1');
            $existing->execute([':from' => $user['id'], ':to' => $friendId]);

            if ($existing->fetch()) {
                $stmt = db()->prepare('UPDATE friend_requests SET status = "pending", created_at = NOW() WHERE from_user_id = :from AND to_user_id = :to');
                $stmt->execute([':from' => $user['id'], ':to' => $friendId]);
            } else {
                $stmt = db()->prepare('INSERT INTO friend_requests (from_user_id, to_user_id, status, created_at) VALUES (:from, :to, "pending", NOW())');
                $stmt->execute([':from' => $user['id'], ':to' => $friendId]);
            }

            flash('success', 'Friend request sent.');
        }
    }

    if ($action === 'respond_request') {
        $requestId = (int)($_POST['request_id'] ?? 0);
        $response = $_POST['response'] ?? 'rejected';
        $stmt = db()->prepare('UPDATE friend_requests SET status = :status WHERE id = :id AND to_user_id = :to_user');
        $stmt->execute([
            ':status' => in_array($response, ['accepted', 'rejected'], true) ? $response : 'rejected',
            ':id' => $requestId,
            ':to_user' => $user['id']
        ]);
        flash('success', $response === 'accepted' ? 'Friend request accepted.' : 'Friend request rejected.');
    }

    redirect('friends.php');
}

$usersStmt = db()->prepare('SELECT id, name, profile_image FROM users WHERE id != :uid ORDER BY id');
$usersStmt->execute([':uid' => $user['id']]);
$users = $usersStmt->fetchAll();

$pendingRequestsStmt = db()->prepare('SELECT fr.id, fr.status, u.name AS sender_name FROM friend_requests fr JOIN users u ON u.id = fr.from_user_id WHERE fr.to_user_id = :uid AND fr.status = "pending" ORDER BY fr.id DESC');
$pendingRequestsStmt->execute([':uid' => $user['id']]);
$pendingRequests = $pendingRequestsStmt->fetchAll();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Faceback Friends</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="card friends-card">
    <h2>Find Friends</h2>
    <?php $msg = flashMessage('success'); if ($msg): ?><p style="color:green"><?= safeText($msg) ?></p><?php endif; ?>

    <div class="friends-list">
      <?php foreach ($users as $person): ?>
        <form class="friend-row" method="post">
          <input type="hidden" name="action" value="send_request" />
          <input type="hidden" name="friend_id" value="<?= (int)$person['id'] ?>" />
          <span><?= safeText($person['name']) ?></span>
          <button type="submit">Send Request</button>
        </form>
      <?php endforeach; ?>
    </div>

    <h3>Pending Requests</h3>
    <div class="friend-request-list">
      <?php foreach ($pendingRequests as $request): ?>
        <form class="friend-row" method="post">
          <input type="hidden" name="action" value="respond_request" />
          <input type="hidden" name="request_id" value="<?= (int)$request['id'] ?>" />
          <span><?= safeText($request['sender_name']) ?> wants to connect.</span>
          <div class="request-actions">
            <button type="submit" name="response" value="accepted">Accept</button>
            <button type="submit" name="response" value="rejected" class="secondary-btn">Reject</button>
          </div>
        </form>
      <?php endforeach; ?>
    </div>

    <p><a href="dashboard.php">Back to dashboard</a></p>
  </div>
</body>
</html>
