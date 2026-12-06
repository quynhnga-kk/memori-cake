const CART_KEY = "memoriCart";
const REVEAL_STEP = 150;

// Đọc giỏ hàng để hiện số lượng trên menu
function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        console.error("Không thể đọc giỏ hàng:", error);
        return [];
    }
}

function updateCartBadge() {
    const count = getCart().reduce((total, item) => total + Number(item.quantity ?? item.qty ?? 0), 0);
    document.getElementById("cart-count").textContent = count;
}

// Khi một nhóm [data-reveal-group] cuộn tới, các khối [data-reveal] bên trong hiện dần lần lượt
function revealInOrder(group) {
    group.querySelectorAll("[data-reveal]").forEach((item, index) => {
        window.setTimeout(() => item.classList.add("is-visible"), index * REVEAL_STEP);
    });
}

function watchRevealGroups() {
    const groups = document.querySelectorAll("[data-reveal-group]");

    // Trình duyệt cũ không có IntersectionObserver thì hiện hết luôn
    if (!("IntersectionObserver" in window)) {
        groups.forEach(revealInOrder);
        return;
    }

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            revealInOrder(entry.target);
            observer.unobserve(entry.target);
        });
    }, { threshold: .15 });

    groups.forEach((group) => observer.observe(group));
}

updateCartBadge();
watchRevealGroups();
