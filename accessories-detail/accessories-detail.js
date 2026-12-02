/* ==================== accessories-detail.js ====================
   Trang chi tiết phụ kiện: đọc ?id=... trên URL, hiển thị các mẫu (Set 01, 02...),
   chọn mẫu / màu / số, tính tiền và thêm vào giỏ.
   Cách thêm mẫu mới: thêm 1 dòng vào mảng options của sản phẩm tương ứng. */

const IMG = "../images/Images/";
const CATS = {
    decor: "Trang trí phông nền", balloon: "Bóng bay", photo: "Chụp ảnh & hóa trang",
    cake: "Phụ kiện bánh kem", gift: "Quà tặng", tools: "Dụng cụ hỗ trợ"
};

/* ui: "thumbs" = chọn bằng ảnh | "swatch" = chọn bằng ô màu | "chips" = nút chữ | "none" = chỉ 1 lựa chọn
   option: { id, name, price, img, color, inc, digits }
   digits:true  => cho chọn số, giá = price × số chữ số   */
const PRODUCTS = {
    "set-trang-tri": {
        name: "Set Trang Trí Sinh Nhật", cat: "decor", emoji: "🎀", stars: 5, reviews: 31, ui: "thumbs", label: "Chọn mẫu set",
        desc: "Set trang trí trọn gói gồm rèm kim tuyến, bóng bay và dây chữ đồng bộ tông màu. Chỉ cần treo lên là có góc chụp ảnh xinh.",
        options: [
            { id: "set-01", name: "Set 01 – Hồng bạc",        price: 180000, img: "Set 01.jpg", inc: "Gồm: rèm kim tuyến bạc, dây cờ Happy Birthday hồng, 5 bóng tim hồng & bạc." },
            { id: "set-02", name: "Set 02 – Bạc đen",         price: 220000, img: "Set 02.jpg", inc: "Gồm: rèm bạc, bóng chữ Happy Birthday bạc, bóng tim bạc, nơ đen." },
            { id: "set-03", name: "Set 03 – Pastel xanh",     price: 190000, img: "Set 03.jpg", inc: "Gồm: rèm xanh pastel, bóng macaron, dây cờ trắng." },
            { id: "set-04", name: "Set 04 – Vàng gold",       price: 210000, img: "Set 04.jpg", inc: "Gồm: rèm vàng gold, bóng chữ vàng, bóng số vàng." },
            { id: "set-05", name: "Set 05 – Trắng tinh khôi", price: 170000, img: "Set 05.jpg", inc: "Gồm: rèm trắng ngọc trai, bóng trắng, dây đèn LED." },
            { id: "set-06", name: "Set 06 – Hồng pastel",     price: 185000, img: "Set 06.jpg", inc: "Gồm: backdrop hồng pastel, bóng tim, dây cờ ren." },
            { id: "set-07", name: "Set 07", price: 180000, img: "Set 07.jpg", inc: "Bộ trang trí theo mẫu Set 07." },
            { id: "set-08", name: "Set 08", price: 180000, img: "Set 08.jpg", inc: "Bộ trang trí theo mẫu Set 08." },
            { id: "set-09", name: "Set 09", price: 180000, img: "Set 09.jpg", inc: "Bộ trang trí theo mẫu Set 09." },
            { id: "set-10", name: "Set 10", price: 180000, img: "Set 10.jpg", inc: "Bộ trang trí theo mẫu Set 10." },
            { id: "set-11", name: "Set 11", price: 180000, img: "Set 11.jpg", inc: "Bộ trang trí theo mẫu Set 11." },
            { id: "set-12", name: "Set 12", price: 180000, img: "Set 12.jpg", inc: "Bộ trang trí theo mẫu Set 12." },
            { id: "set-13", name: "Set 13", price: 180000, img: "Set 13.jpg", inc: "Bộ trang trí theo mẫu Set 13." },
            { id: "set-14", name: "Set 14", price: 180000, img: "Set 14.jpg", inc: "Bộ trang trí theo mẫu Set 14." },
            { id: "set-15", name: "Set 15", price: 180000, img: "Set 15.jpg", inc: "Bộ trang trí theo mẫu Set 15." },
            { id: "set-16", name: "Set 16", price: 180000, img: "Set 16.jpg", inc: "Bộ trang trí theo mẫu Set 16." }
        ]
    },
    "day-chu": {
        name: "Dây Chữ Happy Birthday", cat: "decor", emoji: "🔤", stars: 4, reviews: 27, ui: "thumbs", label: "Chọn mã mẫu",
        desc: "Dây chữ Happy Birthday giấy cứng, in nhũ sang trọng. Chọn kiểu theo mã mẫu trong ảnh.",
        options: [
            { id: "day-chu-01", name: "Mã 01", price: 35000, img: "Dây chữ 01.jpg" },
            { id: "day-chu-02", name: "Mã 02", price: 35000, img: "Dây chữ 02.jpg" },
            { id: "day-chu-03", name: "Mã 03", price: 35000, img: "Dây chữ 03.jpg" },
            { id: "day-chu-04", name: "Mã 04", price: 35000, img: "Dây chữ 04.jpg" },
            { id: "day-chu-05", name: "Mã 05", price: 35000, img: "Dây chữ 05.jpg" },
            { id: "day-chu-06", name: "Mã 06", price: 35000, img: "Dây chữ 06.jpg" },
            { id: "day-chu-07", name: "Mã 07", price: 35000, img: "Dây chữ 07.jpg" },
            { id: "day-chu-08", name: "Mã 08", price: 35000, img: "Dây chữ 08.jpg" },
            { id: "day-chu-09", name: "Mã 09", price: 35000, img: "Dây chữ 09.jpg" },
            { id: "day-chu-10", name: "Mã 10", price: 35000, img: "Dây chữ 10.jpg" }
        ]
    },
    "day-co": {
        name: "Dây Cờ", cat: "decor", emoji: "🚩", stars: 4, reviews: 19, ui: "thumbs", label: "Chọn mã mẫu",
        desc: "Dây cờ trang trí nhiều mẫu. Chọn kiểu theo mã trong ảnh.",
        options: [
            { id: "day-co-01", name: "Mã 01", price: 25000, img: "Dây cờ 01.jpg" },
            { id: "day-co-02", name: "Mã 02", price: 25000, img: "Dây cờ 02.jpg" },
            { id: "day-co-03", name: "Mã 03", price: 25000, img: "Dây cờ 03.webp" },
            { id: "day-co-04", name: "Mã 04", price: 25000, img: "Dây cờ 04.webp" },
            { id: "day-co-05", name: "Mã 05", price: 25000, img: "Dây cờ 05.jpg" },
            { id: "day-co-06", name: "Mã 06", price: 25000, img: "Dây cờ 06.jpg" },
            { id: "day-co-07", name: "Mã 07", price: 25000, img: "Dây cờ 07.jpg" },
            { id: "day-co-08", name: "Mã 08", price: 25000, img: "Dây cờ 08.jpg" },
            { id: "day-co-09", name: "Mã 09", price: 25000, img: "Dây cờ 09.jpg" },
            { id: "day-co-10", name: "Mã 10", price: 25000, img: "Dây cờ 10.jpg" }
        ]
    },
    "den-led": {
        name: "Đèn LED Trang Trí", cat: "decor", emoji: "💡", stars: 5, reviews: 44, ui: "thumbs", label: "Chọn mẫu đèn",
        desc: "Đèn LED trang trí với nhiều kiểu dáng. Chọn mẫu theo tên ảnh.",
        options: [
            { id: "den-led-co-ban", name: "Đèn Led cơ bản", price: 65000, img: "Đèn Led cơ bản.jpg" },
            { id: "den-led-bong-tuyet", name: "Đèn Led bông tuyết", price: 65000, img: "Đèn Led bông tuyết.jpg" },
            { id: "den-led-bong-den", name: "Đèn Led bóng đèn", price: 65000, img: "Đèn Led bóng đèn.jpg" },
            { id: "den-led-ngoi-sao", name: "Đèn Led ngôi sao", price: 65000, img: "Đèn Led ngôi sao.jpg" },
            { id: "den-led-mix-trang-sao", name: "Đèn Led mix trăng sao", price: 65000, img: "Đèn Led mix trăng sao.jpg" },
            { id: "den-led-sao-to", name: "Đèn Led sao to", price: 65000, img: "Đèn Led sao to.jpg" }
        ]
    },
    "bong-so": {
        name: "Bóng Số", cat: "balloon", emoji: "🔢", stars: 4, reviews: 36, ui: "swatch", label: "Chọn màu bóng số",
        desc: "Chọn màu bóng số, sau đó chọn số từ 0–9. Giá tính theo từng chữ số.",
        options: [
            { id: "nau-dat", name: "Nâu đất", price: 40000, color: "linear-gradient(135deg,#c58a65,#75452f)", img: "Bóng số-Nâu đất.jpg", digits: true },
            { id: "hong-gold", name: "Hồng gold", price: 40000, color: "linear-gradient(135deg,#f6a8bb,#d5ad4a)", img: "Bóng số-Hồng gold.jpg", digits: true },
            { id: "hong-bac", name: "Hồng bạc", price: 40000, color: "linear-gradient(135deg,#f6b6c7,#c5c7cc)", img: "Bóng số-Hồng bạc.jpg", digits: true },
            { id: "bac", name: "Bạc", price: 40000, color: "linear-gradient(135deg,#f2f2f2,#9a9a9a)", img: "Bóng số-Bạc.jpg", digits: true },
            { id: "be", name: "Be", price: 40000, color: "linear-gradient(135deg,#f5e6cf,#cbb89c)", img: "Bóng số-Be.jpg", digits: true },
            { id: "vang-gold", name: "Vàng gold", price: 40000, color: "linear-gradient(135deg,#f3dc8c,#c9962b)", img: "Bóng số-Vàng gold.jpg", digits: true },
            { id: "trang", name: "Trắng", price: 40000, color: "linear-gradient(135deg,#fff,#d7d7d7)", img: "Bóng số-Trắng.jpg", digits: true },
            { id: "nau", name: "Nâu", price: 40000, color: "linear-gradient(135deg,#ad795a,#62402e)", img: "Bóng số-Nâu.jpg", digits: true },
            { id: "den", name: "Đen", price: 40000, color: "linear-gradient(135deg,#555,#111)", img: "Bóng số-Đen.jpg", digits: true },
            { id: "do", name: "Đỏ", price: 40000, color: "linear-gradient(135deg,#ff6b6b,#a4141a)", img: "Bóng số-Đỏ.jpg", digits: true }
        ]
    },
    "mu-sinh-nhat": {
        name: "Mũ Sinh Nhật", cat: "photo", emoji: "🎉", stars: 4, reviews: 40, ui: "thumbs", label: "Chọn kiểu mũ",
        desc: "Mũ giấy in họa tiết, set nhiều chiếc, vừa đầu cả bé và người lớn.",
        options: [
            { id: "kieu-01", name: "Kiểu 01 – Pastel",    price: 30000, img: "acc-mu-01.jpg" },
            { id: "kieu-02", name: "Kiểu 02 – Vàng gold", price: 32000, img: "acc-mu-02.jpg" },
            { id: "kieu-03", name: "Kiểu 03 – Hoạt hình", price: 30000, img: "acc-mu-03.jpg" },
            { id: "kieu-04", name: "Kiểu 04 – Đen trắng", price: 30000, img: "acc-mu-04.jpg" }
        ]
    },
    "vuong-mien": {
        name: "Vương Miện", cat: "photo", emoji: "👑", stars: 5, reviews: 52, ui: "swatch", label: "Chọn màu vương miện",
        desc: "Vương miện ánh kim cho bé và cả người lớn, nhẹ và có thể chỉnh vòng đầu.",
        options: [
            { id: "gold", name: "Vàng gold", price: 35000, color: "linear-gradient(135deg,#f3dc8c,#c9962b)", img: "acc-vuong-mien-gold.jpg" },
            { id: "bac",  name: "Bạc",       price: 35000, color: "linear-gradient(135deg,#f2f2f2,#9a9a9a)", img: "acc-vuong-mien-bac.jpg" },
            { id: "hong", name: "Hồng",      price: 35000, color: "linear-gradient(135deg,#f9c0cf,#e0708c)", img: "acc-vuong-mien-hong.jpg" },
            { id: "pha-le", name: "Đính đá pha lê", price: 55000, color: "linear-gradient(135deg,#fff,#cfe3ff)", img: "acc-vuong-mien-phale.jpg" }
        ]
    },
    "kinh-vui-nhon": {
        name: "Kính Vui Nhộn", cat: "photo", emoji: "🕶️", stars: 4, reviews: 21, ui: "thumbs", label: "Chọn kiểu kính",
        desc: "Kính nhựa nhiều hình dáng, nhẹ và an toàn, chụp ảnh cực vui.",
        options: [
            { id: "ngoi-sao", name: "Ngôi sao",  price: 32000, img: "acc-kinh-01.jpg" },
            { id: "trai-tim", name: "Trái tim",  price: 32000, img: "acc-kinh-02.jpg" },
            { id: "tron",     name: "Tròn to",   price: 32000, img: "acc-kinh-03.jpg" },
            { id: "so-tuoi",  name: "Số tuổi",   price: 38000, img: "acc-kinh-04.jpg" }
        ]
    },
    "hashtag": {
        name: "Hashtag Cầm Tay", cat: "photo", emoji: "🪧", stars: 5, reviews: 33, ui: "thumbs", label: "Chọn mẫu bảng",
        desc: "Bảng chụp ảnh in sẵn câu chúc, kèm que cầm.",
        options: [
            { id: "kieu-01", name: "Kiểu 01 – Happy Birthday", price: 22000, img: "acc-hashtag-01.jpg" },
            { id: "kieu-02", name: "Kiểu 02 – Queen of the day", price: 22000, img: "acc-hashtag-02.jpg" },
            { id: "kieu-03", name: "Kiểu 03 – #Memori", price: 22000, img: "acc-hashtag-03.jpg" },
            { id: "kieu-04", name: "Kiểu 04 – Tự viết (bảng trắng)", price: 25000, img: "acc-hashtag-04.jpg" }
        ]
    },
    "nen-so": {
        name: "Nến Số / Nến Kiểu", cat: "cake", emoji: "🕯️", stars: 5, reviews: 88, ui: "thumbs", label: "Chọn loại nến",
        desc: "Nến cắm bánh nhiều kiểu. Chọn \"Nến số\" rồi bấm chữ số để ghép tuổi, giá tính theo số chữ số.",
        options: [
            { id: "so-hong",  name: "Nến số – Hồng",       price: 15000, img: "acc-nen-so-hong.jpg",  digits: true },
            { id: "so-gold",  name: "Nến số – Vàng gold",  price: 15000, img: "acc-nen-so-gold.jpg",  digits: true },
            { id: "so-xanh",  name: "Nến số – Xanh",       price: 15000, img: "acc-nen-so-xanh.jpg",  digits: true },
            { id: "kieu-sao", name: "Nến kiểu – Ngôi sao", price: 18000, img: "acc-nen-kieu-sao.jpg" },
            { id: "kieu-tim", name: "Nến kiểu – Trái tim", price: 18000, img: "acc-nen-kieu-tim.jpg" },
            { id: "kieu-hb",  name: "Nến chữ Happy Birthday", price: 35000, img: "acc-nen-kieu-hb.jpg" }
        ]
    },
    "nen-phut": {
        name: "Nến Phụt Pháo Hoa", cat: "cake", emoji: "🎆", stars: 4, reviews: 29, ui: "none",
        desc: "Nến phụt tia lấp lánh tạo khoảnh khắc thổi nến ấn tượng. Dùng ngoài trời hoặc nơi thoáng, tránh xa vật dễ cháy và người dùng cần có người lớn giám sát.",
        options: [{ id: "mac-dinh", name: "Nến phụt (cặp)", price: 45000, img: "acc-nen-phut.jpg" }]
    },
    "phao-bong": {
        name: "Pháo Bông", cat: "cake", emoji: "🎇", stars: 4, reviews: 12, ui: "none",
        desc: "Pháo bông cầm tay lấp lánh cho khoảnh khắc thổi nến. Dùng nơi thoáng, tránh xa vật dễ cháy và có người lớn giám sát.",
        options: [{ id: "mac-dinh", name: "Pháo bông (hộp)", price: 38000, img: "acc-phao-bong.jpg" }]
    },
    "topper": {
        name: "Topper Cắm Bánh", cat: "cake", emoji: "🎂", stars: 5, reviews: 64, ui: "thumbs", label: "Chọn mẫu topper",
        desc: "Topper cắm bánh nhiều mẫu, dùng giấy cứng in nhũ.",
        options: [
            { id: "hb-gold", name: "Happy Birthday – Vàng gold", price: 20000, img: "acc-topper-01.jpg" },
            { id: "hb-hong", name: "Happy Birthday – Hồng",      price: 20000, img: "acc-topper-02.jpg" },
            { id: "ngo-nghinh", name: "Hình ngộ nghĩnh",         price: 25000, img: "acc-topper-03.jpg" },
            { id: "tuy-chinh", name: "Chữ tên theo yêu cầu",     price: 35000, img: "acc-topper-04.jpg" }
        ]
    },
    "thiep": {
        name: "Thiệp Trưng Bày", cat: "gift", emoji: "💌", stars: 5, reviews: 41, ui: "thumbs", label: "Chọn mẫu thiệp",
        desc: "Thiệp gập kèm phong bì, đứng được trên bàn tiệc, có chỗ viết lời chúc.",
        options: [
            { id: "kieu-01", name: "Kiểu 01 – Hồng",  price: 10000, img: "acc-thiep-01.jpg" },
            { id: "kieu-02", name: "Kiểu 02 – Kem",   price: 10000, img: "acc-thiep-02.jpg" },
            { id: "kieu-03", name: "Kiểu 03 – Hoa",   price: 12000, img: "acc-thiep-03.jpg" },
            { id: "kieu-04", name: "Kiểu 04 – Vàng gold", price: 12000, img: "acc-thiep-04.jpg" }
        ]
    },
    "bom-bong": {
        name: "Bơm Bóng Mini", cat: "tools", emoji: "💨", stars: 4, reviews: 38, ui: "none",
        desc: "Bơm điện mini, bơm bóng nhanh gọn, tiết kiệm sức khi bơm nhiều bóng.",
        options: [{ id: "mac-dinh", name: "Bơm bóng mini", price: 70000, img: "acc-bom-bong.jpg" }]
    },
    "keo-dan-bong": {
        name: "Keo Dán Bóng", cat: "tools", emoji: "🧷", stars: 4, reviews: 16, ui: "none",
        desc: "Keo dán bóng dạng chấm, dính chắc lên tường và trần, không để lại vết.",
        options: [{ id: "mac-dinh", name: "Keo dán bóng", price: 15000, img: "acc-keo-dan-bong.jpg" }]
    }
};

