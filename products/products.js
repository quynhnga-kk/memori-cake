const productCards = Array.from(document.querySelectorAll(".product-card"));
const productsPerPage = 9;
let currentPage = 1;
let visibleCards = [...productCards];

function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("memoriCart") || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        console.error("Không thể đọc giỏ hàng:", error);
        return [];
    }
}

function saveCart(cart) {
    localStorage.setItem("memoriCart", JSON.stringify(cart));
}

function getCartQuantity(cart) {
    return cart.reduce((total, item) => total + Number(item.quantity ?? item.qty ?? 0), 0);
}

function updateCartBadge() {
    document.querySelectorAll(".cart-badge").forEach((badge) => {
        badge.textContent = getCartQuantity(getCart());
    });
}

function toNumber(price) {
    return Number(String(price).replace(/\D/g, "")) || 0;
}

const CATEGORY_LABELS = {
    birthday: "Bánh sinh nhật",
    mini: "Bánh Mini / Bento",
    "cupcake-tart": "Cupcake & Tart",
    "mousse-cheesecake": "Bánh Mousse & Cheesecakes",
    seasonal: "Bánh Theo Mùa / Tết",
    cookies: "Cookies",
    "bread-pastry": "Bread & Pastry"
};

const categoryFilter = document.querySelector("#categoryFilter");
const priceFilter = document.querySelector("#priceFilter");

function buildCategoryFilters() {
    const counts = new Map();
    productCards.forEach((card) => {
        const category = card.querySelector("h3")?.dataset.category;
        if (!CATEGORY_LABELS[category]) {
            console.error("Thiếu danh mục cho sản phẩm:", card.querySelector("h3")?.textContent.trim());
            return;
        }
        counts.set(category, (counts.get(category) || 0) + 1);
    });

    categoryFilter.innerHTML = `<li><label><input type="checkbox" value="all" checked> Tất cả bánh (${productCards.length})</label></li>`;
    Object.entries(CATEGORY_LABELS).forEach(([category, label]) => {
        const count = counts.get(category) || 0;
        if (!count) return;
        categoryFilter.insertAdjacentHTML(
            "beforeend",
            `<li><label><input type="checkbox" value="${category}"> ${label} (${count})</label></li>`
        );
    });
}

function getSelectedCategories() {
    const selected = Array.from(categoryFilter.querySelectorAll("input:checked")).map((input) => input.value);
    return selected.includes("all") ? [] : selected;
}

function matchesPrice(card) {
    const range = priceFilter.querySelector("input:checked")?.value || "all";
    const price = toNumber(card.querySelector(".price-current")?.textContent);
    if (range === "under-100000") return price < 100000;
    if (range === "100000-300000") return price >= 100000 && price < 300000;
    if (range === "300000-500000") return price >= 300000 && price <= 500000;
    if (range === "over-500000") return price > 500000;
    return true;
}

function applyFilters() {
    const search = document.querySelector("#search")?.value.trim().toLowerCase() || "";
    const categories = getSelectedCategories();

    visibleCards = productCards.filter((card) => {
        const name = card.querySelector("h3")?.textContent.toLowerCase() || "";
        const desc = card.querySelector(".desc")?.textContent.toLowerCase() || "";
        const category = card.querySelector("h3")?.dataset.category;
        const matchesSearch = !search || name.includes(search) || desc.includes(search);
        const matchesCategory = !categories.length || categories.includes(category);
        return matchesSearch && matchesCategory && matchesPrice(card);
    });

    applySorting();
    currentPage = 1;
    renderPage();
}

function applySorting() {
    const sortValue = document.querySelector("#sort")?.value;
    visibleCards.sort((a, b) => {
        const priceA = toNumber(a.querySelector(".price-current")?.textContent);
        const priceB = toNumber(b.querySelector(".price-current")?.textContent);
        const reviewsA = toNumber(a.querySelector(".rating .review-count, .rating span:not(.half-star)")?.textContent);
        const reviewsB = toNumber(b.querySelector(".rating .review-count, .rating span:not(.half-star)")?.textContent);
        let comparison = 0;
        if (sortValue === "price-asc") comparison = priceA - priceB;
        if (sortValue === "price-desc") comparison = priceB - priceA;
        if (sortValue === "reviews-desc") comparison = reviewsB - reviewsA;
        return comparison || productCards.indexOf(a) - productCards.indexOf(b);
    });
}

