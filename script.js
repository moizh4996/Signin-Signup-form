// ------------------------- script.js (fixed) -------------------------

// Authentication Class (returns Promises so we can wait for Swal)
class Auth {
  constructor() {
    this.users = JSON.parse(localStorage.getItem("users")) || [];
  }

  signup(username, password, confirmPassword) {
    return new Promise((resolve) => {
      // basic checks
      if (!username || !password || !confirmPassword) {
        Swal.fire("⚠️ Please fill all fields!", "", "info").then(() => resolve(false));
        return;
      }

      const exists = this.users.find(u => u.username === username);
      if (exists) {
        Swal.fire("⚠️ Username already exists!", "", "warning").then(() => resolve(false));
        return;
      }

      if (password !== confirmPassword) {
        Swal.fire("❌ Passwords do not match!", "", "error").then(() => resolve(false));
        return;
      }

      this.users.push({ username, password });
      localStorage.setItem("users", JSON.stringify(this.users));

      Swal.fire({
        title: "✅ Signup successful!",
        text: "Now you can Signin.",
        icon: "success",
        confirmButtonColor: "#4facfe"
      }).then(() => resolve(true));
    });
  }

  signin(username, password) {
    return new Promise((resolve) => {
      if (!username || !password) {
        Swal.fire("⚠️ Please enter username & password!", "", "info").then(() => resolve(false));
        return;
      }

      const user = this.users.find(u => u.username === username && u.password === password);
      if (user) {
        // Save current user
        localStorage.setItem("currentUser", JSON.stringify(user));

        Swal.fire({
          title: `🎉 Welcome, ${username}!`,
          text: "You have successfully signed in.",
          icon: "success",
          confirmButtonText: "Continue",
          confirmButtonColor: "#4facfe",
        //   backdrop:`rgba(0,0,123,0.4)
                    //  url("https://media.giphy.com/media/du3J3cXyzhj75IOgvA/giphy.gif")
                    //  left top no-repeat`
        }).then(() => resolve(true));
      } else {
        Swal.fire({
          title: "❌ Invalid credentials!",
          text: "Please check your username or password.",
          icon: "error",
          confirmButtonText: "Try Again",
          confirmButtonColor: "#f44336"
        }).then(() => resolve(false));
      }
    });
  }
}

// ------------------------- DOM & Logic -------------------------
const form = document.getElementById("auth-form");
const formTitle = document.getElementById("form-title");
const submitBtn = document.getElementById("submit-btn");
const toggleText = document.getElementById("toggle-text");
const confirmGroup = document.getElementById("confirm-group");

const usernameInput = document.getElementById("username");
const passwordInput = document.getElementById("password");
const confirmInput = document.getElementById("confirm-password");

const auth = new Auth();
let isSignup = true;

// Update UI for Signup / Signin mode
function updateFormMode() {
  formTitle.textContent = isSignup ? "Signup" : "Signin";
  submitBtn.textContent = isSignup ? "Signup" : "Signin";

  // show/hide and enable/disable confirm input so browser validation doesn't block Signin
  if (isSignup) {
    confirmGroup.style.display = "block";
    confirmInput.required = true;
    confirmInput.disabled = false;
  } else {
    confirmGroup.style.display = "none";
    confirmInput.required = false;
    confirmInput.disabled = true; // disabled ignored by browser validation
  }

  toggleText.innerHTML = isSignup
    ? `Already have an account? <a href="#" id="toggle-link">Signin</a>`
    : `Don't have an account? <a href="#" id="toggle-link">Signup</a>`;
}
updateFormMode();

// Use event delegation for toggle link (no re-binding bugs)
toggleText.addEventListener("click", (e) => {
  const t = e.target;
  if (t && t.matches("#toggle-link")) {
    e.preventDefault();
    isSignup = !isSignup;
    updateFormMode();
    usernameInput.focus();
  }
});

// Submit handler (async so we can await Swal result from Auth methods)
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const username = usernameInput.value.trim();
  const password = passwordInput.value;
  const confirmPassword = confirmInput ? confirmInput.value : "";

  if (isSignup) {
    const ok = await auth.signup(username, password, confirmPassword);
    if (ok) {
      // after successful signup switch to signin mode
      isSignup = false;
      updateFormMode();
    }
  } else {
    await auth.signin(username, password);
  }

  // Clear inputs AFTER Swal has been closed (Auth methods resolve after Swal.then)
  usernameInput.value = "";
  passwordInput.value = "";
  if (confirmInput) confirmInput.value = "";

  // Reset form built-in state and focus
  try { form.reset(); } catch (err) {}
  usernameInput.focus();
});

// Enter key handling (robust submit trigger)
[usernameInput, passwordInput, confirmInput].forEach(inp => {
  if (!inp) return;
  inp.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (typeof form.requestSubmit === "function") {
        form.requestSubmit();
      } else {
        form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    }
  });
});

// Password show/hide
document.querySelectorAll(".toggle-password").forEach(icon => {
  icon.addEventListener("click", () => {
    const targetId = icon.getAttribute("data-target");
    const input = document.getElementById(targetId);
    if (!input) return;
    if (input.type === "password") {
      input.type = "text";
      icon.textContent = "👁️";
    } else {
      input.type = "password";
      icon.textContent = "🙈";
    }
  });
});


