function formatPrice(num) {
        return num.toLocaleString("vi-VN") + "đ";
    }

    // Chữ khách nhập (tên, địa chỉ…) hiển thị đúng nguyên văn, không bị hiểu thành thẻ HTML
    function escapeHtml(value) {
        return String(value).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
    }

    function formatDate(dateStr) {
        if (!dateStr) return "—";
        const d = new Date(dateStr + "T00:00:00");   // đọc theo giờ máy, tránh lệch ngày do múi giờ
        return d.toLocaleDateString("vi-VN");
    }

    function renderOrderInfo() {
        const orderData = localStorage.getItem("memoriLastOrder");
        const container = document.getElementById("order-details");
        const orderInfoBox = document.getElementById("order-info");

        if (!orderData) {
            // Không có đơn hàng → ẩn phần chi tiết
            orderInfoBox.style.display = "none";
            return;
        }

        let order;
        try {
            order = JSON.parse(orderData);
        } catch (error) {
            console.error("Không thể đọc đơn hàng:", error);
        }
        if (!order || typeof order !== "object") {
            orderInfoBox.style.display = "none";
            return;
        }
        const customer = order.customer || {};
        const cart = order.cart || [];
        const checkoutInfo = order.checkoutInfo || {};
        // Tính toán (đơn cũ chỉ lưu phần trăm giảm, đơn mới lưu sẵn số tiền giảm)
        const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const shipping = checkoutInfo.shippingFee || 0;
        const discountAmount = Number.isFinite(Number(checkoutInfo.discountAmount))
            ? Number(checkoutInfo.discountAmount)
            : Math.round(subtotal * (order.discountPercent || 0) / 100);
        const giftCardFee = checkoutInfo.giftCard ? Number(checkoutInfo.giftCardFee) || 0 : 0;
        const total = subtotal + giftCardFee + shipping - discountAmount;

        // Phương thức thanh toán
        const paymentMap = {
            bank: "Chuyển khoản ngân hàng",
            card: "Thẻ tín dụng / ghi nợ",
            momo: "Ví điện tử",
            cod: "Thanh toán khi nhận hàng (COD)"
        };

        let itemsHtml = cart.map(item => `
            <div class="order-item">
                <span>${escapeHtml(item.name)} × ${item.quantity}</span>
                <span>${formatPrice(item.price * item.quantity)}</span>
            </div>
        `).join("");

        container.innerHTML = `
            <div class="info-row">
                <span class="label">Người nhận</span>
                <span class="value">${escapeHtml(customer.fullname || "—")}</span>
            </div>
            <div class="info-row">
                <span class="label">Số điện thoại</span>
                <span class="value">${escapeHtml(customer.phone || "—")}</span>
            </div>
            <div class="info-row">
                <span class="label">Địa chỉ</span>
                <span class="value">${escapeHtml(customer.address || "—")}</span>
            </div>
            <div class="info-row">
                <span class="label">Ngày nhận</span>
                <span class="value">${formatDate(customer.date)} • ${escapeHtml(customer.time || "")}</span>
            </div>
            <div class="info-row">
                <span class="label">Thanh toán</span>
                <span class="value">${escapeHtml(paymentMap[order.payment] || order.payment)}</span>
            </div>

            <div class="order-items">
                ${itemsHtml}
            </div>

            <div class="total-line">
                <span>Tổng cộng</span>
                <span>${formatPrice(total)}</span>
            </div>
        `;
    }

    document.addEventListener("DOMContentLoaded", renderOrderInfo);