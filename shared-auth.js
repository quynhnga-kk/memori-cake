/* ==================== TÀI KHOẢN DÙNG CHUNG ==================== */
// Dùng ở mọi trang có header và ở trang đăng nhập/đăng ký.
// Giữ trạng thái đăng nhập và đổi nút "Đăng nhập" trên header thành menu tài khoản.
// Tên đều có tiền tố "Auth" để không trùng biến của script riêng từng trang.

// Hằng số
const AUTH_USERS_KEY = "memoriUsers";
const AUTH_SESSION_KEY = "memoriSession";
const AUTH_CART_KEY = "memoriCart";
const AUTH_USER_CARTS_KEY = "memoriUserCarts";   // { userId: giỏ cất lại khi tài khoản rời máy }
const AUTH_CART_OWNER_KEY = "memoriCartOwner";   // tài khoản đang sở hữu memoriCart (trống = khách)
const AUTH_MAX_QTY = 99;                         // số lượng tối đa của một món, giống ô số lượng ở trang chi tiết

// Đọc danh sách tài khoản đã đăng ký.
function getAuthUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(AUTH_USERS_KEY));
        return Array.isArray(users) ? users : [];
    } catch (error) {
        console.error("Không thể đọc danh sách tài khoản:", error);
        return [];
    }
}

function saveAuthUsers(users) {
    localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

// Phiên đăng nhập: "Ghi nhớ" lưu ở localStorage (còn sau khi đóng trình duyệt),
// không ghi nhớ thì lưu ở sessionStorage (còn khi chuyển trang, tải lại, mất khi đóng tab).
function readAuthSession(storage) {
    try {
        const session = JSON.parse(storage.getItem(AUTH_SESSION_KEY));
        return session && typeof session.userId === "string" ? session : null;
    } catch (error) {
        console.error("Không thể đọc phiên đăng nhập:", error);
        return null;
    }
}

// Trả về phiên hiện tại, chỉ khi tài khoản của phiên vẫn còn trong danh sách.
function getAuthSession() {
    const session = readAuthSession(sessionStorage) ?? readAuthSession(localStorage);
    if (!session) return null;

    const user = getAuthUsers().find((item) => item.id === session.userId);
    if (!user) {
        clearAuthSession();
        return null;
    }
    return { userId: user.id, name: user.name, email: user.email };
}

function saveAuthSession(user, remember) {
    clearAuthSession();
    const session = { userId: user.id, loggedInAt: new Date().toISOString() };
    (remember ? localStorage : sessionStorage).setItem(AUTH_SESSION_KEY, JSON.stringify(session));
}

function clearAuthSession() {
    localStorage.removeItem(AUTH_SESSION_KEY);
    sessionStorage.removeItem(AUTH_SESSION_KEY);
}

// ----- Giỏ hàng theo tài khoản -----
// Khách chưa đăng nhập dùng memoriCart như bình thường. Đăng nhập thì gộp giỏ đó với giỏ cũ
// của tài khoản; đăng xuất (hoặc phiên hết hạn) thì cất giỏ lại cho tài khoản và để trống cho khách.

function readAuthJson(key, fallback) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return value ?? fallback;
    } catch (error) {
        console.error(`Không thể đọc dữ liệu ${key}:`, error);
        return fallback;
    }
}

function readAuthCart() {
    const cart = readAuthJson(AUTH_CART_KEY, []);
    return Array.isArray(cart) ? cart : [];
}

function readAuthUserCarts() {
    const carts = readAuthJson(AUTH_USER_CARTS_KEY, {});
    return carts && typeof carts === "object" && !Array.isArray(carts) ? carts : {};
}

// Cộng dồn số lượng các món trùng (cùng id và cùng chi tiết/size), mỗi món tối đa AUTH_MAX_QTY.
function mergeAuthCarts(...carts) {
    const merged = new Map();
    carts.flat().forEach((item) => {
        if (!item || typeof item !== "object") return;
        const key = `${item.id ?? item.name}|${item.detail || item.size || ""}`;
        const quantity = Math.max(1, Number(item.quantity ?? item.qty ?? 1) || 1);
        const existing = merged.get(key);
        if (existing) {
            existing.quantity = Math.min(AUTH_MAX_QTY, existing.quantity + quantity);
        } else {
            const { qty, ...rest } = item;
            merged.set(key, { ...rest, quantity: Math.min(AUTH_MAX_QTY, quantity) });
        }
    });
    return [...merged.values()];
}

// Cất giỏ hiện tại cho tài khoản userId rồi để trống giỏ khách.
function stashAuthCart(userId) {
    const carts = readAuthUserCarts();
    carts[userId] = readAuthCart();
    localStorage.setItem(AUTH_USER_CARTS_KEY, JSON.stringify(carts));
    localStorage.removeItem(AUTH_CART_KEY);
    localStorage.removeItem(AUTH_CART_OWNER_KEY);
}

