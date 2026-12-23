# PasswordGuard – Smart Password Strength Checker

A full-stack Python web application built with Flask, HTML, CSS, and JavaScript.

## Features
- Live password strength analysis: Weak, Medium, or Strong
- Checks length, uppercase, lowercase, digits, and symbols
- Personalised improvement suggestions
- Secure password generator using Python's `secrets` module
- Copy generated password button
- Responsive dark dashboard UI
- Passwords are evaluated in memory and are not stored in a database

## Project structure

```text
PasswordGuard/
├── app.py
├── requirements.txt
├── README.md
├── templates/
│   └── index.html
└── static/
    ├── style.css
    └── app.js
```

## Run locally

1. Install Python 3.10 or newer.
2. Open a terminal in this project folder.
3. Create and activate a virtual environment (recommended).

### Windows
```bash
py -m venv venv
venv\Scripts\activate
```

### macOS / Linux
```bash
python3 -m venv venv
source venv/bin/activate
```

4. Install dependencies:
```bash
pip install -r requirements.txt
```

5. Start the application:
```bash
python app.py
```

6. Open `http://127.0.0.1:5000` in your browser.

## Important security note
This is an educational demonstration, not a complete password-auditing service. It does not query breached-password databases or assess every predictable pattern. Do not enter a real password that you currently use. Test with a sample password instead.

The app does not save passwords, but while checking, the entered text is sent to the local Flask server over your local connection. Do not deploy this demo publicly without a security review, HTTPS, rate limiting, CSRF protections where applicable, and appropriate production server configuration.
