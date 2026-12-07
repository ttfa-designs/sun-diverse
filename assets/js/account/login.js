document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  const loginView = document.getElementById("loginView");
  const loginSuccess = document.getElementById("loginSuccess");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const rememberEmail = document.getElementById("rememberEmail");
  const passwordToggle = document.getElementById("passwordToggle");
  const formStatus = document.getElementById("formStatus");
  const recoveryDialog = document.getElementById("recoveryDialog");
  const logoutButton = document.getElementById("useAnotherAccount");
  const sessionStatus = document.getElementById("sessionStatus");
  const submit = loginForm.querySelector('[type="submit"]');
  const fromCheckout = new URLSearchParams(location.search).get("next") === "checkout";
  if (fromCheckout) loginView.querySelector('a[href="signup.html"]').href = "signup.html?next=checkout";

  function showAccount(account, focus = false) {
    if (fromCheckout) {
      location.replace("checkout.html");
      return;
    }
    passwordInput.value = "";
    loginView.hidden = true;
    loginSuccess.hidden = false;
    const title = document.getElementById("successTitle");
    title.textContent = `Good to see you, ${account.firstName}.`;
    if (focus) title.focus();
  }

  submit.disabled = true;
  fetch("/api/auth/session", { headers: { accept: "application/json" } })
    .then((response) => response.ok ? response.json() : null)
    .then((result) => { if (result?.account) showAccount(result.account); })
    .catch(() => {})
    .finally(() => { submit.disabled = false; });

  const savedEmail = localStorage.getItem("sunDiverseRememberedEmail");
  if (savedEmail) {
    emailInput.value = savedEmail;
    rememberEmail.checked = true;
  }

  const setFieldError = (input, message) => {
    const field = input.closest(".form-field");
    const error = field.querySelector(".field-error");
    field.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
    error.textContent = message;
  };

  const validateEmail = (input) => {
    const value = input.value.trim();
    if (!value) {
      setFieldError(input, "Enter your email address.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      setFieldError(input, "Enter a valid email address.");
      return false;
    }
    setFieldError(input, "");
    return true;
  };

  const validatePassword = () => {
    if (!passwordInput.value) {
      setFieldError(passwordInput, "Enter your password.");
      return false;
    }
    if (passwordInput.value.length < 6) {
      setFieldError(passwordInput, "Use at least 6 characters.");
      return false;
    }
    setFieldError(passwordInput, "");
    return true;
  };

  passwordToggle.addEventListener("click", () => {
    const isVisible = passwordInput.type === "text";
    passwordInput.type = isVisible ? "password" : "text";
    passwordToggle.setAttribute("aria-pressed", String(!isVisible));
    passwordToggle.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
    passwordToggle.querySelector("i").className = isVisible ? "fa-regular fa-eye" : "fa-regular fa-eye-slash";
  });

  emailInput.addEventListener("blur", () => validateEmail(emailInput));
  passwordInput.addEventListener("blur", validatePassword);
  emailInput.addEventListener("input", () => {
    if (emailInput.getAttribute("aria-invalid") === "true") validateEmail(emailInput);
  });
  passwordInput.addEventListener("input", () => {
    if (passwordInput.getAttribute("aria-invalid") === "true") validatePassword();
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    formStatus.textContent = "";
    const emailIsValid = validateEmail(emailInput);
    const passwordIsValid = validatePassword();

    if (!emailIsValid || !passwordIsValid) {
      const firstInvalid = loginForm.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    submit.disabled = true;
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: emailInput.value.trim(), password: passwordInput.value }),
      });
      if ([404, 405].includes(response.status) && ["localhost", "127.0.0.1"].includes(location.hostname)) {
        throw new Error("This preview does not support sign-in. Open http://localhost:3000/login.html.");
      }
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.account) throw new Error(result.error || "Sign-in is unavailable. Please try again.");
      if (rememberEmail.checked) {
        localStorage.setItem("sunDiverseRememberedEmail", emailInput.value.trim());
      } else {
        localStorage.removeItem("sunDiverseRememberedEmail");
      }
      showAccount(result.account, true);
    } catch (error) {
      formStatus.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });

  logoutButton.addEventListener("click", async () => {
    logoutButton.disabled = true;
    sessionStatus.textContent = "";
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST", headers: { "content-type": "application/json" }, body: "{}",
      });
      if (!response.ok) throw new Error();
      loginSuccess.hidden = true;
      loginView.hidden = false;
      formStatus.textContent = "You signed out.";
      emailInput.focus();
    } catch {
      sessionStatus.textContent = "Sign-out failed. Please try again.";
    } finally {
      logoutButton.disabled = false;
    }
  });

  document.getElementById("forgotPasswordButton").addEventListener("click", () => {
    recoveryDialog.showModal();
  });

  document.getElementById("closeRecovery").addEventListener("click", () => recoveryDialog.close());

  recoveryDialog.addEventListener("click", (event) => {
    if (event.target === recoveryDialog) recoveryDialog.close();
  });

});
