from flask import Flask, request, jsonify
from flask_cors import CORS
import json
import os
import re
import secrets
import sqlite3
from datetime import datetime, timedelta

from werkzeug.security import generate_password_hash, check_password_hash

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "frontend")
app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")
CORS(app)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "..", "frontend", "data")
DB_PATH = os.path.join(BASE_DIR, "medimind.db")

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")
TOKEN_DAYS = 14


# ---------------------------------------------------------------
#  Database (SQLite, created automatically on first run)
# ---------------------------------------------------------------

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    conn.executescript("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT NOT NULL UNIQUE,
            password_hash TEXT NOT NULL,
            created_at TEXT NOT NULL
        );
        CREATE TABLE IF NOT EXISTS sessions (
            token TEXT PRIMARY KEY,
            user_id INTEGER NOT NULL,
            expires_at TEXT NOT NULL,
            FOREIGN KEY (user_id) REFERENCES users(id)
        );
    """)
    conn.commit()
    conn.close()


def public_user(row):
    return {"id": row["id"], "name": row["name"], "email": row["email"]}


def start_session(conn, user_id):
    token = secrets.token_urlsafe(32)
    expires = (datetime.utcnow() + timedelta(days=TOKEN_DAYS)).isoformat()
    conn.execute(
        "INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
        (token, user_id, expires)
    )
    conn.commit()
    return token


def current_user(conn):
    header = request.headers.get("Authorization", "")

    if not header.startswith("Bearer "):
        return None

    token = header[7:].strip()
    row = conn.execute(
        "SELECT u.*, s.expires_at FROM sessions s "
        "JOIN users u ON u.id = s.user_id WHERE s.token = ?",
        (token,)
    ).fetchone()

    if not row or row["expires_at"] < datetime.utcnow().isoformat():
        return None

    return row


init_db()


def load_diseases():
    file_path = os.path.join(DATA_DIR, "diseases.json")

    with open(file_path, "r", encoding="utf-8") as file:
        return json.load(file)


@app.route("/")
def home():
    # the website itself: http://127.0.0.1:5000/
    return app.send_static_file("landing.html")

# ---------------------------------------------------------------
#  Authentication
# ---------------------------------------------------------------

@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json(silent=True) or {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if len(name) < 2:
        return jsonify({"error": "Please enter your name (at least 2 characters)."}), 400

    if not EMAIL_RE.match(email):
        return jsonify({"error": "Please enter a valid email address."}), 400

    if len(password) < 6:
        return jsonify({"error": "Password must be at least 6 characters."}), 400

    conn = get_db()

    try:
        if conn.execute("SELECT 1 FROM users WHERE email = ?", (email,)).fetchone():
            return jsonify({"error": "This email is already registered. Please log in."}), 409

        cursor = conn.execute(
            "INSERT INTO users (name, email, password_hash, created_at) VALUES (?, ?, ?, ?)",
            (name, email, generate_password_hash(password), datetime.utcnow().isoformat())
        )
        conn.commit()

        user = conn.execute("SELECT * FROM users WHERE id = ?", (cursor.lastrowid,)).fetchone()
        token = start_session(conn, user["id"])

        return jsonify({"message": "Account created.", "token": token, "user": public_user(user)}), 201
    finally:
        conn.close()


@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json(silent=True) or {}
    email = str(data.get("email", "")).strip().lower()
    password = str(data.get("password", ""))

    if not email or not password:
        return jsonify({"error": "Please enter your email and password."}), 400

    conn = get_db()

    try:
        user = conn.execute("SELECT * FROM users WHERE email = ?", (email,)).fetchone()

        if not user or not check_password_hash(user["password_hash"], password):
            return jsonify({"error": "Incorrect email or password."}), 401

        token = start_session(conn, user["id"])

        return jsonify({"message": "Login successful.", "token": token, "user": public_user(user)})
    finally:
        conn.close()


@app.route("/api/me", methods=["GET"])
def me():
    conn = get_db()

    try:
        user = current_user(conn)

        if not user:
            return jsonify({"error": "Not logged in."}), 401

        return jsonify({"user": public_user(user)})
    finally:
        conn.close()


@app.route("/api/logout", methods=["POST"])
def logout():
    header = request.headers.get("Authorization", "")

    if header.startswith("Bearer "):
        conn = get_db()
        conn.execute("DELETE FROM sessions WHERE token = ?", (header[7:].strip(),))
        conn.commit()
        conn.close()

    return jsonify({"message": "Logged out."})


@app.route("/api/diseases", methods=["GET"])
def get_diseases():
    try:
        return jsonify(load_diseases())
    except Exception as error:
        return jsonify({"error": str(error)}), 500


@app.route("/api/analyze", methods=["POST"])
def analyze_symptoms():
    try:
        data = request.get_json()

        if not data:
            return jsonify({"error": "No data received"}), 400

        user_text = data.get("symptoms", "").strip().lower()
        language = data.get("language", "en")
        pain_level = int(data.get("pain_level", 5))

        if not user_text:
            return jsonify({
                "error": "Please enter your symptoms."
            }), 400

        if pain_level < 1 or pain_level > 10:
            return jsonify({
                "error": "Pain level must be between 1 and 10."
            }), 400

        diseases = load_diseases()
        results = []

        for disease in diseases:
            disease_symptoms = disease.get("symptoms", {})
            possible_symptoms = (
                disease_symptoms.get(language, []) +
                disease_symptoms.get("en", []) +
                disease_symptoms.get("bn", [])
            )

            matched = []

            for symptom in possible_symptoms:
                symptom_text = str(symptom).lower().strip()

                if symptom_text and symptom_text in user_text:
                    if symptom_text not in matched:
                        matched.append(symptom_text)

            if matched:
                results.append({
                    "id": disease.get("id"),
                    "name": disease.get("name", {}),
                    "description": disease.get("description", {}),
                    "matched_symptoms": matched,
                    "match_count": len(matched),
                    "causes": disease.get("causes", {}),
                    "prevention": disease.get("prevention", {})
                })

        results.sort(
            key=lambda item: item["match_count"],
            reverse=True
        )

        return jsonify({
            "message": "Symptom matching completed.",
            "pain_level": pain_level,
            "results": results[:5],
            "notice": "This is an educational symptom-matching result, not a medical diagnosis."
        })

    except Exception as error:
        return jsonify({
            "error": str(error)
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)