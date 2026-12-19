<?php
require __DIR__ . '/config.php';
requireLogin();

$user = currentUser();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = trim($_POST['name'] ?? $user['name']);
    $profileImage = $user['profile_image'];

    if (!empty($_FILES['profile_image']['name'])) {
        $tmp = $_FILES['profile_image']['tmp_name'];
        $nameFile = time() . '_' . basename($_FILES['profile_image']['name']);
        move_uploaded_file($tmp, UPLOAD_DIR . $nameFile);
        $profileImage = 'uploads/' . $nameFile;
    }

    $stmt = db()->prepare('UPDATE users SET name = :name, profile_image = :profile_image WHERE id = :id');
    $stmt->execute([':name' => $name, ':profile_image' => $profileImage, ':id' => $user['id']]);
    flash('success', 'Profile updated.');
    redirect('profile.php');
}
?>
<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Faceback Profile</title>
  <link rel="stylesheet" href="styles.css" />
</head>
<body>
  <div class="card profile-card-page">
    <h2>Edit Profile</h2>
    <?php $msg = flashMessage('success'); if ($msg): ?><p style="color:green"><?= safeText($msg) ?></p><?php endif; ?>

    <div class="profile-preview-wrap">
      <img id="profilePreview" class="profile-preview-image" src="<?= safeText($user['profile_image'] ?: 'profile-pic.jpg') ?>" alt="Profile preview" />
    </div>

    <form method="post" enctype="multipart/form-data">
      <input type="text" name="name" value="<?= safeText($user['name']) ?>" required />
      <input id="profileImageInput" type="file" name="profile_image" accept="image/*" />
      <button type="submit">Save</button>
    </form>
    <p><a href="dashboard.php">Back to dashboard</a></p>
  </div>

  <script>
    const input = document.getElementById('profileImageInput');
    const preview = document.getElementById('profilePreview');
    input?.addEventListener('change', function () {
      const file = this.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = function () {
        preview.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  </script>
</body>
</html>
