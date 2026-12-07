document.addEventListener("DOMContentLoaded", () => {
  const signupForm = document.getElementById("signupForm");
  if (!signupForm) return;

  const signupView = document.getElementById("signupView");
  const signupSuccess = document.getElementById("signupSuccess");
  const firstName = document.getElementById("firstName");
  const lastName = document.getElementById("lastName");
  const email = document.getElementById("signupEmail");
  const phone = document.getElementById("signupPhone");
  const password = document.getElementById("signupPassword");
  const confirmPassword = document.getElementById("confirmPassword");
  const acceptTerms = document.getElementById("acceptTerms");
  const termsError = document.getElementById("termsError");
  const signupStatus = document.getElementById("signupStatus");
  const fromCheckout = new URLSearchParams(location.search).get("next") === "checkout";

  const setFieldError = (input, message) => {
    const field = input.closest(".form-field");
    const error = field?.querySelector(".field-error");
    field?.classList.toggle("has-error", Boolean(message));
    input.setAttribute("aria-invalid", String(Boolean(message)));
    if (error) error.textContent = message;
  };

  const validateName = (input, label) => {
    const valid = input.value.trim().length >= 2;
    setFieldError(input, valid ? "" : `Enter your ${label.toLowerCase()}.`);
    return valid;
  };

  const validateEmail = () => {
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim());
    setFieldError(email, valid ? "" : "Enter a valid email address.");
    return valid;
  };

  const validatePhone = () => {
    const digits = phone.value.replace(/\D/g, "");
    const valid = digits.length >= 9 && digits.length <= 15;
    setFieldError(phone, valid ? "" : "Enter a valid phone number.");
    return valid;
  };

  const validatePassword = () => {
    const valid = password.value.length >= 8 && password.value.length <= 128;
    setFieldError(password, valid ? "" : "Use 8 to 128 characters.");
    return valid;
  };

  const validateConfirmation = () => {
    const valid = confirmPassword.value.length >= 8 && confirmPassword.value === password.value;
    setFieldError(confirmPassword, valid ? "" : "Passwords must match.");
    return valid;
  };

  const validateTerms = () => {
    const valid = acceptTerms.checked;
    acceptTerms.setAttribute("aria-invalid", String(!valid));
    termsError.textContent = valid ? "" : "Accept the terms to create your account.";
    return valid;
  };

  document.querySelectorAll("[data-password-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const input = document.getElementById(button.dataset.passwordToggle);
      const isVisible = input.type === "text";
      input.type = isVisible ? "password" : "text";
      button.setAttribute("aria-pressed", String(!isVisible));
      button.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
      button.querySelector("i").className = isVisible ? "fa-regular fa-eye" : "fa-regular fa-eye-slash";
    });
  });

  const validations = new Map([
    [firstName, () => validateName(firstName, "First name")],
    [lastName, () => validateName(lastName, "Last name")],
    [email, validateEmail],
    [phone, validatePhone],
    [password, validatePassword],
    [confirmPassword, validateConfirmation],
  ]);

  validations.forEach((validate, input) => {
    input.addEventListener("blur", validate);
    input.addEventListener("input", () => {
      if (input.getAttribute("aria-invalid") === "true") validate();
      if (input === password && confirmPassword.value) validateConfirmation();
    });
  });
  acceptTerms.addEventListener("change", validateTerms);

  const submit = signupForm.querySelector('[type="submit"]');
  signupForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    signupStatus.textContent = "";

    const results = [...validations.values()].map((validate) => validate());
    results.push(validateTerms());
    if (results.some((valid) => !valid)) {
      signupForm.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }

    submit.disabled = true;
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          firstName: firstName.value.trim(), lastName: lastName.value.trim(), email: email.value.trim(),
          phone: phone.value.trim(), password: password.value, acceptTerms: acceptTerms.checked,
        }),
      });
      if ([404, 405].includes(response.status) && ["localhost", "127.0.0.1"].includes(location.hostname)) {
        throw new Error("This preview does not support registration. Open http://localhost:3000/signup.html.");
      }
      if (response.status !== 201) {
        const result = await response.json().catch(() => ({}));
        throw new Error(result.error || "Registration is unavailable. Please try again.");
      }
      const { signedIn } = await response.json();
      password.value = "";
      confirmPassword.value = "";
      if (fromCheckout) {
        location.assign(signedIn ? "checkout.html" : "login.html?next=checkout");
        return;
      }
      if (signedIn) {
        document.getElementById("signupAccountStatus").textContent = "You’re signed in. Your contact details will be ready at checkout.";
        const accountLink = signupSuccess.querySelector('a[href="login.html"]');
        accountLink.textContent = "View your account";
      }
      signupView.hidden = true;
      signupSuccess.hidden = false;
      document.getElementById("signupSuccessTitle").focus?.();
    } catch (error) {
      signupStatus.textContent = error.message;
    } finally {
      submit.disabled = false;
    }
  });
  if (fromCheckout) signupView.querySelector('a[href="login.html"]').href = "login.html?next=checkout";
});
