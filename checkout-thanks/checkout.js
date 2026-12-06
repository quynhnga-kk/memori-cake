const DELIVERY_FEE = 30000;
const GIFT_CARD_FEE = 10000;
const CART_KEY = "memoriCart";
const PENDING_COUPON_KEY = "memoriPendingCoupon";
const SAVED_COUPONS_KEY = "memoriSavedCoupons";
const LOGIN_FOR_CHECKOUT_URL = "../login-register/login.html?redirect=checkout";

// Danh sách mã giảm giá trên trang chủ — giữ giống hệt bản trong cart/cart.js.
const COUPONS = {
    MEMORI10: { type: "percent", value: 10, minOrder: 300000, maxDiscount: 100000 },
    MEMORISHIP: { type: "shipping", minOrder: 300000 },
    MEMORI30: { type: "amount", value: 30000, minOrder: 350000 },
    MEMORI50: { type: "amount", value: 50000, minOrder: 500000 },
    MEMORI15: { type: "percent", value: 15, minOrder: 800000, maxDiscount: 150000 },
    MEMORI100: { type: "amount", value: 100000, minOrder: 1000000 }
};

// Chặn vào thẳng trang thanh toán: phải đăng nhập và giỏ phải có hàng.
if (!getAuthSession()) window.location.replace(LOGIN_FOR_CHECKOUT_URL);
else if (!readCart().length) window.location.replace("../cart/cart.html");

let cart = readCart();
let checkoutInfo = readCheckoutInfo();
let deliveryFee = getDeliveryFee(checkoutInfo);
let couponCode = getSavedCouponCode(checkoutInfo);
let giftCardFee = checkoutInfo.giftCard ? Number(checkoutInfo.giftCardFee || GIFT_CARD_FEE) : 0;

function readStorageJson(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch (error) {
        console.error(`Không thể đọc dữ liệu ${key}:`, error);
        return fallback;
    }
}

function readCart() {
    const stored = readStorageJson(CART_KEY, []);
    if (!Array.isArray(stored)) return [];
    return stored.filter((item) => item && typeof item === "object").map((item) => ({
        ...item,
        quantity: Math.max(1, Number(item.quantity ?? item.qty ?? 1) || 1),
        price: Math.max(0, Number(item.price) || 0),
        detail: item.detail || item.size || ""
    }));
}

// Mã đã dùng cho đơn thì bỏ khỏi ví mã.
function removeSavedCoupon(code) {
    const saved = readStorageJson(SAVED_COUPONS_KEY, []);
    if (!Array.isArray(saved) || !code) return;
    localStorage.setItem(SAVED_COUPONS_KEY, JSON.stringify(saved.filter((item) => item !== code)));
}

function readCheckoutInfo() {
    const stored = readStorageJson("memoriCheckout", {});
    return stored && typeof stored === "object" ? stored : {};
}

// Phí giao gốc theo cách nhận hàng đã chọn ở giỏ (trước khi trừ mã miễn phí giao hàng).
function getDeliveryFee(info) {
    if (info.delivery === "pickup") return 0;
    if (info.delivery === "delivery") return DELIVERY_FEE;
    return Number(info.shippingFee) === 0 ? 0 : DELIVERY_FEE;
}

// Dữ liệu cũ chỉ lưu số tiền giảm (luôn là MEMORI10), chưa lưu mã.
function getSavedCouponCode(info) {
    const code = String(info.couponCode || "").trim().toUpperCase();
    if (code) return code;
    return Number(info.discount) > 0 ? "MEMORI10" : "";
}

function formatPrice(value) {
    return `${Math.max(0, Number(value) || 0).toLocaleString("vi-VN")}đ`;
}

function getSubtotal() {
    return cart.reduce((total, item) => total + item.price * item.quantity, 0);
}

// Tính ưu đãi của một mã cho đơn hiện tại — giữ giống hệt bản trong cart/cart.js.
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

function updateSummary() {
    const summary = getOrderSummary();
    const message = document.getElementById("coupon-message");

    document.getElementById("subtotal").textContent = formatPrice(summary.subtotal);
    document.getElementById("gift-card-row").style.display = summary.giftCardFee ? "flex" : "none";
    document.getElementById("gift-card-fee").textContent = formatPrice(summary.giftCardFee);
    document.getElementById("shipping").textContent = summary.shippingFee ? formatPrice(summary.shippingFee) : "Miễn phí";
    document.getElementById("discount").textContent = `-${formatPrice(summary.discount)}`;
    document.getElementById("discount-row").style.display = summary.discount ? "flex" : "none";
    document.getElementById("total").textContent = formatPrice(summary.total);

    message.textContent = summary.coupon.message;
    message.classList.toggle("error", summary.coupon.isError);
}

