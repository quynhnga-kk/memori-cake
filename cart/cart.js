const DELIVERY_FEE = 30000;
const GIFT_CARD_FEE = 10000;
const MAX_QTY = 99;   // giống giới hạn ô số lượng ở trang chi tiết
const PENDING_COUPON_KEY = "memoriPendingCoupon";
const SAVED_COUPONS_KEY = "memoriSavedCoupons";
const LOGIN_FOR_CHECKOUT_URL = "../login-register/login.html?redirect=checkout";

// Danh sách mã giảm giá trên trang chủ — giữ giống hệt bản trong checkout-thanks/checkout.js.
const COUPONS = {
    MEMORI10: { type: "percent", value: 10, minOrder: 300000, maxDiscount: 100000 },
    MEMORISHIP: { type: "shipping", minOrder: 300000 },
    MEMORI30: { type: "amount", value: 30000, minOrder: 350000 },
    MEMORI50: { type: "amount", value: 50000, minOrder: 500000 },
    MEMORI15: { type: "percent", value: 15, minOrder: 800000, maxDiscount: 150000 },
    MEMORI100: { type: "amount", value: 100000, minOrder: 1000000 }
};

let deliveryFee = DELIVERY_FEE;
let couponCode = readPendingCoupon();
let giftCardFee = 0;

