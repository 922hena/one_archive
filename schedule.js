import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";
import { safeNextPath } from "./js/return-to.js";

const setupMessage = document.querySelector("#setup-message");
const authPanel = document.querySelector("#auth-panel");
const sessionPanel = document.querySelector("#session-panel");
const authForm = document.querySelector("#auth-form");
const authMessage = document.querySelector("#auth-message");
const emailInput = document.querySelector("#email");
const passwordInput = document.querySelector("#password");
const loginButton = document.querySelector("#login-button");
const signupButton = document.querySelector("#signup-button");
const logoutButton = document.querySelector("#logout-button");
const accountLine = document.querySelector("#account-line");
const sessionMessage = document.querySelector("#session-message");
const appLink = document.querySelector("#app-link");
const forgotButton = document.querySelector("#forgot-button");
const resetPanel = document.querySelector("#reset-panel");
const resetForm = document.querySelector("#reset-form");
const resetButton = document.querySelector("#reset-button");
const resetMessage = document.querySelector("#reset-message");
const newPasswordInput = document.querySelector("#new-password");
const newPasswordCheck = document.querySelector("#new-password-check");

// Email only (never the password) so the member does not retype it on this device.
const REMEMBER_EMAIL_KEY = "yearscore-remember-email";

function readRememberedEmail() {
  try {
    return String(localStorage.getItem(REMEMBER_EMAIL_KEY) ?? "").trim();
  } catch {
    return "";
  }
}

function rememberEmail(email) {
  const value = String(email ?? "").trim();
  try {
    if (value) localStorage.setItem(REMEMBER_EMAIL_KEY, value);
    else localStorage.removeItem(REMEMBER_EMAIL_KEY);
  } catch {
    // private mode etc.: just skip remembering
  }
}

function fillRememberedEmail() {
  if (emailInput.value.trim()) return;
  const saved = readRememberedEmail();
  if (saved) emailInput.value = saved;
}

// Set when the app sent the member here; only app.html screens are accepted.
const nextPath = safeNextPath(new URLSearchParams(window.location.search).get("next"));
if (nextPath && appLink) appLink.href = nextPath;

// One automatic return per few seconds, so this page and the app can never bounce back and forth.
function returnToApp() {
  try {
    const last = Number(sessionStorage.getItem("oneArchiveReturnAt") || 0);
    if (Date.now() - last < 5000) return false;
    sessionStorage.setItem("oneArchiveReturnAt", String(Date.now()));
  } catch {
    // storage unavailable: still return once
  }
  window.location.replace(nextPath);
  return true;
}