/* ---------- Tiện ích ---------- */
const $ = id => document.getElementById(id);
const money = n => n.toLocaleString("vi-VN") + "đ";
const params = new URLSearchParams(location.search);
const pid = params.get("id");
const product = PRODUCTS[pid];

const state = { opt: 0, digits: [], qty: 1 };

function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toast.id);
    toast.id = setTimeout(() => t.classList.remove("show"), 1800);
}

/* Ảnh lỗi (chưa có file) thì ẩn đi để thấy emoji nền */
function guardImg(img) {
    img.addEventListener("error", () => {
        img.classList.add("is-broken");
        const thumb = img.closest(".ad-thumb");
        if (thumb) thumb.classList.add("is-broken");
    });
}

/* ---------- Tính tiền ---------- */
function currentOpt() { return product.options[state.opt]; }
function unitPrice() {
    const o = currentOpt();
    return o.digits ? o.price * state.digits.length : o.price;
}

function updateSummary() {
    const o = currentOpt();
    const unit = unitPrice();
    $("pPrice").innerHTML = o.digits
        ? `${money(o.price)} <small>/ chữ số</small>`
        : money(o.price);
    $("sumUnit").textContent = o.digits && !state.digits.length ? "Chưa chọn số" : money(unit);
    $("sumQty").textContent = state.qty;
    $("sumTotal").textContent = money(unit * state.qty);
    $("digitShow").textContent = state.digits.length ? state.digits.join("") : "—";
}

