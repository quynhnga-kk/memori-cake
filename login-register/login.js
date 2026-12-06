// Trang đăng nhập và đăng ký dùng chung một khung: login.html và register.html
// cùng tải file này, chỉ khác panel hiện ra lúc đầu.
// Tài khoản và phiên đăng nhập dùng các hàm trong ../shared-auth.js (tải trước file này).

// Hằng số
const HOME_URL = "../index/index.html";
// Trang được phép quay về sau khi đăng nhập (?redirect=...); chỉ nhận tên trong danh sách này.
const REDIRECT_URLS = { checkout: "../checkout-thanks/checkout.html" };
const MIN_PASSWORD_LENGTH = 8;
const HASH_ITERATIONS = 100000;
const REDIRECT_DELAY = 900;
const CAPTCHA_LENGTH = 4;
const NAME_PATTERN = /^\p{L}[\p{L}\s.'-]*\p{L}$/u;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Giao diện: hai panel biểu mẫu và tấm ảnh giới thiệu trượt qua lại
const card = document.querySelector("#auth");
const eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>';
const password = (id, name, label, autocomplete) => `<div class="password-field"><input id="${id}" name="${name}" type="password" placeholder="${label}" aria-label="${label}" autocomplete="${autocomplete}" required ${autocomplete === "new-password" ? `minlength="${MIN_PASSWORD_LENGTH}"` : ""}><button class="toggle-password" type="button" aria-label="Hiện mật khẩu" aria-controls="${id}" aria-pressed="false">${eye}</button></div>`;
const socials = '<div class="social-section"><p>hoặc sử dụng tài khoản của bạn</p><div class="social-buttons"><button type="button" class="social" aria-label="Đăng nhập bằng Facebook">f</button><button type="button" class="social" aria-label="Đăng nhập bằng Google">G</button></div></div>';

card.innerHTML = `
<section class="form-panel login-panel" aria-labelledby="login-title"><p class="eyebrow">Memori Cake</p><h1 id="login-title" tabindex="-1">Đăng nhập</h1><form data-form="login" novalidate><input name="email" type="email" placeholder="example@email.com" aria-label="Email" autocomplete="email" required>${password("login-password", "password", "Nhập mật khẩu", "current-password")}<div class="options"><label><input type="checkbox" name="remember"> Ghi nhớ đăng nhập</label><button type="button" class="forgot">Quên mật khẩu?</button></div><button class="primary" type="submit">Đăng nhập</button></form><p class="status" role="status"></p><p class="switch-line">Chưa có tài khoản? <a href="register.html" data-mode="register">Đăng ký ngay</a></p>${socials}</section>
<section class="form-panel forgot-panel" aria-labelledby="forgot-title"><h1 id="forgot-title" tabindex="-1">Quên mật khẩu</h1><p class="forgot-intro">Nhập email đã đăng ký, chúng tôi sẽ gửi liên kết đặt lại mật khẩu cho bạn.</p><form data-form="forgot" novalidate><input name="email" type="email" placeholder="example@email.com" aria-label="Email" autocomplete="email" required><div class="captcha-row"><span class="captcha-code" data-captcha aria-label="Mã xác nhận"></span><button type="button" class="captcha-refresh" aria-label="Đổi mã khác"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-15.5 6.2L3 16"/><path d="M3 21v-5h5"/><path d="M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5"/></svg></button></div><input name="captcha" inputmode="numeric" maxlength="4" placeholder="Nhập mã hiển thị ở trên" aria-label="Nhập mã xác nhận" autocomplete="off" required><button class="primary" type="submit">Gửi Yêu Cầu</button></form><p class="status" role="status"></p><button type="button" class="back-login" data-back-login><span aria-hidden="true">←</span> Quay lại đăng nhập</button></section>
<section class="form-panel register-panel" aria-labelledby="register-title"><p class="eyebrow">Memori Cake</p><h1 id="register-title" tabindex="-1">Đăng ký</h1><form data-form="register" novalidate><input name="name" placeholder="Nhập họ và tên" aria-label="Họ và tên" autocomplete="name" required><input name="email" type="email" placeholder="example@email.com" aria-label="Email" autocomplete="email" required>${password("register-password", "password", "Tạo mật khẩu (ít nhất 8 ký tự)", "new-password")}${password("register-confirm", "confirm", "Nhập lại mật khẩu", "new-password")}<button class="primary" type="submit">Đăng ký</button></form><p class="status" role="status"></p><p class="switch-line">Đã có tài khoản? <a href="login.html" data-mode="login">Đăng nhập</a></p>${socials}</section>
<aside class="promo"><div class="promo-content promo-login"><p class="eyebrow">Ngọt ngào từng khoảnh khắc</p><h2>Bắt đầu cùng <span>Memori Cake</span></h2><p>Nếu bạn chưa có tài khoản,<br>đăng ký ngay cùng chúng mình.</p><a class="switch" href="register.html" data-mode="register">Đăng ký</a></div><div class="promo-content promo-register"><p class="eyebrow">Ngọt ngào từng khoảnh khắc</p><h2>Chào mừng <span>đến với </span><span>Memori Cake</span></h2><p>Bạn đã có tài khoản?<br>Đăng nhập để tiếp tục nhé.</p><a class="switch" href="login.html" data-mode="login">Đăng nhập</a></div></aside>`;

const loginForm = card.querySelector('[data-form="login"]');
const registerForm = card.querySelector('[data-form="register"]');
const forgotForm = card.querySelector('[data-form="forgot"]');

// Trạng thái: mã xác nhận đang hiện ở khung quên mật khẩu
let captchaCode = "";

// ----- Định dạng và kiểm tra dữ liệu -----

function normalizeEmail(email) {
    return email.trim().toLowerCase();
}

function normalizeName(name) {
    return name.trim().replace(/\s+/g, " ");
}

function findUserByEmail(email) {
    return getAuthUsers().find((user) => user.email === email);
}

// Trả về lỗi đầu tiên dạng { field, message }, hoặc null khi hợp lệ.
function validateRegister({ name, email, password, confirm }) {
    if (!name) return { field: "name", message: "Vui lòng nhập họ và tên." };
    if (name.length < 2 || name.length > 50 || !NAME_PATTERN.test(name)) {
        return { field: "name", message: "Họ và tên chỉ gồm chữ cái và khoảng trắng, từ 2 đến 50 ký tự." };
    }
    if (!email) return { field: "email", message: "Vui lòng nhập email." };
    if (!EMAIL_PATTERN.test(email)) return { field: "email", message: "Email chưa đúng định dạng, ví dụ: ten@email.com." };
    if (findUserByEmail(email)) {
        return { field: "email", message: "Email này đã được đăng ký. Vui lòng đăng nhập hoặc dùng email khác." };
    }
    if (password.length < MIN_PASSWORD_LENGTH || !/\p{L}/u.test(password) || !/\d/.test(password)) {
        return { field: "password", message: `Mật khẩu cần ít nhất ${MIN_PASSWORD_LENGTH} ký tự, gồm cả chữ và số.` };
    }
    if (!confirm) return { field: "confirm", message: "Vui lòng nhập lại mật khẩu để xác nhận." };
    if (confirm !== password) return { field: "confirm", message: "Mật khẩu xác nhận không trùng khớp." };
    return null;
}

function validateLogin({ email, password }) {
    if (!email) return { field: "email", message: "Vui lòng nhập email." };
    if (!EMAIL_PATTERN.test(email)) return { field: "email", message: "Email chưa đúng định dạng, ví dụ: ten@email.com." };
    if (!password) return { field: "password", message: "Vui lòng nhập mật khẩu." };
    return null;
}

// ----- Mã hóa mật khẩu -----
// Không lưu mật khẩu gốc: chỉ lưu muối ngẫu nhiên và mã băm PBKDF2-SHA-256.

function toHex(buffer) {
    return Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createSalt() {
    return toHex(crypto.getRandomValues(new Uint8Array(16)));
}

async function hashPassword(password, salt) {
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt: encoder.encode(salt), iterations: HASH_ITERATIONS },
        key,
        256
    );
    return toHex(bits);
}