// Read before the Supabase client clears the address.
const arrivalUrl = `${window.location.hash}${window.location.search}`;
const arrivedFromEmailLink = /(?:type=(?:signup|email|magiclink)|[?&#]code=)/.test(arrivalUrl);
const arrivedFromBrokenLink = /[?&#]error(?:_code)?=/.test(arrivalUrl);

let supabase = null;
let authBusy = false;
let emailLinkNoted = false;
let recovering = /type=recovery/.test(arrivalUrl);

// Mail links come back here and keep the screen the member was going to.
function emailReturnUrl() {
  const url = new URL("/schedule.html", window.location.origin);
  if (nextPath) url.searchParams.set("next", nextPath);
  return url.href;
}

function setNotice(element, text, tone) {
  element.textContent = text;
  element.classList.toggle("is-success", tone === "success");
  element.classList.toggle("is-info", tone === "info");
  element.hidden = text.length === 0;
}

function looksLikeSecretKey(key) {
  if (key.startsWith("sb_secret_")) return true;
  const parts = key.split(".");
  if (parts.length < 2) return false;
  try {
    const payload = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const parsed = JSON.parse(atob(payload));
    return parsed.role === "service_role";
  } catch {
    return false;
  }
}

function readConfig() {
  const config = window.ONE_ARCHIVE ?? {};
  const url = typeof config.supabaseUrl === "string" ? config.supabaseUrl.trim() : "";
  const key = typeof config.supabasePublishableKey === "string" ? config.supabasePublishableKey.trim() : "";
  const incomplete = !url || !key || url.includes("YOUR_PROJECT_REF") || key.includes("YOUR_PUBLISHABLE_KEY");
  return { url, key, incomplete, secret: looksLikeSecretKey(key) };
}

function setAuthBusy(busy) {
  authBusy = busy;
  loginButton.disabled = busy;
  signupButton.disabled = busy;
  forgotButton.disabled = busy;
  emailInput.disabled = busy;
  passwordInput.disabled = busy;
}

function lockAuthForm() {
  loginButton.disabled = true;
  signupButton.disabled = true;
  forgotButton.disabled = true;
  emailInput.disabled = true;
  passwordInput.disabled = true;
}

function showSignedOut() {
  passwordInput.value = "";
  fillRememberedEmail();
  accountLine.textContent = "";
  accountLine.hidden = true;
  logoutButton.hidden = true;
  authPanel.hidden = false;
  sessionPanel.hidden = true;
  resetPanel.hidden = true;
  setNotice(sessionMessage, "", "info");
}

function showRecovery() {
  authPanel.hidden = true;
  sessionPanel.hidden = true;
  accountLine.hidden = true;
  logoutButton.hidden = true;
  resetPanel.hidden = false;
  newPasswordInput.focus();
}

function showSignedIn(user) {
  authPanel.hidden = true;
  resetPanel.hidden = true;
  sessionPanel.hidden = false;
  accountLine.hidden = false;
  logoutButton.hidden = false;
  if (user.email) rememberEmail(user.email);
  accountLine.textContent = user.email ? `${user.email}(으)로 로그인했습니다.` : "로그인되었습니다.";
  if (arrivedFromEmailLink && !emailLinkNoted) {
    emailLinkNoted = true;
    setNotice(sessionMessage, "이메일이 확인되어 로그인되었습니다.", "success");
  }
}

function authErrorText(error, action) {
  const code = String(error?.code ?? "");
  const message = String(error?.message ?? "").toLowerCase();
  if (message.includes("failed to fetch") || message.includes("network")) {
    return "서버에 연결하지 못했습니다. 주소를 확인하고 다시 시도해 주세요.";
  }
  if (code === "email_not_confirmed" || message.includes("email not confirmed")) {
    return "먼저 이메일을 확인해 주세요. 보낸 메일의 링크를 누른 뒤 다시 로그인해 주세요.";
  }
  if (code === "invalid_credentials" || message.includes("invalid login credentials")) {
    return "이메일 또는 비밀번호가 올바르지 않습니다.";
  }
  if (code.includes("rate_limit") || message.includes("rate limit") || message.includes("security purposes")) {
    return "요청이 너무 많습니다. 잠시 후 다시 시도해 주세요.";
  }
  if (message.includes("password") && message.includes("6")) {
    return "비밀번호는 6자 이상이어야 합니다.";
  }
  if (code === "weak_password") {
    return "추측하기 쉽거나 유출된 적 있는 비밀번호입니다. 다른 비밀번호를 선택해 주세요.";
  }
  if (action === "signup" && (code === "user_already_exists" || message.includes("already"))) {
    return "이미 가입된 이메일입니다. 로그인해 주세요.";
  }
  if (action === "update") {
    if (code === "same_password") return "지금과 다른 비밀번호를 선택해 주세요.";
    if (message.includes("session")) return "재설정 링크가 만료되었습니다. 새 비밀번호 재설정 메일을 요청해 주세요.";
    return "새 비밀번호를 저장하지 못했습니다. 다시 시도해 주세요.";
  }
  if (action === "reset") return "재설정 메일을 보내지 못했습니다. 이메일 주소를 확인하고 다시 시도해 주세요.";
  return action === "signup"
    ? "회원가입을 완료하지 못했습니다. 입력 내용을 확인하고 다시 시도해 주세요."
    : "로그인하지 못했습니다. 이메일과 비밀번호를 확인해 주세요.";
}

async function signUp() {
  if (!supabase || authBusy || !authForm.reportValidity()) return;
  setAuthBusy(true);
  setNotice(authMessage, "", "info");
  try {
    const { data, error } = await supabase.auth.signUp({
      email: emailInput.value.trim(),
      password: passwordInput.value,
      options: { emailRedirectTo: emailReturnUrl() }
    });
    if (error) {
      setNotice(authMessage, authErrorText(error, "signup"), "info");
      return;
    }
    rememberEmail(emailInput.value);
    if (!data.session) {
      passwordInput.value = "";
      setNotice(authMessage, "확인 메일을 보냈습니다. 메일의 링크를 누른 뒤 로그인해 주세요.", "success");
    }
  } catch {
    setNotice(authMessage, "서버에 연결하지 못했습니다. 주소를 확인하고 다시 시도해 주세요.", "info");
  } finally {
    setAuthBusy(false);
  }
}

async function signIn(event) {
  event.preventDefault();
  if (!supabase || authBusy || !authForm.reportValidity()) return;
  setAuthBusy(true);
  setNotice(authMessage, "", "info");
  try {
    const email = emailInput.value.trim();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: passwordInput.value
    });
    if (error) {
      setNotice(authMessage, authErrorText(error, "login"), "info");
      return;
    }
    rememberEmail(email);
    passwordInput.value = "";
  } catch {
    setNotice(authMessage, "서버에 연결하지 못했습니다. 주소를 확인하고 다시 시도해 주세요.", "info");
  } finally {
    setAuthBusy(false);
  }
}

async function sendPasswordReset() {
  if (!supabase || authBusy) return;
  const email = emailInput.value.trim();
  if (!email || !emailInput.checkValidity()) {
    setNotice(authMessage, "비밀번호를 재설정할 계정의 이메일을 먼저 입력해 주세요.", "info");
    emailInput.focus();
    return;
  }
  setAuthBusy(true);
  setNotice(authMessage, "", "info");
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: emailReturnUrl() });
    if (error) {
      setNotice(authMessage, authErrorText(error, "reset"), "info");
      return;
    }
    setNotice(
      authMessage,
      "등록된 이메일이라면 비밀번호 재설정 메일이 발송됩니다. 메일의 링크로 새 비밀번호를 설정하세요.",
      "success"
    );
  } catch {
    setNotice(authMessage, "서버에 연결하지 못했습니다. 주소를 확인하고 다시 시도해 주세요.", "info");
  } finally {
    setAuthBusy(false);
  }
}

