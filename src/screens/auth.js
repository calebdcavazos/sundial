import "../styles/auth.css";
import { sundialMark } from "../components/sundial-mark.js";
import { supabase } from "../lib/supabaseClient.js";

const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i;

export function mountAuthScreen(container, { onSuccess }) {
  let mode = "login"; // 'login' | 'signup'
  let usePassword = true;
  let email = "";
  let password = "";
  let name = "";
  let error = "";
  let info = "";
  let submitting = false;

  function render() {
    const isSignup = mode === "signup";
    const title = isSignup ? "Mark the hours that count" : "Welcome back";
    const sub = isSignup
      ? "Sundial tracks the hours that actually felt focused. Nothing else."
      : "Your hours are where you left them.";
    const cta = isSignup ? "Create account" : usePassword ? "Log in" : "Send magic link";
    const magicLabel = usePassword ? "Email me a magic link instead" : "Use a password instead";
    const switchPrompt = isSignup ? "Already have an account?" : "New here?";
    const switchCta = isSignup ? "Log in" : "Create an account";

    container.innerHTML = `
      <div class="auth-screen">
        <div class="auth-brand">
          <div class="auth-brand-row">
            ${sundialMark({ variant: "auth" })}
            <span class="wordmark">Sundial</span>
          </div>
          <h1 class="auth-title">${title}</h1>
          <p class="auth-sub">${sub}</p>
        </div>

        <form class="auth-form" novalidate>
          ${
            isSignup
              ? `<label class="field">
                  <span class="field-label">Name</span>
                  <input type="text" name="name" placeholder="Your name" value="${escapeAttr(name)}" />
                </label>`
              : ""
          }
          <label class="field">
            <span class="field-label">Email</span>
            <input type="email" name="email" placeholder="you@example.com" value="${escapeAttr(email)}" />
          </label>
          ${
            usePassword
              ? `<label class="field">
                  <span class="field-label">Password</span>
                  <input type="password" name="password" placeholder="••••••••" value="${escapeAttr(password)}" />
                </label>`
              : ""
          }
          ${error ? `<span class="auth-error">${error}</span>` : ""}
          ${info ? `<span class="auth-info">${info}</span>` : ""}
          <button type="submit" class="btn-primary" ${submitting ? "disabled" : ""}>${submitting ? "…" : cta}</button>
          <button type="button" class="btn-secondary" data-action="toggle-magic">${magicLabel}</button>
        </form>

        <div class="auth-switch">
          <span>${switchPrompt}</span>
          <button type="button" class="link-btn" data-action="toggle-mode">${switchCta}</button>
        </div>
      </div>
    `;

    const form = container.querySelector(".auth-form");
    const emailInput = form.querySelector('input[name="email"]');
    const nameInput = form.querySelector('input[name="name"]');
    const passwordInput = form.querySelector('input[name="password"]');

    emailInput.addEventListener("input", (e) => {
      email = e.target.value;
    });
    if (nameInput) {
      nameInput.addEventListener("input", (e) => {
        name = e.target.value;
      });
    }
    if (passwordInput) {
      passwordInput.addEventListener("input", (e) => {
        password = e.target.value;
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (submitting) return;
      if (!EMAIL_RE.test(email)) {
        error = "That email doesn't look right yet.";
        info = "";
        render();
        return;
      }

      error = "";
      info = "";
      submitting = true;
      render();

      const result = usePassword
        ? isSignup
          ? await supabase.auth.signUp({ email, password, options: name ? { data: { name } } : undefined })
          : await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signInWithOtp({ email });

      submitting = false;

      if (result.error) {
        error = result.error.message;
        render();
        return;
      }

      if (!usePassword) {
        info = "Check your email for a link to finish signing in.";
        render();
        return;
      }

      if (isSignup && !result.data.session) {
        info = "Check your email to confirm your account, then log in.";
        render();
        return;
      }

      onSuccess(result.data.user.email);
    });

    container.querySelector('[data-action="toggle-magic"]').addEventListener("click", () => {
      usePassword = !usePassword;
      error = "";
      info = "";
      render();
    });
    container.querySelector('[data-action="toggle-mode"]').addEventListener("click", () => {
      mode = mode === "signup" ? "login" : "signup";
      error = "";
      info = "";
      render();
    });
  }

  render();

  return () => {
    container.innerHTML = "";
  };
}

function escapeAttr(value) {
  return String(value).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
}