function createUserId() {
    return `user-${Date.now().toString(36)}-${createSalt().slice(0, 8)}`;
}

// Trang cần quay về sau khi đăng nhập: lấy từ ?redirect=..., không có thì về trang chủ.
function getRedirectUrl() {
    return REDIRECT_URLS[new URLSearchParams(location.search).get("redirect")] || HOME_URL;
}

// ----- Hiển thị trạng thái -----

function setMode(register, focus = false) {
    card.classList.remove("is-forgot");
    card.querySelector(".forgot-panel").inert = true;
    card.classList.toggle("is-register", register);
    document.title = `${register ? "Đăng ký" : "Đăng nhập"} | Memori Cake`;
    card.querySelector(".login-panel").inert = register;
    card.querySelector(".register-panel").inert = !register;
    card.querySelector(".promo-login").inert = register;
    card.querySelector(".promo-register").inert = !register;
    if (focus) card.querySelector(register ? "#register-title" : "#login-title").focus({ preventScroll: true });
}

// Đổi địa chỉ để nút Back và tải lại giữ đúng trang. Mở bằng file:// thì trình duyệt
// chặn pushState, khi đó chỉ đổi panel và giữ nguyên địa chỉ.
function switchMode(register) {
    try {
        history.pushState({}, "", (register ? "register.html" : "login.html") + location.search);
    } catch (error) {
        console.warn("Không đổi được địa chỉ trang:", error.message);
    }
    setMode(register, true);
}

