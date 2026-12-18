<?php
require __DIR__ . '/config.php';
requireLogin();

$user = currentUser();

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action'])) {
    $action = $_POST['action'];

    if ($action === 'create_post') {
        $text = trim($_POST['text'] ?? '');
        $img = '';

        if (!empty($_FILES['image']['name'])) {
            $tmp = $_FILES['image']['tmp_name'];
            $name = time() . '_' . basename($_FILES['image']['name']);
            move_uploaded_file($tmp, UPLOAD_DIR . $name);
            $img = 'uploads/' . $name;
        }

        if ($text || $img) {
            $stmt = db()->prepare('INSERT INTO posts (user_id, text, image_path, created_at) VALUES (:uid, :text, :image, NOW())');
            $stmt->execute([':uid' => $user['id'], ':text' => $text, ':image' => $img]);
            flash('success', 'Your post is live.');
        }
    }

    if ($action === 'friend_request') {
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

    if ($action === 'send_message') {
        $room = trim($_POST['room'] ?? 'general');
        $msg = trim($_POST['message'] ?? '');
        if ($msg !== '') {
            $stmt = db()->prepare('INSERT INTO chat_messages (user_id, room, message, created_at) VALUES (:uid, :room, :message, NOW())');
            $stmt->execute([':uid' => $user['id'], ':room' => $room, ':message' => $msg]);
            flash('success', 'Message sent to group chat.');
        }
    }

    redirect('dashboard.php');
}

$usersStmt = db()->query('SELECT id, name, profile_image FROM users ORDER BY id LIMIT 10');
$users = $usersStmt->fetchAll();

$postsStmt = db()->query('SELECT p.*, u.name, u.email, u.profile_image FROM posts p JOIN users u ON u.id = p.user_id ORDER BY p.id DESC LIMIT 20');
$posts = $postsStmt->fetchAll();

$chatStmt = db()->query('SELECT c.*, u.name FROM chat_messages c JOIN users u ON u.id = c.user_id ORDER BY c.id DESC LIMIT 20');
$chatMessages = $chatStmt->fetchAll();

$requestsStmt = db()->prepare('SELECT fr.*, u.name AS sender_name FROM friend_requests fr JOIN users u ON u.id = fr.from_user_id WHERE fr.to_user_id = :uid AND fr.status = "pending"');
$requestsStmt->execute([':uid' => $user['id']]);
$requests = $requestsStmt->fetchAll();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Faceback Dashboard</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <header class="topbar">
    <div class="brand"><span class="logo">f</span><span>Faceback</span></div>
    <div class="nav-actions">
      <a href="profile.php"><button>Profile</button></a>
      <a href="friends.php"><button>Friends</button></a>
      <a href="groupchat.php"><button>Group Chat</button></a>
      <a href="logout.php"><button>Logout</button></a>
    </div>
  </header>

  <main class="layout">
    <aside class="left-panel card">
      <div class="profile-card">
        <img src="<?= safeText($user['profile_image'] ?: 'profile-pic.jpg') ?>" alt="Profile" />
        <h2><?= safeText($user['name']) ?></h2>
        <p><?= safeText($user['email']) ?></p>
      </div>
      <div class="mini-section">
        <h3>Online Friends</h3>
        <ul>
          <?php foreach ($users as $person): ?>
            <li><?= safeText($person['name']) ?> <span>● online</span></li>
          <?php endforeach; ?>
        </ul>
      </div>
    </aside>

    <section class="center-panel">
      <div class="composer card">
        <h2>Update Status</h2>
        <?php $msg = flashMessage('success'); if ($msg): ?><p style="color:green"><?= safeText($msg) ?></p><?php endif; ?>
        <form method="post" enctype="multipart/form-data">
          <input type="hidden" name="action" value="create_post" />
          <textarea name="text" rows="4" placeholder="What's on your mind?" required></textarea>
          <div class="composer-actions">
            <label class="upload-btn">
              <input type="file" name="image" accept="image/*" />
              Upload image
            </label>
            <button type="submit">Post</button>
          </div>
        </form>
      </div>

      <div class="feed">
        <?php foreach ($posts as $post): ?>
          <article class="post">
            <div class="post-header">
              <img src="<?= safeText($post['profile_image'] ?: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80') ?>" alt="<?= safeText($post['name']) ?>" />
              <div>
                <strong><?= safeText($post['name']) ?></strong><br />
                <small><?= safeText($post['email']) ?></small>
              </div>
            </div>
            <div class="post-content">
              <p><?= safeText($post['text']) ?></p>
              <?php if ($post['image_path']): ?><img src="<?= safeText($post['image_path']) ?>" alt="Post image" /><?php endif; ?>
            </div>
          </article>
        <?php endforeach; ?>
      </div>
    </section>

    <aside class="right-panel card">
      <div class="mini-section">
        <h3>Friend Requests</h3>
        <ul>
          <?php foreach ($requests as $req): ?>
            <li><?= safeText($req['sender_name']) ?> wants to connect.</li>
          <?php endforeach; ?>
        </ul>
      </div>
      <div class="mini-section">
        <h3>Group Chat Preview</h3>
        <ul>
          <?php foreach ($chatMessages as $message): ?>
            <li><strong><?= safeText($message['name']) ?>:</strong> <?= safeText($message['message']) ?></li>
          <?php endforeach; ?>
        </ul>
      </div>
    </aside>
  </main>
</body>
</html>