// Sau khi đăng nhập: gộp giỏ khách với giỏ cũ của tài khoản thành giỏ đang dùng.
function mergeAuthCartForUser(userId) {
    const owner = localStorage.getItem(AUTH_CART_OWNER_KEY);
    if (owner && owner !== userId) stashAuthCart(owner);

    const carts = readAuthUserCarts();
    const merged = mergeAuthCarts(carts[userId] || [], readAuthCart());
    delete carts[userId];
    localStorage.setItem(AUTH_USER_CARTS_KEY, JSON.stringify(carts));
    localStorage.setItem(AUTH_CART_KEY, JSON.stringify(merged));
    localStorage.setItem(AUTH_CART_OWNER_KEY, userId);
}

// Mỗi lần tải trang: giỏ phải thuộc đúng người đang dùng (phiên có thể đã hết hạn).
function syncAuthCartOwner() {
    const session = getAuthSession();
    const owner = localStorage.getItem(AUTH_CART_OWNER_KEY);
    if (!session && owner) stashAuthCart(owner);
    if (session && owner !== session.userId) mergeAuthCartForUser(session.userId);
}

// Tên ngắn hiển thị trên header: tên gọi là chữ cuối của họ tên ("Nguyễn Minh Thư" → "Thư").
function getAuthShortName(name) {
    const words = name.trim().split(/\s+/);
    return words[words.length - 1];
}

// ----- Header: nút đăng nhập ↔ menu tài khoản -----

// Mỗi trang có đúng một liên kết tới trang đăng nhập trong menu chính.
const authLoginLink = document.querySelector('header nav a[href$="login-register/login.html"]');
const authNavItem = authLoginLink?.closest("li");
const authGuestItem = authNavItem?.cloneNode(true);

function createAuthAccountMenu(session) {
    const item = document.createElement("li");
    item.className = "nav-dropdown nav-account";

    const details = document.createElement("details");
    const summary = document.createElement("summary");
    summary.setAttribute("aria-label", `Tài khoản của ${session.name}`);

    const avatar = document.createElement("span");
    avatar.className = "nav-account-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = getAuthShortName(session.name).charAt(0).toUpperCase();

    const label = document.createElement("span");
    label.className = "nav-account-name";
    label.textContent = getAuthShortName(session.name);

    summary.append(avatar, label);

    const menu = document.createElement("ul");
    menu.className = "nav-submenu nav-account-menu";

    const info = document.createElement("li");
    info.className = "nav-account-info";
    const fullName = document.createElement("strong");
    fullName.textContent = session.name;
    const email = document.createElement("span");
    email.textContent = session.email;
    info.append(fullName, email);

    const logoutItem = document.createElement("li");
    const logoutButton = document.createElement("button");
    logoutButton.type = "button";
    logoutButton.className = "nav-account-logout";
    logoutButton.textContent = "Đăng xuất";
    logoutButton.addEventListener("click", logoutAuthUser);
    logoutItem.append(logoutButton);

    menu.append(info, logoutItem);
    details.append(summary, menu);
    item.append(details);
    return item;
}

// Vẽ lại ô cuối của menu theo trạng thái đăng nhập hiện tại.
let authCurrentItem = authNavItem;

function renderAuthHeader() {
    if (!authCurrentItem) return;

    const session = getAuthSession();
    const nextItem = session ? createAuthAccountMenu(session) : authGuestItem.cloneNode(true);
    authCurrentItem.replaceWith(nextItem);
    authCurrentItem = nextItem;
}

// Đăng xuất: cất giỏ cho tài khoản rồi tải lại trang để giỏ, số trên menu và trang cần đăng nhập cập nhật theo.
function logoutAuthUser() {
    const session = getAuthSession();
    clearAuthSession();
    if (session) stashAuthCart(session.userId);
    location.reload();
}

// Đóng menu tài khoản khi bấm ra ngoài hoặc nhấn Esc.
function closeAuthMenu(event) {
    const details = authCurrentItem?.querySelector("details[open]");
    if (!details) return;
    if (event.type === "keydown" && event.key !== "Escape") return;
    if (event.type === "click" && details.contains(event.target)) return;

    details.open = false;
    if (event.type === "keydown") details.querySelector("summary").focus();
}

// Gắn sự kiện
document.addEventListener("click", closeAuthMenu);
document.addEventListener("keydown", closeAuthMenu);
// Đăng nhập hoặc đăng xuất ở tab khác thì header tab này cũng cập nhật.
window.addEventListener("storage", (event) => {
    if (event.key === AUTH_SESSION_KEY || event.key === AUTH_USERS_KEY) renderAuthHeader();
});

// Khởi chạy
syncAuthCartOwner();
renderAuthHeader();