// type: "error" | "success" | "" (thông tin thường)
function showStatus(form, message, type = "") {
    const status = form.closest(".form-panel").querySelector(".status");
    status.className = `status${type ? ` is-${type}` : ""}`;
    status.textContent = message;
    return status;
}

function clearErrors(form) {
    form.querySelectorAll('[aria-invalid="true"]').forEach((input) => input.removeAttribute("aria-invalid"));
    showStatus(form, "");
}

function showFieldError(form, { field, message }) {
    const input = form.elements[field];
    input.setAttribute("aria-invalid", "true");
    input.focus();
    showStatus(form, message, "error");
}

function setBusy(form, busy) {
    form.querySelector(".primary").disabled = busy;
    form.setAttribute("aria-busy", String(busy));
}

// Vào trang khi đang đăng nhập sẵn: nhắc tài khoản hiện tại, có lối về trang chủ.
function showCurrentSession() {
    const session = getAuthSession();
    if (!session) return;

    const status = showStatus(loginForm, `Bạn đang đăng nhập bằng ${session.email}. `);
    const homeLink = document.createElement("a");
    homeLink.href = getRedirectUrl();
    homeLink.textContent = getRedirectUrl() === HOME_URL ? "Về trang chủ" : "Tiếp tục thanh toán";
    status.append(homeLink);
}

// ----- Quên mật khẩu -----

// Mã xác nhận 4 số hiện trên khung; bấm nút xoay vòng để đổi mã khác.
function refreshCaptcha() {
    const code = Array.from(crypto.getRandomValues(new Uint8Array(CAPTCHA_LENGTH)), (n) => n % 10).join("");
    captchaCode = code;
    forgotForm.querySelector("[data-captcha]").textContent = code;
    forgotForm.elements.captcha.value = "";
}

// Hiện/ẩn khung quên mật khẩu ở chỗ khung đăng nhập.
function showForgot(show) {
    card.classList.toggle("is-forgot", show);
    card.querySelector(".login-panel").inert = show;
    card.querySelector(".forgot-panel").inert = !show;
    document.title = `${show ? "Quên mật khẩu" : "Đăng nhập"} | Memori Cake`;
    if (show) {
        clearErrors(forgotForm);
        forgotForm.elements.email.value = loginForm.elements.email.value;
        refreshCaptcha();
    }
    card.querySelector(show ? "#forgot-title" : "#login-title").focus({ preventScroll: true });
}

// ----- Hành động -----

async function registerUser(event) {
    event.preventDefault();
    clearErrors(registerForm);

    const data = {
        name: normalizeName(registerForm.elements.name.value),
        email: normalizeEmail(registerForm.elements.email.value),
        password: registerForm.elements.password.value,
        confirm: registerForm.elements.confirm.value,
    };
    const error = validateRegister(data);
    if (error) {
        showFieldError(registerForm, error);
        return;
    }

    setBusy(registerForm, true);
    try {
        const salt = createSalt();
        const user = {
            id: createUserId(),
            name: data.name,
            email: data.email,
            salt,
            passwordHash: await hashPassword(data.password, salt),
            createdAt: new Date().toISOString(),
        };
        saveAuthUsers([...getAuthUsers(), user]);

        // Chuyển sang đăng nhập với email vừa tạo để khách đăng nhập ngay.
        registerForm.reset();
        switchMode(false);
        loginForm.elements.email.value = user.email;
        loginForm.elements.password.value = "";
        loginForm.elements.password.focus();
        showStatus(loginForm, `Đăng ký thành công! Chào mừng ${user.name}, hãy đăng nhập để tiếp tục.`, "success");
    } catch (error) {
        console.error("Không thể tạo tài khoản:", error);
        showStatus(registerForm, "Không thể tạo tài khoản trên trình duyệt này. Vui lòng thử lại.", "error");
    } finally {
        setBusy(registerForm, false);
    }
}

