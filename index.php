<?php
require __DIR__ . '/config.php';
if (currentUser()) {
    redirect('dashboard.php');
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Faceback</title>
  <style>
    body { font-family: Arial, sans-serif; background: #f2f4f7; padding: 40px; }
    .card { max-width: 520px; margin: auto; background: white; padding: 24px; border-radius: 16px; box-shadow: 0 10px 24px rgba(0,0,0,0.08); }
    a button { background: #1877f2; color: white; border: none; padding: 12px 16px; border-radius: 10px; cursor: pointer; }
  </style>
</head>
<body>
  <div class="card">
    <h2>Welcome to Faceback</h2>
    <p>A complete social networking prototype with PHP backend, MySQL-ready schema, login/signup, friend requests, group chat, and profile image uploads.</p>
    <a href="signup.php"><button>Create Account</button></a>
    <a href="login.php"><button>Login</button></a>
  </div>
</body>
</html>
