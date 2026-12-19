<?php
require __DIR__ . '/config.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name'] ?? '');
    $email = strtolower(trim($_POST['email'] ?? ''));
    $password = $_POST['password'] ?? '';

    if (!$name || !$email || !$password) {
        flash('error', 'All fields are required.');
        redirect('signup.php');
    }

    $stmt = db()->prepare('SELECT id FROM users WHERE email = :email LIMIT 1');
    $stmt->execute([':email' => $email]);

    if ($stmt->fetch()) {
        flash('error', 'This email is already registered.');
        redirect('signup.php');
    }

    $hash = password_hash($password, PASSWORD_DEFAULT);
    $stmt = db()->prepare('INSERT INTO users (name, email, password_hash, profile_image, created_at) VALUES (:name, :email, :password_hash, :profile_image, NOW())');
    $stmt->execute([
        ':name' => $name,
        ':email' => $email,
        ':password_hash' => $hash,
        ':profile_image' => 'profile-pic.jpg',
    ]);

    flash('success', 'Signup successful. Please login.');
    redirect('login.php');
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Faceback Signup</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f2f4f7; padding: 40px; }
    .card { max-width: 420px; margin: auto; background: white; padding: 24px; border-radius: 16px; box-shadow: 0 10px 24px rgba(0,0,0,0.08); }
    input, button { width: 100%; padding: 12px; margin: 10px 0; border-radius: 10px; border: 1px solid #dbe2ea; }
    button { background: #1877f2; color: white; border: none; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Create Faceback Account</h2>
    <?php $msg = flashMessage('error'); if ($msg): ?><p style="color:red"><?= safeText($msg) ?></p><?php endif; ?>
    <form method="post">
      <input type="text" name="name" placeholder="Full name" required />
      <input type="email" name="email" placeholder="Email" required />
      <input type="password" name="password" placeholder="Password" required />
      <button type="submit">Sign up</button>
    </form>
    <p>Already have an account? <a href="login.php">Login</a></p>
  </div>
</body>
</html>