/* ---------- Chọn mẫu ---------- */
function selectOption(i, push = true) {
    state.opt = i;
    const o = currentOpt();

    const main = $("mainImg");
    main.classList.remove("is-broken");
    main.src = IMG + o.img;
    main.alt = o.name;
    $("optName").textContent = o.name;
    $("optInc").textContent = o.inc || "";

    document.querySelectorAll("#options > *").forEach((el, idx) => el.classList.toggle("active", idx === i));
    document.querySelectorAll("#thumbs .ad-thumb").forEach((el, idx) => el.classList.toggle("active", idx === i));

    $("digitGroup").hidden = !o.digits;
    if (!o.digits) state.digits = [];

    if (push && product.options.length > 1) {
        history.replaceState(null, "", `?id=${pid}&opt=${o.id}`);
    }
    updateSummary();
}

function buildOptions() {
    const box = $("options"), thumbs = $("thumbs");
    $("optLabel").textContent = product.label || "Lựa chọn";

    if (product.ui === "none") {
        $("optGroup").hidden = true;
        return;
    }
    product.options.forEach((o, i) => {
        let el;
        if (product.ui === "swatch") {
            el = document.createElement("button");
            el.className = "ad-swatch";
            el.style.background = o.color;
            el.title = o.name;
            el.setAttribute("aria-label", o.name);
        } else {
            el = document.createElement("button");
            el.className = "ad-chip";
            el.textContent = o.name;
        }
        el.type = "button";
        el.addEventListener("click", () => selectOption(i));
        box.appendChild(el);

        /* ảnh nhỏ bên dưới ảnh lớn: bấm vào ảnh cũng nhảy sang mã đó */
        const th = document.createElement("button");
        th.type = "button";
        th.className = "ad-thumb";
        th.title = o.name;
        th.innerHTML = `<img src="${IMG + o.img}" alt="${o.name}"><span>${shortName(o.name)}</span>`;
        guardImg(th.querySelector("img"));
        th.addEventListener("click", () => selectOption(i));
        thumbs.appendChild(th);
    });
    if (product.options.length < 2) thumbs.hidden = true;
}
/* "Set 01 – Hồng bạc" -> "Set 01" */
const shortName = n => n.split(" – ")[0];

