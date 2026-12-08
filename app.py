import hmac, os

from flask import Flask, render_template, request, jsonify

app = Flask(__name__)

# EDIT THESE
CONFIG = {
    "name": "F",
    "birthday": "12-7", 
    "password": "feroon",        
    "hint": "name of 1",
    "surprise": "LEVEL UP! You unlocked:"
    "YOU MY BESTIIII.",
    "letter": """Happy birthday,
With love,
aya"""
}
PHOTO_DIR = os.path.join(app.static_folder, "photos")
EXT = (".jpg", ".jpeg", ".png", ".gif", ".webp", ".mp4", ".webm", ".mov")

@app.route("/")
def index():
    photos = sorted(f for f in os.listdir(PHOTO_DIR) if f.lower().endswith(EXT))
    public = {k: CONFIG[k] for k in ("name", "birthday", "hint", "letter")}
    return render_template("index.html", cfg=public, photos=photos)

@app.post("/api/unlock")
def unlock():
    guess = (request.get_json(silent=True) or {}).get("password", "").strip().lower()
    if hmac.compare_digest(guess.encode(), CONFIG["password"].lower().encode()):
        return jsonify(ok=True, message=CONFIG["surprise"])
    return jsonify(ok=False), 401

if __name__ == "__main__":
    app.run(debug=True)