async function loginUser(event) {
    event.preventDefault();
    clearErrors(loginForm);

    const data = {
        email: normalizeEmail(loginForm.elements.email.value),
        password: loginForm.elements.password.value,
    };
    const error = validateLogin(data);
    if (error) {
        showFieldError(loginForm, error);
        return;
    }

    const user = findUserByEmail(data.email);
    if (!user) {
        showFieldError(loginForm, { field: "email", message: "Email này chưa có tài khoản. Hãy đăng ký trước nhé." });
        return;
    }

    setBusy(loginForm, true);
    try {
        if (await hashPassword(data.password, user.salt) !== user.passwordHash) {
            setBusy(loginForm, false);
            loginForm.elements.password.value = "";
            showFieldError(loginForm, { field: "password", message: "Mật khẩu không đúng. Vui lòng thử lại." });
            return;
        }

        saveAuthSession(user, loginForm.elements.remember.checked);
        mergeAuthCartForUser(user.id);
        const redirectUrl = getRedirectUrl();
        const nextPage = redirectUrl === HOME_URL ? "trang chủ" : "trang thanh toán";
        showStatus(loginForm, `Đăng nhập thành công! Chào ${user.name}, đang chuyển về ${nextPage}…`, "success");
        setTimeout(() => location.assign(redirectUrl), REDIRECT_DELAY);
    } catch (error) {
        console.error("Không thể đăng nhập:", error);
        setBusy(loginForm, false);
        showStatus(loginForm, "Không thể đăng nhập trên trình duyệt này. Vui lòng thử lại.", "error");
    }
}

// Gửi yêu cầu đặt lại mật khẩu: kiểm tra email và mã xác nhận.
// Web chưa có máy chủ gửi thư nên chỉ báo đã nhận yêu cầu (không tiết lộ email có tài khoản hay không).
function requestPasswordReset(event) {
    event.preventDefault();
    clearErrors(forgotForm);

    const email = normalizeEmail(forgotForm.elements.email.value);
    const captcha = forgotForm.elements.captcha.value.trim();
    if (!email) return showFieldError(forgotForm, { field: "email", message: "Vui lòng nhập email đã đăng ký." });
    if (!EMAIL_PATTERN.test(email)) return showFieldError(forgotForm, { field: "email", message: "Email chưa đúng định dạng." });
    if (!captcha) return showFieldError(forgotForm, { field: "captcha", message: "Vui lòng nhập mã xác nhận." });
    if (captcha !== captchaCode) {
        refreshCaptcha();
        return showFieldError(forgotForm, { field: "captcha", message: "Mã xác nhận không đúng, vui lòng nhập mã mới." });
    }

    forgotForm.reset();
    refreshCaptcha();
    showStatus(forgotForm, `Đã nhận yêu cầu. Nếu ${email} đã đăng ký, liên kết đặt lại mật khẩu sẽ được gửi tới hộp thư của bạn.`, "success");
}

function togglePassword(button) {
    const input = document.getElementById(button.getAttribute("aria-controls"));
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    button.setAttribute("aria-label", show ? "Ẩn mật khẩu" : "Hiện mật khẩu");
    button.setAttribute("aria-pressed", String(show));
}

// Gắn sự kiện
card.querySelectorAll("[data-mode]").forEach((link) => link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    switchMode(link.dataset.mode === "register");
}));
window.addEventListener("popstate", () => setMode(location.pathname.endsWith("/register.html"), true));

card.querySelectorAll(".toggle-password").forEach((button) => button.addEventListener("click", () => togglePassword(button)));

registerForm.addEventListener("submit", registerUser);
loginForm.addEventListener("submit", loginUser);
forgotForm.addEventListener("submit", requestPasswordReset);
card.querySelector(".forgot").addEventListener("click", () => showForgot(true));
card.querySelector("[data-back-login]").addEventListener("click", () => showForgot(false));
forgotForm.querySelector(".captcha-refresh").addEventListener("click", refreshCaptcha);
// Sửa ô đang báo lỗi thì bỏ viền lỗi của ô đó.
card.addEventListener("input", (event) => event.target.removeAttribute("aria-invalid"));

// Đăng nhập mạng xã hội chưa có máy chủ hỗ trợ.
card.querySelectorAll(".social").forEach((button) => button.addEventListener("click", () => {
    showStatus(button, "Đăng nhập mạng xã hội chưa được kết nối. Vui lòng thử lại sau.");
}));

// Khởi chạy
setMode(location.pathname.endsWith("/register.html"));
showCurrentSession();