/* ---------- Bàn phím chọn số ---------- */
function buildDigits() {
    const pad = $("digitPad");
    for (let d = 0; d <= 9; d++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "ad-digit";
        b.textContent = d;
        b.addEventListener("click", () => {
            if (state.digits.length >= 3) return toast("Tối đa 3 chữ số");
            state.digits.push(d);
            updateSummary();
        });
        pad.appendChild(b);
    }
    $("digitClear").addEventListener("click", () => { state.digits = []; updateSummary(); });
}

/* ---------- Số lượng ---------- */
function setQty(n) {
    state.qty = Math.min(99, Math.max(1, Number(n) || 1));
    $("qty").value = state.qty;
    updateSummary();
}

/* ---------- Giỏ hàng ----------
   Lưu vào localStorage key "cart". Nếu cart.js của bạn dùng key/định dạng khác
   thì chỉnh lại hàm này cho khớp. */
function readCart() { try { return JSON.parse(localStorage.getItem("cart")) || []; } catch { return []; } }
function cartCount() { return readCart().reduce((s, i) => s + i.qty, 0); }
function refreshBadge() { $("cartBadge").textContent = cartCount(); }

function addToCart() {
    const o = currentOpt();
    const err = $("adError");
    if (o.digits && !state.digits.length) {
        err.textContent = "Vui lòng chọn số trước khi thêm vào giỏ.";
        err.hidden = false;
        return false;
    }
    err.hidden = true;

    const num = o.digits ? state.digits.join("") : "";
    const key = `${pid}:${o.id}${num ? ":" + num : ""}`;
    const cart = readCart();
    const found = cart.find(i => i.key === key);
    if (found) found.qty += state.qty;
    else cart.push({
        key, id: pid, name: product.name,
        variant: o.name + (num ? ` (số ${num})` : ""),
        price: unitPrice(), qty: state.qty, img: IMG + o.img
    });
    try { localStorage.setItem("cart", JSON.stringify(cart)); } catch {}
    refreshBadge();
    toast("Đã thêm vào giỏ: " + product.name + " – " + o.name);
    return true;
}

