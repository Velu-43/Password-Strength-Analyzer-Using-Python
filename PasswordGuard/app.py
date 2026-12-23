from flask import Flask, render_template, request, jsonify
import secrets
import string

app = Flask(__name__)

def evaluate_password(password: str):
    """Evaluate a password without saving or logging its contents."""
    checks = {
        "length": len(password) >= 8,
        "long_length": len(password) >= 12,
        "uppercase": any(ch.isupper() for ch in password),
        "lowercase": any(ch.islower() for ch in password),
        "number": any(ch.isdigit() for ch in password),
        "symbol": any(ch in string.punctuation for ch in password),
    }

    score = sum(checks.values())

    # A longer password with several character types receives a better rating.
    if len(password) < 8 or score <= 2:
        strength = "Weak"
        message = "Add length and more character variety."
    elif score <= 4:
        strength = "Medium"
        message = "Good start. Add another character type or make it longer."
    else:
        strength = "Strong"
        message = "Good work! This meets the basic checks."

    suggestions = []
    if len(password) < 8:
        suggestions.append("Use at least 8 characters; 12 or more is better.")
    elif len(password) < 12:
        suggestions.append("Consider using 12 or more characters.")
    if not checks["uppercase"]:
        suggestions.append("Add an uppercase letter.")
    if not checks["lowercase"]:
        suggestions.append("Add a lowercase letter.")
    if not checks["number"]:
        suggestions.append("Add a number.")
    if not checks["symbol"]:
        suggestions.append("Add a special character.")

    return {
        "strength": strength,
        "score": score,
        "checks": checks,
        "suggestions": suggestions,
        "message": message,
    }


@app.get("/")
def home():
    return render_template("index.html")


@app.post("/api/check")
def check_password():
    data = request.get_json(silent=True) or {}
    password = data.get("password", "")

    if not isinstance(password, str):
        return jsonify({"error": "Password must be text."}), 400
    if len(password) > 256:
        return jsonify({"error": "Please enter a password with 256 characters or fewer."}), 400

    # The password is evaluated in memory only; it is never written to a database.
    return jsonify(evaluate_password(password))


@app.post("/api/generate")
def generate_password():
    data = request.get_json(silent=True) or {}
    try:
        length = int(data.get("length", 16))
    except (TypeError, ValueError):
        return jsonify({"error": "Length must be a number."}), 400

    if not 12 <= length <= 32:
        return jsonify({"error": "Choose a length between 12 and 32."}), 400

    groups = [
        string.ascii_lowercase,
        string.ascii_uppercase,
        string.digits,
        "!@#$%^&*()-_=+?",
    ]
    chars = [secrets.choice(group) for group in groups]
    alphabet = "".join(groups)
    chars.extend(secrets.choice(alphabet) for _ in range(length - len(chars)))

    # Secure shuffle using the secrets module.
    for i in range(len(chars) - 1, 0, -1):
        j = secrets.randbelow(i + 1)
        chars[i], chars[j] = chars[j], chars[i]

    return jsonify({"password": "".join(chars)})


if __name__ == "__main__":
    app.run(debug=True)
