const SAVED_COUPONS_KEY = "memoriSavedCoupons";
const REVEAL_STEP = 90;
const SWEET_ICONS = ["cupcake", "macaron", "donut", "slice", "candy", "lollipop", "strawberry", "cherry", "cookie"];
const SWEET_COLORS = [
    ["#ff8fb8", "#fff1a8"],
    ["#8fe3c4", "#ff7aa8"],
    ["#ffe17d", "#ff6f91"],
    ["#c7a8ff", "#9ee6ff"],
    ["#8ecfff", "#ffb3d1"],
    ["#ffb38a", "#b9f2a1"]
];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const header = document.querySelector("header");

// Ẩn menu ở đầu trang, hiện menu khi cuộn.
window.addEventListener("scroll", () => {
    header.classList.toggle("show-header", window.scrollY !== 0);
});

// Khi mở trang, một đợt bánh kẹo nhiều màu rơi xuống trong hero rồi tự biến mất.
function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

function pickRandom(list) {
    return list[Math.floor(Math.random() * list.length)];
}

// x tính theo % bề ngang lớp chứa, fall là quãng rơi (px), duration / delay tính bằng giây.
function createSweet({ icon, x, fall, duration, delay }) {
    const sweet = document.createElement("span");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#sweet-${icon}`);
    svg.append(use);
    sweet.append(svg);
    sweet.className = "mh-sweet";

    // Mỗi bánh một cặp màu ngẫu nhiên; bánh nhỏ, hơi trong để không che chữ (bánh to rõ hơn một chút, như ở gần).
    const size = randomBetween(18, 30);
    const [mainColor, accentColor] = pickRandom(SWEET_COLORS);
    sweet.style.setProperty("--x", `${x}%`);
    sweet.style.setProperty("--size", `${size}px`);
    sweet.style.setProperty("--alpha", (size / 30 * .2 + .55).toFixed(2));
    sweet.style.setProperty("--c1", mainColor);
    sweet.style.setProperty("--c2", accentColor);
    sweet.style.setProperty("--fall", `${fall}px`);
    sweet.style.setProperty("--duration", `${duration.toFixed(2)}s`);
    sweet.style.setProperty("--delay", `${delay.toFixed(2)}s`);
    sweet.style.setProperty("--drift", `${randomBetween(8, 16)}px`);
    sweet.style.setProperty("--tilt", `${randomBetween(6, 14)}deg`);
    sweet.style.setProperty("--sway", `${randomBetween(3.5, 5)}s`);
    return sweet;
}

function dropHeroSweets() {
    const hero = document.querySelector(".mh-hero");
    if (!hero) return;

    const count = window.innerWidth < 640 ? 10 : 18;
    const layer = document.createElement("div");
    layer.className = "mh-sweets";
    layer.setAttribute("aria-hidden", "true");

    // Chia bề ngang hero thành count ô rồi xáo thứ tự, để bánh rải đều mà các loại vẫn nằm lẫn vào nhau.
    const slots = [...Array(count).keys()].sort(() => Math.random() - .5);
    slots.forEach((slot, index) => layer.append(createSweet({
        icon: SWEET_ICONS[index % SWEET_ICONS.length],
        x: ((slot + randomBetween(.15, .85)) / count) * 100,
        fall: hero.offsetHeight + 60,
        duration: randomBetween(14, 18),
        delay: index * .7 + randomBetween(0, .6)
    })));

    // Mờ hẳn hết thì gỡ lớp icon khỏi trang (chỉ đếm hiệu ứng mờ, mỗi bánh một lần).
    let finished = 0;
    layer.addEventListener("animationend", (event) => {
        if (event.animationName !== "mh-sweet-fade") return;
        finished += 1;
        if (finished === count) layer.remove();
    });

    hero.prepend(layer);
}

if (!reduceMotion) dropHeroSweets();

