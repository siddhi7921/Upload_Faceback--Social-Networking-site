"""
Faceback - Social Networking Site
A complete Python Flask implementation of the Faceback social network.

Run with:  python app.py
Then open: http://127.0.0.1:5000
"""

import os
import shutil
import sqlite3
import tempfile
from datetime import datetime
from functools import wraps

from flask import (
    Flask,
    flash,
    g,
    jsonify,
    redirect,
    render_template,
    request,
    send_from_directory,
    session,
    url_for,
)
from werkzeug.security import check_password_hash, generate_password_hash
from werkzeug.utils import secure_filename

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SEED_DB_PATH = os.path.join(BASE_DIR, "faceback.sqlite")
BUNDLED_UPLOAD_DIR = os.path.join(BASE_DIR, "uploads")

if os.getenv("VERCEL") or not os.access(BASE_DIR, os.W_OK):
    TMP_ROOT = tempfile.gettempdir()
    DB_PATH = os.path.join(TMP_ROOT, "faceback.sqlite")
    UPLOAD_DIR = os.path.join(TMP_ROOT, "faceback_uploads")
    if os.path.exists(SEED_DB_PATH) and not os.path.exists(DB_PATH):
        shutil.copyfile(SEED_DB_PATH, DB_PATH)
else:
    DB_PATH = SEED_DB_PATH
    UPLOAD_DIR = BUNDLED_UPLOAD_DIR

ALLOWED_EXTENSIONS = {"png", "jpg", "jpeg", "gif", "webp"}