function renderCart() {
    const itemsContainer = document.getElementById("order-items");
    const confirmButton = document.getElementById("confirm-btn");
    const badge = document.getElementById("cart-badge");
    badge.textContent = cart.reduce((total, item) => total + item.quantity, 0);
    confirmButton.disabled = cart.length === 0;

    if (!cart.length) {
        const empty = document.createElement("div");
        empty.className = "empty-order";
        empty.textContent = "Giỏ hàng của bạn đang trống. ";
        const link = document.createElement("a");
        link.href = "../products/products.html";
        link.textContent = "Khám phá sản phẩm";
        empty.appendChild(link);
        itemsContainer.replaceChildren(empty);
        updateSummary();
        return;
    }

    const fragment = document.createDocumentFragment();
    cart.forEach((item) => {
        const row = document.createElement("div");
        row.className = "product-item";

        const imageBox = document.createElement("div");
        imageBox.className = "product-image";
        if (item.image) {
            const image = document.createElement("img");
            image.src = item.image;
            image.alt = item.name || "Sản phẩm Memori Cake";
            imageBox.appendChild(image);
        } else {
            imageBox.textContent = "Ảnh bánh";
        }

        const info = document.createElement("div");
        info.className = "product-info";
        const name = document.createElement("div");
        name.className = "product-name";
        name.textContent = item.name || "Bánh Memori Cake";
        const detail = document.createElement("div");
        detail.className = "product-detail";
        detail.textContent = item.detail || "Bánh Memori Cake";
        const quantity = document.createElement("div");
        quantity.className = "quantity";
        quantity.textContent = `Số lượng: ${item.quantity}`;
        info.append(name, detail, quantity);

        const price = document.createElement("div");
        price.className = "product-price";
        price.textContent = formatPrice(item.price * item.quantity);
        row.append(imageBox, info, price);
        fragment.appendChild(row);
    });

    itemsContainer.replaceChildren(fragment);
    updateSummary();
}

function setPaymentDisplay() {
    const selected = document.querySelector('input[name="payment"]:checked');
    const qrBox = document.getElementById("qrBox");
    qrBox.hidden = !selected || selected.value !== "bank";
    document.querySelectorAll(".payment-option").forEach((option) => {
        option.classList.toggle("selected", option.querySelector("input").checked);
    });
}

// Nhận tại cửa hàng thì không bắt buộc nhập địa chỉ giao hàng.
function setAddressRequirement() {
    if (checkoutInfo.delivery !== "pickup") return;
    const address = document.getElementById("address");
    address.required = false;
    address.placeholder = "Nhận tại cửa hàng – không cần nhập địa chỉ";
    document.querySelector('label[for="address"]').textContent = "Địa chỉ giao hàng (không bắt buộc)";
}

// Nhận bánh trong hôm nay thì khóa các khung giờ đã qua.
function updateTimeSlots() {
    const select = document.getElementById("time");
    const isToday = dateInput.value === dateInput.min;
    const hour = new Date().getHours();
    [...select.options].forEach((option) => {
        const endHour = parseInt(option.textContent.split("-")[1], 10);
        option.disabled = isToday && hour >= endHour;
    });
    if (select.selectedOptions[0]?.disabled) {
        const free = [...select.options].find((option) => !option.disabled);
        select.selectedIndex = free ? free.index : -1;
    }
}

function applyCoupon() {
    const input = document.getElementById("coupon-code");
    couponCode = input.value.trim().toUpperCase();
    input.value = couponCode;
    updateSummary();

    if (!couponCode) {
        const message = document.getElementById("coupon-message");
        message.textContent = "Vui lòng nhập mã giảm giá.";
        message.classList.add("error");
    }
}

function confirmOrder() {
    const form = document.getElementById("checkout-form");
    if (!cart.length) {
        window.location.href = "../cart/cart.html";
        return;
    }
    if (!form.reportValidity()) return;

    const payment = document.querySelector('input[name="payment"]:checked');
    if (!payment) {
        document.querySelector(".payment-list").scrollIntoView({ behavior: "smooth", block: "center" });
        return;
    }

    const customer = {
        fullname: document.getElementById("fullname").value.trim(),
        phone: document.getElementById("phone").value.trim(),
        address: document.getElementById("address").value.trim(),
        district: document.getElementById("district").value,
        date: document.getElementById("date").value,
        time: document.getElementById("time").value,
        email: document.getElementById("email").value.trim()
    };
    const summary = getOrderSummary();
    const order = {
        customer,
        cart,
        payment: payment.value,
        checkoutInfo: {
            ...checkoutInfo,
            note: document.getElementById("note").value.trim(),
            couponCode: summary.coupon.applied ? couponCode : "",
            shippingFee: summary.shippingFee,
            discountAmount: summary.discount
        }
    };

    try {
        localStorage.setItem("memoriLastOrder", JSON.stringify(order));
        localStorage.removeItem(CART_KEY);
        localStorage.removeItem("memoriCheckout");
        localStorage.removeItem(PENDING_COUPON_KEY);
        removeSavedCoupon(order.checkoutInfo.couponCode);
    } catch (error) {
        console.error("Không thể lưu đơn hàng:", error);
        window.alert("Không thể lưu đơn hàng. Vui lòng kiểm tra dung lượng trình duyệt và thử lại.");
        return;
    }
    window.location.href = "thanks.html";
}

document.querySelectorAll('input[name="payment"]').forEach((input) => {
    input.addEventListener("change", setPaymentDisplay);
});
document.getElementById("coupon-btn").addEventListener("click", applyCoupon);
document.getElementById("coupon-code").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
        event.preventDefault();
        applyCoupon();
    }
});
document.getElementById("confirm-btn").addEventListener("click", confirmOrder);
document.getElementById("date").addEventListener("change", updateTimeSlots);

document.getElementById("note").value = checkoutInfo.note || "";
document.getElementById("coupon-code").value = couponCode;

const dateInput = document.getElementById("date");
const today = new Date();
dateInput.min = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
updateTimeSlots();
setAddressRequirement();
setPaymentDisplay();
renderCart();