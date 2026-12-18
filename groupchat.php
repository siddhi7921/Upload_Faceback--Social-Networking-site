<?php
require __DIR__ . '/config.php';
requireLogin();

$user = currentUser();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $room = trim($_POST['room'] ?? 'general');
    $message = trim($_POST['message'] ?? '');

    if ($message !== '') {
        $stmt = db()->prepare('INSERT INTO chat_messages (user_id, room, message, created_at) VALUES (:uid, :room, :message, NOW())');
        $stmt->execute([':uid' => $user['id'], ':room' => $room, ':message' => $message]);
        flash('success', 'Chat sent.');
    }

    redirect('groupchat.php');
}

$chatStmt = db()->prepare('SELECT c.*, u.name FROM chat_messages c JOIN users u ON u.id = c.user_id WHERE c.room = :room ORDER BY c.id DESC LIMIT 20');
$chatStmt->execute([':room' => 'general']);
$messages = $chatStmt->fetchAll();
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Faceback Group Chat</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="card chat-card">
    <h2>Group Chat</h2>
    <?php $msg = flashMessage('success'); if ($msg): ?><p style="color:green"><?= safeText($msg) ?></p><?php endif; ?>
    <form method="post" class="chat-form">
      <input type="hidden" name="room" value="general" />
      <textarea name="message" rows="3" placeholder="Type your message..." required></textarea>
      <button type="submit">Send</button>
    </form>

    <div id="chatMessages" class="chat-messages">
      <?php foreach (array_reverse($messages) as $msg): ?><div class="chat-message"><strong><?= safeText($msg['name']) ?>:</strong> <?= safeText($msg['message']) ?></div><?php endforeach; ?>
    </div>

    <p><a href="dashboard.php">Back to dashboard</a></p>
  </div>

  <script>
    const chatMessages = document.getElementById('chatMessages');
    async function refreshChat() {
      const response = await fetch('chat_refresh.php');
      const data = await response.json();
      if (!data.messages || !chatMessages) return;
      chatMessages.innerHTML = data.messages.map(msg => `<div class="chat-message"><strong>${msg.name}:</strong> ${msg.message}</div>`).join('');
    }
    setInterval(refreshChat, 4000);
  </script>
</body>
</html>