function getCart() {
    try {
        const stored = JSON.parse(localStorage.getItem("memoriCart") || "[]");
        if (!Array.isArray(stored)) return [];
        return stored.map((item) => ({
            ...item,
            quantity: Number(item.quantity ?? item.qty ?? 1),
            detail: item.detail || item.size || ""
        }));
    } catch (error) {
        console.error("Không thể đọc giỏ hàng:", error);
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("memoriCart", JSON.stringify(cart));
}

function readPendingCoupon() {
    try {
        return (localStorage.getItem(PENDING_COUPON_KEY) || "").trim().toUpperCase();
    } catch (error) {
        console.error("Không thể đọc mã giảm giá đã lưu:", error);
        return "";
    }
}

// Mã đang chọn cho đơn (mỗi đơn 1 mã). Chỉ ghi nhớ mã hợp lệ.
function savePendingCoupon(code) {
    if (COUPONS[code]) localStorage.setItem(PENDING_COUPON_KEY, code);
    else localStorage.removeItem(PENDING_COUPON_KEY);
}

// Ví mã: các mã khách đã sao chép ở trang chủ hoặc đã nhập ở giỏ.
function readSavedCoupons() {
    try {
        const stored = JSON.parse(localStorage.getItem(SAVED_COUPONS_KEY) || "[]");
        if (!Array.isArray(stored)) return [];
        return [...new Set(stored.map((code) => String(code).trim().toUpperCase()))].filter((code) => COUPONS[code]);
    } catch (error) {
        console.error("Không thể đọc ví mã giảm giá:", error);
        return [];
    }
}

function addSavedCoupon(code) {
    if (!COUPONS[code]) return;
    const saved = readSavedCoupons();
    if (!saved.includes(code)) localStorage.setItem(SAVED_COUPONS_KEY, JSON.stringify([...saved, code]));
}

function formatPrice(value) {
    return `${Number(value).toLocaleString("vi-VN")}đ`;
}

// Chữ trong giỏ (tên, mô tả, ghi chú…) hiển thị đúng nguyên văn, không bị hiểu thành thẻ HTML
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function getSubtotal() {
    return getCart().reduce((total, item) => total + item.price * item.quantity, 0);
}

// Tính ưu đãi của một mã cho đơn hiện tại (điều kiện mã chỉ xét tiền bánh, không tính phí thiệp) — giữ giống hệt bản trong checkout-thanks/checkout.js.
function getCouponResult(code, subtotal, shippingFee) {
    const coupon = COUPONS[code];
    const noDiscount = { applied: false, discount: 0, shippingFee, isError: false, message: "" };

    if (!code) return noDiscount;
    if (!coupon) return { ...noDiscount, isError: true, message: "Mã giảm giá chưa hợp lệ." };
    if (subtotal < coupon.minOrder) {
        return {
            ...noDiscount,
            message: `Mã ${code} dùng cho đơn từ ${formatPrice(coupon.minOrder)}. Mua thêm ${formatPrice(coupon.minOrder - subtotal)} để nhận ưu đãi.`
        };
    }

    if (coupon.type === "shipping") {
        if (!shippingFee) return { ...noDiscount, message: `Mã ${code} chỉ áp dụng khi giao tận nơi.` };
        return { ...noDiscount, applied: true, shippingFee: 0, message: `Đã áp dụng ${code}: miễn phí giao hàng.` };
    }

    const amount = coupon.type === "percent" ? Math.round(subtotal * coupon.value / 100) : coupon.value;
    const discount = Math.min(amount, coupon.maxDiscount ?? amount, subtotal);
    return { ...noDiscount, applied: true, discount, message: `Đã áp dụng ${code}: giảm ${formatPrice(discount)}.` };
}

function getOrderSummary() {
    const subtotal = getSubtotal();
    const coupon = getCouponResult(couponCode, subtotal, deliveryFee);
    return {
        subtotal,
        coupon,
        giftCardFee,
        shippingFee: coupon.shippingFee,
        discount: coupon.discount,
        total: Math.max(0, subtotal + giftCardFee + coupon.shippingFee - coupon.discount)
    };
}

function describeCoupon(code) {
    const coupon = COUPONS[code];
    const condition = `Đơn từ ${formatPrice(coupon.minOrder)}`;
    if (coupon.type === "shipping") return `Miễn phí giao hàng · ${condition}`;
    if (coupon.type === "percent") return `Giảm ${coupon.value}%, tối đa ${formatPrice(coupon.maxDiscount)} · ${condition}`;
    return `Giảm ${formatPrice(coupon.value)} · ${condition}`;
}

// Xếp mã trong ví cho đơn hiện tại: mã dùng được lên trước, giảm nhiều nhất đứng đầu;
// mã chưa đủ điều kiện xếp sau, mã gần đạt điều kiện nhất đứng trước.
function getWalletOptions(subtotal) {
    return readSavedCoupons()
        .map((code) => {
            const result = getCouponResult(code, subtotal, deliveryFee);
            const missing = Math.max(0, COUPONS[code].minOrder - subtotal);
            return {
                code,
                eligible: result.applied,
                savings: result.discount + (deliveryFee - result.shippingFee),
                missing,
                reason: missing ? `Mua thêm ${formatPrice(missing)}` : "Chỉ khi giao tận nơi"
            };
        })
        .sort((a, b) => (b.eligible - a.eligible) || (a.eligible ? b.savings - a.savings : a.missing - b.missing));
}

function renderCart() {
    const cart = getCart();
    const container = document.getElementById("cart-items");
    const empty = document.getElementById("empty-cart");
    const header = document.getElementById("cart-header");
    const bottom = document.getElementById("cart-bottom");
    document.getElementById("cart-count").textContent = cart.reduce((total, item) => total + Number(item.quantity || 0), 0);

    empty.hidden = cart.length > 0;
    header.hidden = cart.length === 0;
    bottom.hidden = cart.length === 0;
    if (!cart.length) {
        container.innerHTML = "";
        return;
    }

    container.innerHTML = cart.map((item) => `
        <div class="cart-item" data-id="${escapeHtml(item.id)}">
            <div class="product-info">
                <div class="product-image">${item.image ? `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}">` : "Ảnh bánh"}</div>
                <div><div class="product-name">${escapeHtml(item.name)}</div><div class="product-detail">${escapeHtml(item.detail || "Bánh Memori Cake")}</div>${item.note ? `<div class="product-detail"><strong>Ghi chú:</strong> ${escapeHtml(item.note)}</div>` : ""}</div>
            </div>
            <div class="price">${formatPrice(item.price)}</div>
            <div class="quantity"><button type="button" aria-label="Giảm số lượng" data-action="decrease">−</button><span>${item.quantity}</span><button type="button" aria-label="Tăng số lượng" data-action="increase">+</button></div>
            <div class="price">${formatPrice(item.price * item.quantity)}</div>
            <button type="button" class="remove-btn" data-action="remove">Xóa</button>
        </div>
    `).join("");
    updateSummary();
}

function updateSummary() {
    const summary = getOrderSummary();
    const message = document.getElementById("coupon-message");

    document.getElementById("subtotal").textContent = formatPrice(summary.subtotal);
    document.getElementById("gift-card-row").hidden = summary.giftCardFee === 0;
    document.getElementById("gift-card-fee").textContent = formatPrice(summary.giftCardFee);
    document.getElementById("shipping").textContent = summary.shippingFee ? formatPrice(summary.shippingFee) : "Miễn phí";
    document.getElementById("discount-label").textContent = `Ưu đãi ${couponCode}`;
    document.getElementById("discount").textContent = `-${formatPrice(summary.discount)}`;
    document.getElementById("discount-row").hidden = summary.discount === 0;
    document.getElementById("total").textContent = formatPrice(summary.total);
    document.getElementById("checkout-btn").disabled = summary.subtotal === 0;

    message.textContent = summary.coupon.message;
    message.classList.toggle("is-error", summary.coupon.isError);
    renderCouponWallet(summary.subtotal);
}

// Ví mã dạng nút chọn một: mỗi đơn chỉ dùng được 1 mã.
function renderCouponWallet(subtotal) {
    const wallet = document.getElementById("coupon-wallet");
    const options = getWalletOptions(subtotal);
    wallet.hidden = options.length === 0;
    if (!options.length) return;

    const hasChoice = options.filter((option) => option.eligible).length > 1;
    const fragment = document.createDocumentFragment();
    fragment.append(createCouponOption({ code: "", eligible: true }));
    options.forEach((option, index) => {
        fragment.append(createCouponOption({ ...option, isBest: index === 0 && option.eligible && hasChoice }));
    });
    document.getElementById("coupon-options").replaceChildren(fragment);
}

function createCouponOption(option) {
    const label = document.createElement("label");
    label.className = "coupon-option";
    label.classList.toggle("is-selected", option.code === couponCode);
    label.classList.toggle("is-disabled", !option.eligible);

    const input = document.createElement("input");
    input.type = "radio";
    input.name = "coupon-choice";
    input.value = option.code;
    input.checked = option.code === couponCode;
    input.disabled = !option.eligible;

    const body = document.createElement("span");
    body.className = "coupon-option-body";
    const name = document.createElement("strong");
    name.textContent = option.code || "Không dùng mã";
    body.append(name);
    if (option.isBest) {
        const tag = document.createElement("span");
        tag.className = "coupon-option-tag";
        tag.textContent = "Tiết kiệm nhất";
        body.append(tag);
    }
    if (option.code) {
        const detail = document.createElement("small");
        detail.textContent = describeCoupon(option.code);
        body.append(detail);
    }

    const value = document.createElement("span");
    value.className = "coupon-option-value";
    if (option.code) value.textContent = option.eligible ? `-${formatPrice(option.savings)}` : option.reason;

    label.append(input, body, value);
    return label;
}

function changeQty(id, delta) {
    const cart = getCart();
    const item = cart.find((product) => String(product.id) === String(id));
    if (!item) return;
    item.quantity = Math.min(MAX_QTY, Math.max(1, Number(item.quantity) + delta));
    saveCart(cart);
    renderCart();
}

// Chọn mã cho đơn (thay mã đang dùng, nếu có). Mã hợp lệ được cất vào ví.
function selectCoupon(code) {
    couponCode = code;
    document.getElementById("coupon-code").value = code;
    savePendingCoupon(code);
    addSavedCoupon(code);
    updateSummary();
}

function applyCoupon() {
    selectCoupon(document.getElementById("coupon-code").value.trim().toUpperCase());

    if (!couponCode) {
        const message = document.getElementById("coupon-message");
        message.textContent = "Vui lòng nhập mã giảm giá.";
        message.classList.add("is-error");
    }
}

// Viết thiệp cho đơn: thêm phí thiệp và hiện ô nhập lời chúc.
function toggleGiftCard() {
    const checked = document.getElementById("gift-card").checked;
    const message = document.getElementById("gift-card-message");
    giftCardFee = checked ? GIFT_CARD_FEE : 0;
    message.hidden = !checked;
    if (!checked) message.value = "";
    updateSummary();
}

function goToCheckout() {
    if (!getCart().length) return;
    const summary = getOrderSummary();
    const giftCard = giftCardFee > 0;
    localStorage.setItem("memoriCheckout", JSON.stringify({
        note: document.getElementById("shop-note").value,
        giftCard,
        giftCardFee,
        giftCardMessage: giftCard ? document.getElementById("gift-card-message").value.trim() : "",
        delivery: document.querySelector('input[name="delivery"]:checked').value,
        couponCode: COUPONS[couponCode] ? couponCode : "",
        shippingFee: summary.shippingFee,
        discount: summary.discount
    }));
    // Chưa đăng nhập thì đăng nhập trước, xong sẽ quay lại trang thanh toán (giỏ được giữ nguyên).
    window.location.href = getAuthSession() ? "../checkout-thanks/checkout.html" : LOGIN_FOR_CHECKOUT_URL;
}

document.getElementById("cart-items").addEventListener("click", (event) => {
    const button = event.target.closest("button[data-action]");
    if (!button) return;
    const id = button.closest(".cart-item").dataset.id;
    if (button.dataset.action === "remove") saveCart(getCart().filter((item) => String(item.id) !== id));
    if (button.dataset.action === "increase") changeQty(id, 1);
    if (button.dataset.action === "decrease") changeQty(id, -1);
    renderCart();
});

document.querySelectorAll('input[name="delivery"]').forEach((input) => {
    input.addEventListener("change", () => {
        deliveryFee = input.value === "delivery" ? DELIVERY_FEE : 0;
        document.querySelectorAll(".delivery-option").forEach((option) => option.classList.toggle("active", option.querySelector("input").checked));
        updateSummary();
    });
});

document.getElementById("gift-card").addEventListener("change", toggleGiftCard);

// Chọn mã trong ví; giao diện được vẽ lại nên trả focus về đúng nút vừa chọn.
document.getElementById("coupon-options").addEventListener("change", (event) => {
    const code = event.target.value;
    selectCoupon(code);
    document.querySelector(`#coupon-options input[value="${code}"]`)?.focus();
});

document.getElementById("coupon-btn").addEventListener("click", applyCoupon);
document.getElementById("coupon-code").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        applyCoupon();
    }
});
document.getElementById("checkout-btn").addEventListener("click", goToCheckout);

window.addToCart = function addToCart(product) {
    const cart = getCart();
    const existing = cart.find((item) => item.id === product.id);
    if (existing) existing.quantity += 1;
    else cart.push({ ...product, quantity: 1 });
    saveCart(cart);
    renderCart();
};

// Giữ lại mã đã chọn ở lần trước (và đưa vào ví nếu dữ liệu cũ chưa có).
addSavedCoupon(couponCode);
document.getElementById("coupon-code").value = couponCode;
renderCart();
