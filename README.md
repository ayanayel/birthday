# Birthday Surprise

A small, personalized birthday-surprise web application built with Flask. It presents a themed page with a photo gallery and a birthday message, then lets the visitor unlock a surprise through a password check.

The app is intentionally simple: Flask serves the page and handles the unlock endpoint, while HTML, CSS, and JavaScript provide the interactive experience.

## Features

- Personalized birthday page rendered with Flask.
- Configurable recipient name, birthday label, hint, and message.
- Photo and video gallery populated from the `static/photos/` directory.
- Password-protected surprise endpoint.
- JSON response from the unlock API for frontend interaction.

## Tech stack

- **Python**
- **Flask**
- **HTML**
- **CSS**
- **JavaScript**

## Project structure

```text
birthday/
├── app.py
├── requirements.txt
├── templates/
│   └── index.html
└── static/
    ├── style.css
    ├── script.js
    └── photos/           # Add the media used by the page here
```

## Run locally

### 1. Clone the repository

```bash
git clone https://github.com/ayanayel/birthday.git
cd birthday
```

### 2. Create a virtual environment

Windows:

```powershell
py -m venv .venv
.venv\Scripts\activate
```

macOS / Linux:

```bash
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install dependencies

```bash
pip install -r requirements.txt
```

### 4. Add media and start the app

Place the intended photos or videos in `static/photos/`, then run:

```bash
python app.py
```

Open `http://127.0.0.1:5000` in your browser.

## Configuration and security notes

The current prototype keeps its personalization settings in the `CONFIG` dictionary in `app.py`. Before sharing or deploying the application:

- Move passwords and other secrets into environment variables; do not commit real credentials.
- Use a strong, unique password and avoid reusing personal passwords.
- Turn off Flask debug mode outside local development.
- Validate uploaded or supplied media if you add an upload feature.
- Avoid committing private photos or personal information unless everyone shown has agreed.

## Current scope

This is a small personal web project, not a production authentication system. The password check is a simple gate for the surprise content; it should not be treated as secure account authentication.

## Author

**Aya Hamdoni** · [GitHub](https://github.com/ayanayel)