function renderPage() {
    const totalPages = Math.ceil(visibleCards.length / productsPerPage);
    currentPage = totalPages ? Math.min(currentPage, totalPages) : 1;
    const start = (currentPage - 1) * productsPerPage;
    const end = start + productsPerPage;

    productCards.forEach((card) => { card.style.display = "none"; });
    visibleCards.slice(start, end).forEach((card) => { card.style.display = "flex"; });

    const resultCount = document.querySelector(".result-count");
    if (resultCount) {
        if (!visibleCards.length) {
            resultCount.innerHTML = "Không tìm thấy <strong>0</strong> sản phẩm";
        } else {
            resultCount.innerHTML = `Hiển thị <strong>${start + 1}–${Math.min(end, visibleCards.length)}</strong> trên <strong>${visibleCards.length}</strong> sản phẩm phù hợp`;
        }
    }

    const pagination = document.querySelector(".pagination");
    if (!pagination) return;
    pagination.innerHTML = "";
    for (let page = 1; page <= totalPages; page += 1) {
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = page;
        button.classList.toggle("active", page === currentPage);
        button.addEventListener("click", () => {
            currentPage = page;
            renderPage();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
        pagination.appendChild(button);
    }
}

document.querySelector("#search")?.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", (event) => {
    const input = event.target;
    const allCheckbox = categoryFilter.querySelector('input[value="all"]');
    const categoryCheckboxes = Array.from(categoryFilter.querySelectorAll('input:not([value="all"])'));

    if (input.value === "all" && input.checked) {
        categoryCheckboxes.forEach((checkbox) => { checkbox.checked = false; });
    } else if (input.checked) {
        allCheckbox.checked = false;
    } else if (!categoryCheckboxes.some((checkbox) => checkbox.checked)) {
        allCheckbox.checked = true;
    }
    applyFilters();
});
priceFilter.addEventListener("change", applyFilters);
document.querySelector("#sort")?.addEventListener("change", applyFilters);

buildCategoryFilters();

function createProductId(card) {
    const name = card.querySelector("h3")?.textContent.trim() || "san-pham";
    return name.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function updateWishlistState() {
    let wishlist = [];
    try { wishlist = JSON.parse(localStorage.getItem("memoriWishlist") || "[]"); } catch (error) { wishlist = []; }
    productCards.forEach((card) => {
        const button = card.querySelector(".btn-wishlist");
        if (!button) return;
        const active = wishlist.includes(createProductId(card));
        button.classList.toggle("active", active);
        button.setAttribute("aria-pressed", String(active));
    });
}

productCards.forEach((card) => {
    const wishlistButton = card.querySelector(".btn-wishlist");
    wishlistButton?.addEventListener("click", () => {
        const id = createProductId(card);
        let wishlist = [];
        try { wishlist = JSON.parse(localStorage.getItem("memoriWishlist") || "[]"); } catch (error) { wishlist = []; }
        wishlist = wishlist.includes(id) ? wishlist.filter((item) => item !== id) : [...wishlist, id];
        localStorage.setItem("memoriWishlist", JSON.stringify(wishlist));
        updateWishlistState();
    });

    card.querySelector(".btn-add-cart")?.addEventListener("click", () => {
        const cart = getCart();
        const id = createProductId(card);
        const existing = cart.find((item) => (item.id || item.name) === id);
        if (existing) {
            existing.quantity = Math.min(99, Number(existing.quantity ?? existing.qty ?? 0) + 1);   // giỏ tối đa 99 mỗi món
            delete existing.qty;
        } else {
            cart.push({
                id,
                name: card.querySelector("h3")?.textContent.trim() || "",
                detail: "",
                image: card.querySelector(".img-placeholder img")?.getAttribute("src") || "",
                price: toNumber(card.querySelector(".price-current")?.textContent),
                quantity: 1
            });
        }
        saveCart(cart);
        updateCartBadge();
        const button = card.querySelector(".btn-add-cart");
        const originalText = button.textContent;
        button.textContent = "Đã thêm ✓";
        button.disabled = true;
        window.setTimeout(() => {
            button.textContent = originalText;
            button.disabled = false;
        }, 900);
    });
});

document.querySelectorAll(".product-card").forEach((card) => {
    const link = card.querySelector(".btn-detail");
    link?.addEventListener("click", (event) => {
        const img = card.querySelector(".img-placeholder img");
        const rating = card.querySelector(".rating");
        const badge = card.querySelector(".badge");
        const product = {
            name: card.querySelector("h3")?.textContent.trim() || "",
            category: card.querySelector("h3")?.dataset.category || "",
            hasSize: card.querySelector("h3")?.dataset.hasSize !== "false",
            image: img?.getAttribute("src") || "",
            desc: card.querySelector(".desc")?.textContent.replace(/[“”"]/g, "").trim() || "",
            price: card.querySelector(".price-current")?.textContent.trim() || "0đ",
            oldPrice: card.querySelector(".price-old")?.textContent.trim() || "",
            badge: badge?.textContent.trim() || "",
            badgeClass: badge ? badge.className.replace("badge", "").trim() : "",
            stars: rating?.dataset.stars || rating?.childNodes[0]?.textContent.trim() || "★★★★★",
            reviews: rating?.querySelector(".review-count, span:not(.half-star)")?.textContent.replace(/\D/g, "") || "0",
            sales: card.querySelector(".sales-count")?.dataset.sales || ""
        };
        localStorage.setItem("memoriProduct", JSON.stringify(product));
    });
});

updateWishlistState();
updateCartBadge();
applyFilters();