SCHEMA = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    profile_image TEXT DEFAULT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    text TEXT,
    image_path TEXT DEFAULT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS friend_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    from_user_id INTEGER NOT NULL,
    to_user_id INTEGER NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at TEXT NOT NULL,
    UNIQUE (from_user_id, to_user_id),
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    room TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);
"""

app = Flask(__name__)
app.secret_key = os.getenv("FLASK_SECRET_KEY", "faceback-super-secret-key-change-in-production")
app.config["MAX_CONTENT_LENGTH"] = 8 * 1024 * 1024  # 8 MB upload limit

os.makedirs(UPLOAD_DIR, exist_ok=True)


# --------------------------------------------------------------------------- #
# Database helpers
# --------------------------------------------------------------------------- #
def get_db():
    """Return a per-request SQLite connection."""
    if "db" not in g:
        if os.getenv("VERCEL") and os.path.exists(SEED_DB_PATH) and not os.path.exists(DB_PATH):
            shutil.copyfile(SEED_DB_PATH, DB_PATH)
        g.db = sqlite3.connect(DB_PATH)
        g.db.row_factory = sqlite3.Row
        g.db.execute("PRAGMA foreign_keys = ON")
        g.db.executescript(SCHEMA)
    return g.db


@app.teardown_appcontext
def close_db(exc):
    db = g.pop("db", None)
    if db is not None:
        db.close()


def query(sql, args=(), one=False):
    """Run a query and return rows (or a single row if one=True)."""
    cur = get_db().execute(sql, args)
    rows = cur.fetchall()
    if one:
        return rows[0] if rows else None
    return rows


def execute(sql, args=()):
    """Run an INSERT/UPDATE/DELETE and commit."""
    db = get_db()
    cur = db.execute(sql, args)
    db.commit()
    return cur.lastrowid


def now():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXTENSIONS


# --------------------------------------------------------------------------- #
# Auth helpers
# --------------------------------------------------------------------------- #
def current_user():
    """Return the logged-in user row or restore it on a fresh serverless worker."""
    uid = session.get("user_id")
    email = session.get("user_email")
    if not uid and not email:
        return None
    if uid:
        user = query("SELECT * FROM users WHERE id = ?", (uid,), one=True)
        if user:
            return user
    if email:
        user = query("SELECT * FROM users WHERE email = ?", (email,), one=True)
        if user:
            session["user_id"] = user["id"]
            return user
        name = session.get("user_name") or email.split("@", 1)[0]
        new_id = execute(
            "INSERT INTO users (name, email, password_hash, profile_image, created_at) "
            "VALUES (?, ?, ?, ?, ?)",
            (name, email, generate_password_hash("session-restored"), "profile-pic.jpg", now()),
        )
        session["user_id"] = new_id
        return query("SELECT * FROM users WHERE id = ?", (new_id,), one=True)
    return None


def login_required(view):
    @wraps(view)
    def wrapped(*args, **kwargs):
        if not current_user():
            flash("Please login to continue.", "error")
            return redirect(url_for("login"))
        return view(*args, **kwargs)
    return wrapped


# --------------------------------------------------------------------------- #
# Routes
# --------------------------------------------------------------------------- #
@app.route("/")
def index():
    if current_user():
        return redirect(url_for("dashboard"))
    return render_template("index.html")


@app.route("/signup", methods=["GET", "POST"])
def signup():
    if current_user():
        return redirect(url_for("dashboard"))

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        if not name or not email or not password:
            flash("All fields are required.", "error")
            return redirect(url_for("signup"))

        existing = query("SELECT id FROM users WHERE email = ?", (email,), one=True)
        if existing:
            flash("This email is already registered.", "error")
            return redirect(url_for("signup"))

        password_hash = generate_password_hash(password)
        execute(
            "INSERT INTO users (name, email, password_hash, profile_image, created_at) "
            "VALUES (?, ?, ?, ?, ?)",
            (name, email, password_hash, "profile-pic.jpg", now()),
        )
        flash("Signup successful. Please login.", "success")
        return redirect(url_for("login"))

    return render_template("signup.html")


@app.route("/login", methods=["GET", "POST"])
def login():
    if current_user():
        return redirect(url_for("dashboard"))

    if request.method == "POST":
        email = request.form.get("email", "").strip().lower()
        password = request.form.get("password", "")

        user = query("SELECT * FROM users WHERE email = ?", (email,), one=True)
        if user and check_password_hash(user["password_hash"], password):
            session.clear()
            session["user_id"] = user["id"]
            session["user_email"] = user["email"]
            session["user_name"] = user["name"]
            flash("Welcome back!", "success")
            return redirect(url_for("dashboard"))

        flash("Invalid email or password.", "error")
        return redirect(url_for("login"))

    return render_template("login.html")


@app.route("/logout")
def logout():
    session.clear()
    flash("You have been logged out.", "success")
    return redirect(url_for("login"))


@app.route("/dashboard", methods=["GET", "POST"])
@login_required
def dashboard():
    user = current_user()

    if request.method == "POST":
        action = request.form.get("action")
        if action == "create_post":
            text = request.form.get("text", "").strip()
            image_path = ""

            file = request.files.get("image")
            if file and file.filename and allowed_file(file.filename):
                fname = secure_filename(file.filename)
                fname = f"{int(datetime.now().timestamp())}_{fname}"
                file.save(os.path.join(UPLOAD_DIR, fname))
                image_path = f"uploads/{fname}"

            if text or image_path:
                execute(
                    "INSERT INTO posts (user_id, text, image_path, created_at) "
                    "VALUES (?, ?, ?, ?)",
                    (user["id"], text, image_path, now()),
                )
                flash("Your post is live.", "success")
            else:
                flash("Post cannot be empty.", "error")

        return redirect(url_for("dashboard"))

    users = query("SELECT id, name, profile_image FROM users ORDER BY id LIMIT 10")
    posts = query(
        "SELECT p.*, u.name, u.email, u.profile_image "
        "FROM posts p JOIN users u ON u.id = p.user_id "
        "ORDER BY p.id DESC LIMIT 20"
    )
    chat_messages = query(
        "SELECT c.*, u.name FROM chat_messages c JOIN users u ON u.id = c.user_id "
        "ORDER BY c.id DESC LIMIT 20"
    )
    requests = query(
        "SELECT fr.*, u.name AS sender_name FROM friend_requests fr "
        "JOIN users u ON u.id = fr.from_user_id "
        "WHERE fr.to_user_id = ? AND fr.status = 'pending'",
        (user["id"],),
    )

    return render_template(
        "dashboard.html",
        user=user,
        users=users,
        posts=posts,
        chat_messages=chat_messages,
        requests=requests,
    )


@app.route("/profile", methods=["GET", "POST"])
@login_required
def profile():
    user = current_user()

    if request.method == "POST":
        name = request.form.get("name", "").strip() or user["name"]
        profile_image = user["profile_image"]

        file = request.files.get("profile_image")
        if file and file.filename and allowed_file(file.filename):
            fname = secure_filename(file.filename)
            fname = f"{int(datetime.now().timestamp())}_{fname}"
            file.save(os.path.join(UPLOAD_DIR, fname))
            profile_image = f"uploads/{fname}"

        execute(
            "UPDATE users SET name = ?, profile_image = ? WHERE id = ?",
            (name, profile_image, user["id"]),
        )
        session["user_name"] = name
        flash("Profile updated.", "success")
        return redirect(url_for("profile"))

    return render_template("profile.html", user=user)


@app.route("/friends", methods=["GET", "POST"])
@login_required
def friends():
    user = current_user()

    if request.method == "POST":
        action = request.form.get("action")

        if action == "send_request":
            friend_id = int(request.form.get("friend_id", 0) or 0)
            if friend_id > 0 and friend_id != user["id"]:
                existing = query(
                    "SELECT id FROM friend_requests "
                    "WHERE from_user_id = ? AND to_user_id = ?",
                    (user["id"], friend_id),
                    one=True,
                )
                if existing:
                    execute(
                        "UPDATE friend_requests SET status = 'pending', created_at = ? "
                        "WHERE from_user_id = ? AND to_user_id = ?",
                        (now(), user["id"], friend_id),
                    )
                else:
                    execute(
                        "INSERT INTO friend_requests (from_user_id, to_user_id, status, created_at) "
                        "VALUES (?, ?, 'pending', ?)",
                        (user["id"], friend_id, now()),
                    )
                flash("Friend request sent.", "success")

        if action == "respond_request":
            request_id = int(request.form.get("request_id", 0) or 0)
            response = request.form.get("response", "rejected")
            status = response if response in ("accepted", "rejected") else "rejected"
            execute(
                "UPDATE friend_requests SET status = ? "
                "WHERE id = ? AND to_user_id = ?",
                (status, request_id, user["id"]),
            )
            flash(
                "Friend request accepted." if status == "accepted" else "Friend request rejected.",
                "success",
            )

        return redirect(url_for("friends"))

    users = query("SELECT id, name, profile_image FROM users WHERE id != ? ORDER BY id", (user["id"],))
    pending = query(
        "SELECT fr.id, fr.status, u.name AS sender_name FROM friend_requests fr "
        "JOIN users u ON u.id = fr.from_user_id "
        "WHERE fr.to_user_id = ? AND fr.status = 'pending' ORDER BY fr.id DESC",
        (user["id"],),
    )

    return render_template("friends.html", user=user, users=users, pending=pending)


@app.route("/groupchat", methods=["GET", "POST"])
@login_required
def groupchat():
    user = current_user()

    if request.method == "POST":
        room = request.form.get("room", "general").strip() or "general"
        message = request.form.get("message", "").strip()
        if message:
            execute(
                "INSERT INTO chat_messages (user_id, room, message, created_at) "
                "VALUES (?, ?, ?, ?)",
                (user["id"], room, message, now()),
            )
            flash("Chat sent.", "success")
        return redirect(url_for("groupchat"))

    messages = query(
        "SELECT c.*, u.name FROM chat_messages c JOIN users u ON u.id = c.user_id "
        "WHERE c.room = 'general' ORDER BY c.id DESC LIMIT 20"
    )
    return render_template("groupchat.html", user=user, messages=messages[::-1])


@app.route("/api/chat_refresh")
@login_required
def chat_refresh():
    messages = query(
        "SELECT c.*, u.name FROM chat_messages c JOIN users u ON u.id = c.user_id "
        "WHERE c.room = 'general' ORDER BY c.id DESC LIMIT 20"
    )
    return jsonify({"messages": [dict(m) for m in reversed(messages)]})


@app.route("/uploads/<path:filename>")
def uploaded_file(filename):
    if os.path.exists(os.path.join(UPLOAD_DIR, filename)):
        return send_from_directory(UPLOAD_DIR, filename)
    return send_from_directory(BUNDLED_UPLOAD_DIR, filename)


if __name__ == "__main__":
    app.run(debug=False, use_reloader=False, host="127.0.0.1", port=5000)
