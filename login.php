<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    $stmt = db()->prepare('SELECT * FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);
    $user = $stmt->fetch();

    if ($user && password_verify($password, $user['password_hash'])) {
        session_regenerate_id(true);
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['last_login'] = time();
        flash('success', 'Welcome back!');
        redirect('dashboard.php');
    }

    flash('error', 'Invalid email or password.');
    redirect('login.php');
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Faceback Login</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f2f4f7; padding: 40px; }
    .card { max-width: 420px; margin: auto; background: white; padding: 24px; border-radius: 16px; box-shadow: 0 10px 24px rgba(0,0,0,0.08); }
    input, button { width: 100%; padding: 12px; margin: 10px 0; border-radius: 10px; border: 1px solid #dbe2ea; }
    button { background: #1877f2; color: white; border: none; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Login to Faceback</h2>
    <?php $msg = flashMessage('error'); if ($msg): ?><p style="color:red"><?= safeText($msg) ?></p><?php endif; ?>
    <?php $ok = flashMessage('success'); if ($ok): ?><p style="color:green"><?= safeText($ok) ?></p><?php endif; ?>
    <form method="post">
      <input type="email" name="email" placeholder="Email" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit">Login</button>
    </form>
    <p>Need an account? <a href="signup.php">Sign up</a></p>
  </div>
</body>
</html>