// Thẻ trong các khối [data-reveal-group] (danh mục, sản phẩm, lý do) hiện dần lần lượt khi cuộn tới.
function revealInOrder(group) {
    group.classList.add("is-animated");

    const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        [...group.children].forEach((item, index) => {
            window.setTimeout(() => item.classList.add("is-visible"), index * REVEAL_STEP);
        });
        observer.disconnect();
    }, { threshold: .15 });

    observer.observe(group);
}

if ("IntersectionObserver" in window && !reduceMotion) {
    document.querySelectorAll("[data-reveal-group]").forEach(revealInOrder);
}

const productCards = document.querySelectorAll(".product-card");

// Thẻ sản phẩm nghiêng nhẹ theo con trỏ, kèm vệt sáng chạy theo (chỉ máy có chuột).
function tiltProductCard(event) {
    const card = event.currentTarget;
    const box = card.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    const y = (event.clientY - box.top) / box.height;

    card.style.setProperty("--mx", `${x * 100}%`);
    card.style.setProperty("--my", `${y * 100}%`);
    card.style.setProperty("--rx", `${(0.5 - y) * 6}deg`);
    card.style.setProperty("--ry", `${(x - 0.5) * 6}deg`);
}

function resetProductCard(event) {
    ["--mx", "--my", "--rx", "--ry"].forEach((name) => event.currentTarget.style.removeProperty(name));
}

if (window.matchMedia("(hover: hover) and (pointer: fine)").matches && !reduceMotion) {
    productCards.forEach((card) => {
        card.addEventListener("pointermove", tiltProductCard);
        card.addEventListener("pointerleave", resetProductCard);
    });
}

// Dùng cùng dữ liệu sản phẩm với trang chi tiết.
productCards.forEach((card) => {
    const link = card.querySelector(".product-body a");

    link.addEventListener("click", () => {
        const product = {
            name: card.querySelector("h3").textContent.trim(),
            image: card.querySelector("img").src,
            desc: card.querySelector(".desc").textContent.trim(),
            price: card.querySelector(".price-tag").textContent.trim(),
            oldPrice: "",
            badge: "",
            badgeClass: "",
            stars: "",
            reviews: "0"
        };

        localStorage.setItem("memoriProduct", JSON.stringify(product));
    });
});

// Sao chép mã ưu đãi và cất vào ví mã; khách chọn 1 mã phù hợp ở giỏ hàng.
const couponStatus = document.getElementById("coupon-copy-status");

function readSavedCoupons() {
    try {
        const stored = JSON.parse(localStorage.getItem(SAVED_COUPONS_KEY) || "[]");
        return Array.isArray(stored) ? stored : [];
    } catch (error) {
        console.error("Không thể đọc ví mã giảm giá:", error);
        return [];
    }
}

function addSavedCoupon(code) {
    const saved = readSavedCoupons();
    if (!saved.includes(code)) saved.push(code);
    localStorage.setItem(SAVED_COUPONS_KEY, JSON.stringify(saved));
    return saved.length;
}

async function copyText(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        // Trình duyệt chặn Clipboard API (ví dụ mở bằng file://): dùng cách sao chép cũ.
        try {
            const helper = document.createElement("textarea");
            helper.value = text;
            helper.setAttribute("readonly", "");
            helper.style.position = "fixed";
            helper.style.opacity = "0";
            document.body.append(helper);
            helper.select();
            const copied = document.execCommand("copy");
            helper.remove();
            return copied;
        } catch {
            return false;
        }
    }
}

function showCopiedButton(button) {
    const originalLabel = button.dataset.originalLabel || button.textContent;
    button.dataset.originalLabel = originalLabel;
    button.textContent = "Đã sao chép ✓";
    button.classList.add("is-copied");
    window.clearTimeout(button.copyResetTimer);
    button.copyResetTimer = window.setTimeout(() => {
        button.textContent = originalLabel;
        button.classList.remove("is-copied");
    }, 1800);
}