async function saveNewPassword(event) {
  event.preventDefault();
  if (!supabase || resetButton.disabled || !resetForm.reportValidity()) return;
  if (newPasswordInput.value !== newPasswordCheck.value) {
    setNotice(resetMessage, "두 비밀번호가 일치하지 않습니다.", "info");
    newPasswordCheck.focus();
    return;
  }
  resetButton.disabled = true;
  setNotice(resetMessage, "", "info");
  try {
    const { data, error } = await supabase.auth.updateUser({ password: newPasswordInput.value });
    if (error) {
      setNotice(resetMessage, authErrorText(error, "update"), "info");
      return;
    }
    recovering = false;
    newPasswordInput.value = "";
    newPasswordCheck.value = "";
    if (nextPath && returnToApp()) return;
    showSignedIn(data.user);
    setNotice(sessionMessage, "새 비밀번호를 저장했습니다. 다음 로그인부터 사용하세요.", "success");
  } catch {
    setNotice(resetMessage, "서버에 연결하지 못했습니다. 다시 시도해 주세요.", "info");
  } finally {
    resetButton.disabled = false;
  }
}

async function signOut() {
  if (!supabase || authBusy) return;
  logoutButton.disabled = true;
  try {
    const { error } = await supabase.auth.signOut();
    if (error) setNotice(sessionMessage, "로그아웃하지 못했습니다. 다시 시도해 주세요.", "info");
  } catch {
    setNotice(sessionMessage, "로그아웃하지 못했습니다. 다시 시도해 주세요.", "info");
  } finally {
    logoutButton.disabled = false;
  }
}

function boot() {
  const { url, key, incomplete, secret } = readConfig();
  if (secret) {
    setNotice(setupMessage, "공개 Publishable 키만 사용하세요. Secret 키는 쓰지 않습니다.", "info");
    lockAuthForm();
    return;
  }
  if (!url.startsWith("https://") || url.includes("YOUR_PROJECT_REF")) {
    setNotice(setupMessage, "config.js에 Project URL과 Publishable 키를 넣은 뒤 새로고침하세요.", "info");
    lockAuthForm();
    return;
  }
  if (incomplete) {
    setNotice(setupMessage, "config.js의 Publishable 키 칸에 공개 키를 넣은 뒤 새로고침하세요.", "info");
    lockAuthForm();
    return;
  }

  supabase = createClient(url, key, {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
      flowType: "implicit"
    }
  });

  fillRememberedEmail();

  supabase.auth.onAuthStateChange((event, session) => {
    const user = session?.user ?? null;
    if (event === "PASSWORD_RECOVERY") recovering = true;
    if (!user) {
      recovering = false;
      showSignedOut();
      if (arrivedFromBrokenLink && !emailLinkNoted) {
        emailLinkNoted = true;
        setNotice(authMessage, "이메일 링크가 만료되었거나 이미 사용되었습니다. 새 메일을 요청해 주세요.", "info");
      }
      return;
    }
    // A reset link signs the member in; the new password comes first.
    if (recovering) {
      showRecovery();
      return;
    }
    if (nextPath && returnToApp()) return;
    showSignedIn(user);
  });
}

authForm.addEventListener("submit", signIn);
signupButton.addEventListener("click", signUp);
forgotButton.addEventListener("click", sendPasswordReset);
resetForm.addEventListener("submit", saveNewPassword);
logoutButton.addEventListener("click", signOut);
boot();
