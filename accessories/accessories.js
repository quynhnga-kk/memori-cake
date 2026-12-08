/* ==================== accessories.js ====================
   Card sản phẩm nằm sẵn trong accessories.html.
   JS chỉ lo: lọc, tìm kiếm, sắp xếp, phân trang, thêm giỏ. */

const CATS = {
    decor:   "Trang trí phông nền",
    balloon: "Bóng bay",
    photo:   "Chụp ảnh & hóa trang",
    cake:    "Phụ kiện bánh kem",
    tools:   "Dụng cụ hỗ trợ"
};

const PER_PAGE = 6;
const $ = id => document.getElementById(id);

const grid  = $("grid");
const cards = [...grid.querySelectorAll(".product-card")];
cards.forEach((c, i) => c.dataset.order = i);   // nhớ thứ tự gốc (Nổi bật nhất)

const state = { cats: new Set(), price: "all", q: "", sort: "featured", page: 1 };

/* ----- Giỏ hàng: dùng chung key memoriCart với trang chi tiết phụ kiện và trang giỏ hàng ----- */
const NEED_DIGITS = ["bong-so", "nen-so"];   // phải chọn số ở trang chi tiết mới tính được giá

function readCart() {
    try {
        const cart = JSON.parse(localStorage.getItem("memoriCart") || "[]");
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        console.error("Không thể đọc giỏ hàng:", error);
        return [];
    }
}

function cartCount() { return readCart().reduce((s, i) => s + Number(i.quantity ?? i.qty ?? 0), 0); }
function refreshBadge() { $("cartBadge").textContent = cartCount(); }

// Thêm 1 phụ kiện theo thông tin trên card (giá mặc định thấp nhất của sản phẩm).
function addCardToCart(card) {
    const id = card.dataset.id;
    const cart = readCart();
    const found = cart.find(i => i.id === id);
    if (found) found.quantity = Math.min(99, Number(found.quantity ?? found.qty ?? 0) + 1);   // giỏ tối đa 99 mỗi món
    else cart.push({
        key: id,
        id,
        name: card.querySelector("h3").textContent.trim(),
        detail: card.querySelector(".cat-tag").textContent.trim(),
        image: card.querySelector(".img-placeholder img").getAttribute("src"),
        price: +card.dataset.price,
        quantity: 1
    });
    localStorage.setItem("memoriCart", JSON.stringify(cart));
    refreshBadge();
}

/* ----- Sidebar danh mục + chip (đếm số lượng từ card trong HTML) ----- */
function buildFilters() {
    let html  = `<li><label><input type="checkbox" data-cat="all" checked> Tất cả phụ kiện (${cards.length})</label></li>`;
    let chips = `<button class="chip active" data-cat="all">Tất cả</button>`;
    for (const k in CATS) {
        const n = cards.filter(c => c.dataset.cat === k).length;
        if (!n) continue;
        html  += `<li><label><input type="checkbox" data-cat="${k}"> ${CATS[k]} (${n})</label></li>`;
        chips += `<button class="chip" data-cat="${k}">${CATS[k]}</button>`;
    }
    $("catFilter").innerHTML = html;
    $("chips").innerHTML = chips;
}

function syncCatUI() {
    const none = state.cats.size === 0;
    document.querySelectorAll("#catFilter input").forEach(i => {
        i.checked = i.dataset.cat === "all" ? none : state.cats.has(i.dataset.cat);
    });
    document.querySelectorAll(".chip").forEach(c => {
        c.classList.toggle("active", c.dataset.cat === "all" ? none : state.cats.has(c.dataset.cat));
    });
}

function toggleCat(cat) {
    if (cat === "all") state.cats.clear();
    else state.cats.has(cat) ? state.cats.delete(cat) : state.cats.add(cat);
    state.page = 1;
    syncCatUI();
    render();
}

/* ----- Lọc + sắp xếp ----- */
function getList() {
    const q = state.q.trim().toLowerCase();

    const list = cards.filter(c => {
        const price = +c.dataset.price;
        const text  = c.querySelector("h3").textContent + " " + c.querySelector(".desc").textContent;
        return (state.cats.size === 0 || state.cats.has(c.dataset.cat))
            && matchesPrice(price)
            && (!q || text.toLowerCase().includes(q));
    });

    const originalOrder = (a, b) => +a.dataset.order - +b.dataset.order;
    const by = {
        featured: originalOrder,
        asc:      (a, b) => a.dataset.price - b.dataset.price || originalOrder(a, b),
        desc:     (a, b) => b.dataset.price - a.dataset.price || originalOrder(a, b),
        best:     (a, b) => b.dataset.sold - a.dataset.sold || originalOrder(a, b)
    };
    return list.sort(by[state.sort] || by.featured);
}

function matchesPrice(price) {
    if (state.price === "under-30000") return price < 30000;
    if (state.price === "30000-60000") return price >= 30000 && price < 60000;
    if (state.price === "60000-100000") return price >= 60000 && price <= 100000;
    if (state.price === "over-100000") return price > 100000;
    return true;
}

/* ----- Hiển thị ----- */
function render() {
    const list  = getList();
    const pages = Math.max(1, Math.ceil(list.length / PER_PAGE));
    if (state.page > pages) state.page = pages;
    const start = (state.page - 1) * PER_PAGE;
    const slice = list.slice(start, start + PER_PAGE);

    cards.forEach(c => c.hidden = true);
    slice.forEach(c => { c.hidden = false; grid.appendChild(c); });   // appendChild để đúng thứ tự sắp xếp
    $("noResult").hidden = list.length > 0;
    grid.appendChild($("noResult"));

    $("resultCount").innerHTML = list.length
        ? `Hiển thị <strong>${start + 1}–${start + slice.length}</strong> trên <strong>${list.length}</strong> sản phẩm`
        : `Hiển thị <strong>0</strong> sản phẩm`;

    $("pagination").innerHTML = pages > 1
        ? Array.from({ length: pages }, (_, i) =>
            `<button class="${i + 1 === state.page ? "active" : ""}" data-page="${i + 1}">${i + 1}</button>`).join("")
        : "";
}

/* ----- Thông báo nhỏ ----- */
function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.id);
    toast.id = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ----- Sự kiện ----- */
document.addEventListener("click", e => {
    const chip = e.target.closest(".chip");
    if (chip) return toggleCat(chip.dataset.cat);

    const pg = e.target.closest("[data-page]");
    if (pg) {
        state.page = +pg.dataset.page;
        render();
        return window.scrollTo({ top: 200, behavior: "smooth" });
    }

    const w = e.target.closest(".btn-wishlist");
    if (w) return w.classList.toggle("active");

    const add = e.target.closest(".btn-add-cart");
    if (add) {
        const card = add.closest(".product-card");
        if (NEED_DIGITS.includes(card.dataset.id)) return location.assign(card.querySelector(".btn-detail").href);
        addCardToCart(card);
        toast("Đã thêm “" + card.querySelector("h3").textContent + "” vào giỏ");
    }
});

$("catFilter").addEventListener("change", e => { if (e.target.dataset.cat) toggleCat(e.target.dataset.cat); });
$("priceFilter").addEventListener("change", e => { state.price = e.target.value; state.page = 1; render(); });
$("search").addEventListener("input", e => { state.q = e.target.value; state.page = 1; render(); });
$("sort").addEventListener("change", e => { state.sort = e.target.value; state.page = 1; render(); });

buildFilters();
render();
refreshBadge();
