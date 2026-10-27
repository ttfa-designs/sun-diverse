document.addEventListener("DOMContentLoaded", () => {
  const loginForm = document.getElementById("loginForm");
  if (!loginForm) return;

  const loginView = document.getElementById("loginView");
  const loginSuccess = document.getElementById("loginSuccess");
  const emailInput = document.getElementById("loginEmail");
  const passwordInput = document.getElementById("loginPassword");
  const rememberEmail = document.getElementById("rememberEmail");
  const passwordToggle = document.getElementById("passwordToggle");
  const accountType = document.getElementById("accountType");
  const accountDescription = document.getElementById("accountDescription");
  const switchButtons = document.querySelectorAll("[data-account-type]");
  const formStatus = document.getElementById("formStatus");
  const recoveryDialog = document.getElementById("recoveryDialog");
  const recoveryForm = document.getElementById("recoveryForm");
  const recoveryEmail = document.getElementById("recoveryEmail");
  const recoveryError = document.getElementById("recoveryError");
  const recoveryStatus = document.getElementById("recoveryStatus");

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

  switchButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const selectedType = button.dataset.accountType;
      accountType.value = selectedType;
      switchButtons.forEach((item) => {
        const isSelected = item === button;
        item.classList.toggle("is-active", isSelected);
        item.setAttribute("aria-pressed", String(isSelected));
      });
      accountDescription.textContent = selectedType === "trade"
        ? "Access trade pricing, project quotes and account support."
        : "Sign in to continue shopping and planning your project.";
    });
  });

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

  loginForm.addEventListener("submit", (event) => {
    event.preventDefault();
    formStatus.textContent = "";
    const emailIsValid = validateEmail(emailInput);
    const passwordIsValid = validatePassword();

    if (!emailIsValid || !passwordIsValid) {
      const firstInvalid = loginForm.querySelector('[aria-invalid="true"]');
      firstInvalid?.focus();
      return;
    }

    if (rememberEmail.checked) {
      localStorage.setItem("sunDiverseRememberedEmail", emailInput.value.trim());
    } else {
      localStorage.removeItem("sunDiverseRememberedEmail");
    }

    passwordInput.value = "";
    loginView.hidden = true;
    loginSuccess.hidden = false;
    document.getElementById("successTitle").focus?.();
  });

  document.getElementById("useAnotherAccount").addEventListener("click", () => {
    loginSuccess.hidden = true;
    loginView.hidden = false;
    passwordInput.focus();
  });

  document.getElementById("forgotPasswordButton").addEventListener("click", () => {
    recoveryEmail.value = emailInput.value.trim();
    recoveryError.textContent = "";
    recoveryStatus.textContent = "";
    recoveryDialog.showModal();
    setTimeout(() => recoveryEmail.focus(), 0);
  });

  document.getElementById("closeRecovery").addEventListener("click", () => recoveryDialog.close());

  recoveryDialog.addEventListener("click", (event) => {
    if (event.target === recoveryDialog) recoveryDialog.close();
  });

  recoveryForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const value = recoveryEmail.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      recoveryError.textContent = "Enter a valid email address.";
      recoveryEmail.focus();
      return;
    }
    recoveryError.textContent = "";
    recoveryStatus.textContent = "Request prepared. Please contact support if you need immediate assistance.";
  });
});