document.querySelectorAll("[data-coupon-code]").forEach((button) => {
    button.addEventListener("click", async () => {
        const code = button.dataset.couponCode;
        const savedCount = addSavedCoupon(code);

        const copied = await copyText(code);
        couponStatus.textContent = `${copied ? "Đã sao chép" : "Đã lưu"} ${code} vào ví mã (${savedCount} mã). Ở giỏ hàng, bạn chọn 1 mã phù hợp nhất cho đơn.`;
        if (copied) showCopiedButton(button);
    });
});

// Hiện dần các vé giảm giá khi cuộn tới.
const couponCards = document.querySelectorAll(".coupon-card");

if ("IntersectionObserver" in window) {
    const couponReveal = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { threshold: .18 });

    couponCards.forEach((card) => couponReveal.observe(card));
} else {
    couponCards.forEach((card) => card.classList.add("is-visible"));
}

// Xem ảnh lớn và chuyển qua lại giữa các khoảnh khắc cùng Memori.
const momentPhotos = [...document.querySelectorAll("[data-moment-open]")];
const momentDialog = document.querySelector(".moment-dialog");
const momentDialogImage = momentDialog.querySelector(".moment-dialog-image");
const momentDialogOccasion = document.getElementById("moment-dialog-occasion");
const momentDialogTitle = document.getElementById("moment-dialog-title");
const momentDialogDescription = document.getElementById("moment-dialog-description");
const momentCurrentNumber = document.getElementById("moment-current-number");
let activeMomentIndex = 0;

function showMoment(index) {
    activeMomentIndex = (index + momentPhotos.length) % momentPhotos.length;
    const photo = momentPhotos[activeMomentIndex];
    const card = photo.closest(".moment-polaroid");
    const image = photo.querySelector("img");
    // Bỏ số thứ tự "01" đứng đầu dòng dịp, chỉ giữ tên dịp.
    const occasion = card.querySelector(".moment-occasion").textContent.replace(/^\s*\d+\s*/, "");

    momentDialogImage.src = image.currentSrc || image.src;
    momentDialogImage.alt = photo.dataset.imageAlt;
    momentDialogOccasion.textContent = occasion;
    momentDialogTitle.textContent = card.querySelector(".moment-title").textContent;
    momentDialogDescription.textContent = card.querySelector(".moment-description").textContent;
    momentCurrentNumber.textContent = String(activeMomentIndex + 1).padStart(2, "0");
}

function openMoment(index) {
    showMoment(index);
    momentDialog.showModal();
    document.body.classList.add("moment-lightbox-open");
}

momentPhotos.forEach((photo, index) => {
    photo.addEventListener("click", () => openMoment(index));
});

momentDialog.querySelector("[data-moment-prev]").addEventListener("click", () => {
    showMoment(activeMomentIndex - 1);
});

momentDialog.querySelector("[data-moment-next]").addEventListener("click", () => {
    showMoment(activeMomentIndex + 1);
});

momentDialog.querySelector(".moment-dialog-close").addEventListener("click", () => {
    momentDialog.close();
});

// Phím mũi tên để chuyển ảnh; Tab chỉ chạy vòng trong hộp ảnh.
momentDialog.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        showMoment(activeMomentIndex + (event.key === "ArrowRight" ? 1 : -1));
        return;
    }

    if (event.key !== "Tab") return;

    const controls = momentDialog.querySelectorAll("button:not([disabled]), a[href], [tabindex='0']");
    const first = controls[0];
    const last = controls[controls.length - 1];
    const active = document.activeElement;

    if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
    }
});

// Bấm ra ngoài khung ảnh thì đóng.
momentDialog.addEventListener("click", (event) => {
    if (event.target !== momentDialog) return;

    const bounds = momentDialog.getBoundingClientRect();
    const outside = event.clientX < bounds.left || event.clientX > bounds.right
        || event.clientY < bounds.top || event.clientY > bounds.bottom;

    if (outside) momentDialog.close();
});

momentDialog.addEventListener("close", () => {
    document.body.classList.remove("moment-lightbox-open");
});