/* ---------- Sản phẩm liên quan ---------- */
function buildRelated() {
    const list = Object.entries(PRODUCTS).filter(([id, p]) => id !== pid && p.cat === product.cat);
    const others = Object.entries(PRODUCTS).filter(([id, p]) => id !== pid && p.cat !== product.cat);
    const show = list.concat(others).slice(0, 4);
    $("relatedGrid").innerHTML = show.map(([id, p]) => `
        <a class="ad-rel-card" href="accessories-detail.html?id=${id}">
            <div class="ad-rel-img">${p.emoji}<img src="${IMG + p.options[0].img}" alt="${p.name}"></div>
            <div class="ad-rel-body"><h3>${p.name}</h3><p>${p.options.some(o => o.digits) || p.options.length > 1 ? "Từ " : ""}${money(Math.min(...p.options.map(o => o.price)))}</p></div>
        </a>`).join("");
    $("relatedGrid").querySelectorAll("img").forEach(guardImg);
    $("related").hidden = false;
}

/* ---------- Khởi tạo ---------- */
function init() {
    refreshBadge();
    if (!product) {
        $("detail").hidden = true;
        $("notFound").hidden = false;
        $("crumbName").textContent = "Không tìm thấy";
        return;
    }
    document.title = product.name + " | Memori Cake";
    $("crumbName").textContent = product.name;
    $("catTag").textContent = CATS[product.cat];
    $("pName").textContent = product.name;
    $("pRating").innerHTML = "★".repeat(product.stars) + "☆".repeat(5 - product.stars) + ` <span>(${product.reviews})</span>`;
    $("pDesc").textContent = product.desc;
    $("fallback").textContent = product.emoji;
    guardImg($("mainImg"));

    buildOptions();
    buildDigits();

    $("qtyMinus").addEventListener("click", () => setQty(state.qty - 1));
    $("qtyPlus").addEventListener("click", () => setQty(state.qty + 1));
    $("qty").addEventListener("input", e => setQty(e.target.value));
    $("btnAdd").addEventListener("click", addToCart);
    $("btnBuy").addEventListener("click", () => { if (addToCart()) location.href = "../cart/cart.html"; });

    const want = product.options.findIndex(o => o.id === params.get("opt"));
    selectOption(want >= 0 ? want : 0, false);
    buildRelated();
}
init();