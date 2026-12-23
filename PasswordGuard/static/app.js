const passwordInput = document.getElementById("password");
const strengthLabel = document.getElementById("strengthLabel");
const strengthMeter = document.getElementById("strengthMeter");
const strengthMessage = document.getElementById("strengthMessage");
const suggestionsList = document.getElementById("suggestions");
let debounceTimer;

function renderResult(result) {
  const strength = result.strength.toLowerCase();
  strengthLabel.textContent = result.strength.toUpperCase();
  strengthLabel.className = `strength-label ${strength}`;

  const widths = { Weak: "25%", Medium: "65%", Strong: "100%" };
  const colors = { Weak: "#ff777f", Medium: "#ffc66d", Strong: "#5ce1d2" };
  strengthMeter.style.width = widths[result.strength];
  strengthMeter.style.background = colors[result.strength];
  strengthMessage.textContent = result.message;

  Object.entries(result.checks).forEach(([key, passed]) => {
    const item = document.getElementById(`check-${key}`);
    if (!item) return;
    item.classList.toggle("done", passed);
    item.querySelector(".check-icon").textContent = passed ? "✓" : "○";
  });

  suggestionsList.innerHTML = "";
  if (result.suggestions.length === 0) {
    const li = document.createElement("li");
    li.textContent = "All basic checks passed. Avoid reusing this password on other sites.";
    suggestionsList.appendChild(li);
  } else {
    result.suggestions.forEach((tip) => {
      const li = document.createElement("li");
      li.textContent = tip;
      suggestionsList.appendChild(li);
    });
  }
}

function resetView() {
  strengthLabel.textContent = "WAITING";
  strengthLabel.className = "strength-label neutral";
  strengthMeter.style.width = "0";
  strengthMessage.textContent = "Enter a password to see your security score.";
  document.querySelectorAll(".check-item").forEach(item => {
    item.classList.remove("done");
    item.querySelector(".check-icon").textContent = "○";
  });
  suggestionsList.innerHTML = "<li>Your personalised tips will appear here.</li>";
}

async function analysePassword() {
  const password = passwordInput.value;
  if (!password) {
    resetView();
    return;
  }
  try {
    const response = await fetch("/api/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "Unable to analyse password.");
    renderResult(result);
  } catch (error) {
    strengthMessage.textContent = error.message;
  }
}

passwordInput.addEventListener("input", () => {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(analysePassword, 180);
});

document.getElementById("toggleVisibility").addEventListener("click", (event) => {
  const isHidden = passwordInput.type === "password";
  passwordInput.type = isHidden ? "text" : "password";
  event.currentTarget.textContent = isHidden ? "HIDE" : "SHOW";
  event.currentTarget.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
});

const lengthRange = document.getElementById("lengthRange");
const lengthValue = document.getElementById("lengthValue");
lengthRange.addEventListener("input", () => lengthValue.textContent = lengthRange.value);

document.getElementById("generateBtn").addEventListener("click", async () => {
  const button = document.getElementById("generateBtn");
  button.disabled = true;
  button.textContent = "Generating...";
  try {
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ length: Number(lengthRange.value) })
    });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || "Could not generate password.");
    document.getElementById("generatedPassword").textContent = data.password;
    document.getElementById("generatedWrap").classList.remove("hidden");
    document.getElementById("copyStatus").textContent = "";
  } catch (error) {
    document.getElementById("copyStatus").textContent = error.message;
  } finally {
    button.disabled = false;
    button.innerHTML = "<span>✦</span> Generate strong password";
  }
});

document.getElementById("copyBtn").addEventListener("click", async () => {
  const value = document.getElementById("generatedPassword").textContent;
  const status = document.getElementById("copyStatus");
  try {
    await navigator.clipboard.writeText(value);
    status.textContent = "Copied to clipboard.";
  } catch {
    status.textContent = "Clipboard access unavailable in this browser.";
  }
});
