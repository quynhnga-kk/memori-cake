// Hằng số
const CART_KEY = "memoriCart";
const REVIEWS_KEY = "memoriReviews";
const REVEAL_STEP = 120;
const MIN_CONTENT_LENGTH = 10;
// Ảnh khách tải lên: tối đa 10MB, thu nhỏ còn cạnh dài 900px trước khi lưu cho nhẹ bộ nhớ trình duyệt
const MAX_PHOTO_SIZE = 10 * 1024 * 1024;
const PHOTO_MAX_SIDE = 900;
const PHOTO_QUALITY = 0.82;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const RATING_LABELS = {
    5: "Rất hài lòng",
    4: "Hài lòng",
    3: "Bình thường",
    2: "Chưa hài lòng",
    1: "Không hài lòng",
};
// Tổng số đánh giá theo từng mức sao hiện trên nút lọc (số liệu trưng bày); đánh giá khách gửi được cộng thêm vào
const RATING_TOTALS = { 5: 4800, 4: 230, 3: 0, 2: 0, 1: 0 };
const SWEET_ICONS = ["cupcake", "macaron", "donut", "candy", "slice", "lollipop", "strawberry", "cookie"];
// Cặp màu bánh kẹo [màu chính, màu phụ]: hồng dâu, xanh bạc hà, vàng chanh, tím oải hương, xanh trời, cam đào
const SWEET_COLORS = [
    ["#ff8fb8", "#fff1a8"],
    ["#8fe3c4", "#ff7aa8"],
    ["#ffe17d", "#ff6f91"],
    ["#c7a8ff", "#9ee6ff"],
    ["#8ecfff", "#ffb3d1"],
    ["#ffb38a", "#b9f2a1"],
];
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Phần tử dùng nhiều lần
const reviewsSection = document.getElementById("reviews");
const reviewSlider = document.querySelector(".review-slider");
const reviewTrack = document.getElementById("review-track");
const slideButtons = document.querySelectorAll("[data-slide]");
const filterButtons = document.querySelectorAll("[data-filter]");
const reviewEmpty = document.getElementById("review-empty");
const reviewForm = document.getElementById("review-form");
const formMessage = document.getElementById("review-form-message");
const photoInput = reviewForm.elements.photo;
const photoDrop = document.getElementById("photo-drop");
const photoPreview = document.getElementById("photo-preview");
const photoPreviewImg = document.getElementById("photo-preview-img");

// Trạng thái
let pendingSlide = null; // thẻ đích khi băng đang trượt (null khi đã dừng), để bấm liên tục không bị nuốt bước
let activeFilter = "all"; // số sao đang lọc, "all" là xem tất cả
let photoData = null; // ảnh khách chọn, đã thu nhỏ, dạng data URL

// ----- Đọc và ghi dữ liệu -----

function getCart() {
    try {
        const cart = JSON.parse(localStorage.getItem(CART_KEY));
        return Array.isArray(cart) ? cart : [];
    } catch (error) {
        console.error("Không thể đọc giỏ hàng:", error);
        return [];
    }
}

function getReviews() {
    try {
        const reviews = JSON.parse(localStorage.getItem(REVIEWS_KEY));
        return Array.isArray(reviews) ? reviews : [];
    } catch (error) {
        console.error("Không thể đọc đánh giá đã gửi:", error);
        return [];
    }
}

// Trả về false khi bộ nhớ trình duyệt đã đầy (thường do ảnh quá nhiều).
function saveReviews(reviews) {
    try {
        localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews));
        return true;
    } catch (error) {
        console.error("Không thể lưu đánh giá:", error);
        return false;
    }
}

// Đọc ảnh khách chọn, thu nhỏ bằng canvas rồi trả về data URL dạng JPEG.
async function readPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const scale = Math.min(1, PHOTO_MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.naturalWidth * scale);
        canvas.height = Math.round(image.naturalHeight * scale);
        canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/jpeg", PHOTO_QUALITY);
    } finally {
        URL.revokeObjectURL(url);
    }
}

// ----- Định dạng và kiểm tra -----

function randomBetween(min, max) {
    return min + Math.random() * (max - min);
}

function formatDate(isoString) {
    return new Date(isoString).toLocaleDateString("vi-VN");
}

// Trả về lỗi đầu tiên dạng { field, message }, hoặc null khi hợp lệ.
function validateReview({ name, email, type, rating, content }) {
    if (name.length < 2) return { field: "name", message: "Vui lòng nhập họ và tên." };
    if (!EMAIL_PATTERN.test(email)) return { field: "email", message: "Email chưa đúng định dạng, ví dụ: ten@email.com." };
    if (!type) return { field: "type", message: "Vui lòng chọn loại phản hồi." };
    if (!rating) return { field: "rating", message: "Vui lòng chọn mức độ hài lòng." };
    if (content.length < MIN_CONTENT_LENGTH) {
        return { field: "content", message: `Nội dung đánh giá cần ít nhất ${MIN_CONTENT_LENGTH} ký tự.` };
    }
    return null;
}

// ----- Hiển thị -----

function updateCartBadge() {
    const count = getCart().reduce((total, item) => total + Number(item.quantity ?? item.qty ?? 0), 0);
    document.getElementById("cart-count").textContent = count;
}

function createElement(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
}

// Một icon bánh kẹo rơi: index chọn loại bánh, slot chọn ô theo chiều ngang (count ô chia đều bề rộng banner).
function createSweet(index, slot, count, fall) {
    const sweet = createElement("span", "sweet");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const use = document.createElementNS("http://www.w3.org/2000/svg", "use");
    use.setAttribute("href", `#sweet-${SWEET_ICONS[index % SWEET_ICONS.length]}`);
    svg.append(use);
    sweet.append(svg);

    // Chia đều theo chiều ngang để không dồn cục, rồi lệch ngẫu nhiên trong từng ô.
    const size = randomBetween(36, 60);
    const [main, accent] = SWEET_COLORS[Math.floor(Math.random() * SWEET_COLORS.length)];
    sweet.style.setProperty("--x", `${((slot + randomBetween(.15, .85)) / count) * 100}%`);
    sweet.style.setProperty("--size", `${size}px`);
    sweet.style.setProperty("--alpha", (size / 60 * .2 + .8).toFixed(2));
    sweet.style.setProperty("--c1", main);
    sweet.style.setProperty("--c2", accent);
    sweet.style.setProperty("--fall", `${fall}px`);
    sweet.style.setProperty("--duration", `${randomBetween(7, 10)}s`);
    sweet.style.setProperty("--delay", `${(index * .4 + randomBetween(0, .4)).toFixed(2)}s`);
    sweet.style.setProperty("--drift", `${randomBetween(10, 22)}px`);
    sweet.style.setProperty("--tilt", `${randomBetween(8, 18)}deg`);
    sweet.style.setProperty("--sway", `${randomBetween(2.6, 3.8)}s`);
    return sweet;
}

// Khi mở trang, một đợt bánh kẹo nhiều màu rơi xuống banner rồi tự biến mất.
function dropHeroSweets() {
    const hero = document.querySelector(".page-hero");
    const count = window.innerWidth < 640 ? 6 : 12;
    const layer = createElement("div", "sweets");
    layer.setAttribute("aria-hidden", "true");

    // Xáo thứ tự ô để các loại bánh nằm lẫn vào nhau thay vì xếp theo hàng.
    const slots = [...Array(count).keys()].sort(() => Math.random() - .5);
    slots.forEach((slot, index) => layer.append(createSweet(index, slot, count, hero.offsetHeight + 60)));

    // Mờ hẳn hết thì gỡ lớp icon khỏi trang (chỉ đếm hiệu ứng mờ, mỗi bánh một lần).
    let finished = 0;
    layer.addEventListener("animationend", (event) => {
        if (event.animationName !== "sweet-fade") return;
        finished += 1;
        if (finished === count) layer.remove();
    });

    hero.prepend(layer);
}

// Thẻ cho đánh giá khách gửi: cùng khung với thẻ có sẵn. Có ảnh thì hiện ảnh, không có thì hiện chữ cái đầu của tên.
function createReviewCard(review) {
    const card = createElement("li", "review-card is-visible");
    card.dataset.userReview = review.id;
    card.dataset.rating = review.rating;

    let photo;
    if (typeof review.photo === "string" && review.photo.startsWith("data:image/")) {
        photo = createElement("img", "review-photo");
        photo.src = review.photo;
        photo.alt = `Ảnh ${review.name} gửi kèm đánh giá`;
    } else {
        photo = createElement("div", "review-photo review-photo--initial", review.name.trim().split(/\s+/).pop().charAt(0).toUpperCase());
        photo.setAttribute("aria-hidden", "true");
    }

    const author = createElement("div", "review-author");
    author.append(createElement("h3", "", review.name), createElement("span", "review-tag", review.type));

    const stars = createElement("span", "review-stars", "★".repeat(review.rating));
    stars.setAttribute("role", "img");
    stars.setAttribute("aria-label", `${review.rating} trên 5 sao`);
    const score = createElement("div", "review-score");
    score.append(stars, createElement("span", "", `${RATING_LABELS[review.rating]} · ${formatDate(review.createdAt)}`));

    const top = createElement("div", "review-top");
    top.append(author, score);

    const quote = document.createElement("blockquote");
    quote.append(createElement("p", "", `“${review.content}”`));

    // Đánh giá gửi từ trình duyệt này thì khách tự xoá được
    const remove = createElement("button", "review-delete", "Xoá đánh giá của tôi");
    remove.type = "button";
    remove.dataset.deleteReview = review.id;

    const content = createElement("div", "review-content");
    content.append(top, quote, remove);
    card.append(photo, content);
    return card;
}

// Đánh giá khách gửi nối vào cuối băng trượt, theo thứ tự gửi (mới nhất ở cuối).
function renderNewReviews() {
    reviewTrack.querySelectorAll("[data-user-review]").forEach((card) => card.remove());
    reviewTrack.append(...getReviews().map(createReviewCard));
    renderFilterCounts();
    applyFilter(activeFilter);
}

// Số đánh giá của từng mức sao trên nút lọc: tổng có sẵn + đánh giá khách gửi từ trình duyệt này.
function renderFilterCounts() {
    const reviews = getReviews();
    const counts = Object.fromEntries(Object.entries(RATING_TOTALS).map(([rating, total]) => [
        rating,
        total + reviews.filter((review) => String(review.rating) === rating).length,
    ]));
    counts.all = Object.values(counts).reduce((sum, count) => sum + count, 0);

    document.querySelectorAll("[data-count]").forEach((badge) => {
        badge.textContent = counts[badge.dataset.count].toLocaleString("vi-VN");
    });
}

// Các thẻ đang hiện (khớp bộ lọc), theo thứ tự trên băng trượt.
function getSlides() {
    return [...reviewTrack.children].filter((card) => !card.hidden);
}

// Thẻ đang xem là thẻ có tâm gần tâm băng trượt nhất.
function getCurrentIndex() {
    const center = reviewTrack.scrollLeft + reviewTrack.clientWidth / 2;
    const distances = getSlides().map((card) => Math.abs(card.offsetLeft + card.offsetWidth / 2 - center));
    return distances.indexOf(Math.min(...distances));
}

// Làm nổi thẻ ở giữa; hết thẻ ở phía nào thì khoá nút mũi tên phía đó.
function updateSlider() {
    const slides = getSlides();
    const current = getCurrentIndex();
    slides.forEach((card, index) => card.classList.toggle("is-current", index === current));
    slideButtons.forEach((button) => {
        const step = Number(button.dataset.slide);
        button.disabled = slides.length === 0 || (step < 0 ? current === 0 : current === slides.length - 1);
    });
    // Không có thẻ nào khớp bộ lọc thì ẩn băng trượt, chỉ hiện lời nhắn
    reviewSlider.hidden = slides.length === 0;
    reviewEmpty.hidden = slides.length > 0;
}

function showMessage(message, type) {
    formMessage.className = `form-message is-${type}`;
    formMessage.textContent = message;
}

// Có ảnh thì hiện ảnh xem trước thay cho khung chọn ảnh, bỏ ảnh thì hiện lại khung.
function renderPhotoPreview() {
    photoPreview.hidden = !photoData;
    photoDrop.hidden = Boolean(photoData);
    if (photoData) photoPreviewImg.src = photoData;
    else photoPreviewImg.removeAttribute("src");
}

// Đã đăng nhập thì điền sẵn họ tên và email (hàm getAuthSession ở ../shared-auth.js).
function prefillFromAccount() {
    const session = typeof getAuthSession === "function" ? getAuthSession() : null;
    if (!session) return;
    reviewForm.elements.name.value = session.name;
    reviewForm.elements.email.value = session.email;
}

// Thẻ hiện dần lần lượt khi cuộn tới.
function revealInOrder(group) {
    group.classList.add("is-animated");

    const observer = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        [...group.children].forEach((item, index) => {
            window.setTimeout(() => item.classList.add("is-visible"), index * REVEAL_STEP);
        });
        observer.disconnect();
    }, { rootMargin: "0px 0px -12% 0px" });

    observer.observe(group);
}

// ----- Hành động -----

// Cuộn băng trượt để thẻ thứ index (trong các thẻ đang hiện) nằm giữa.
function goToSlide(index, smooth = true) {
    const card = getSlides()[index];
    if (!card) return;
    pendingSlide = smooth && !reduceMotion ? index : null;
    reviewTrack.scrollTo({
        left: card.offsetLeft - (reviewTrack.clientWidth - card.offsetWidth) / 2,
        behavior: smooth && !reduceMotion ? "smooth" : "auto",
    });
}

// Chỉ hiện các thẻ đúng số sao đã chọn, rồi đưa băng về thẻ đầu.
function applyFilter(rating) {
    activeFilter = rating;
    filterButtons.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === rating)));
    [...reviewTrack.children].forEach((card) => {
        card.hidden = rating !== "all" && card.dataset.rating !== rating;
    });
    reviewSlider.hidden = false; // băng phải đang hiện thì mới cuộn được
    goToSlide(0, false);
    updateSlider();
}

function deleteReview(id) {
    if (!window.confirm("Bạn chắc chắn muốn xoá đánh giá này?")) return;
    saveReviews(getReviews().filter((review) => review.id !== id));
    renderNewReviews();
}

// Kiểm tra ảnh khách chọn (đúng loại ảnh, không quá 10MB) rồi thu nhỏ để xem trước.
async function choosePhoto() {
    const file = photoInput.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/") || file.size > MAX_PHOTO_SIZE) {
        photoInput.value = "";
        photoInput.setAttribute("aria-invalid", "true");
        showMessage("Ảnh cần là tệp JPG, PNG hoặc WEBP và không quá 10MB.", "error");
        return;
    }

    try {
        photoData = await readPhoto(file);
        photoInput.removeAttribute("aria-invalid");
        showMessage("", "");
    } catch (error) {
        console.error("Không thể đọc ảnh:", error);
        photoData = null;
        showMessage("Không đọc được ảnh này, bạn thử chọn ảnh khác nhé.", "error");
    }
    photoInput.value = "";
    renderPhotoPreview();
}

function removePhoto() {
    photoData = null;
    renderPhotoPreview();
    photoInput.focus();
}

function submitReview(event) {
    event.preventDefault();
    reviewForm.querySelectorAll('[aria-invalid="true"]').forEach((field) => field.removeAttribute("aria-invalid"));

    const data = {
        name: reviewForm.elements.name.value.trim().replace(/\s+/g, " "),
        email: reviewForm.elements.email.value.trim().toLowerCase(),
        type: reviewForm.elements.type.value,
        rating: Number(reviewForm.elements.rating.value),
        content: reviewForm.elements.content.value.trim(),
    };
    const error = validateReview(data);
    if (error) {
        const field = reviewForm.elements[error.field];
        field.setAttribute("aria-invalid", "true");
        field.focus();
        showMessage(error.message, "error");
        return;
    }

    const review = { id: `review-${Date.now().toString(36)}`, ...data, photo: photoData, createdAt: new Date().toISOString() };
    if (!saveReviews([...getReviews(), review])) {
        showMessage("Bộ nhớ trình duyệt đã đầy. Bạn thử gửi kèm ảnh nhỏ hơn hoặc gửi không kèm ảnh nhé.", "error");
        return;
    }

    // Bỏ lọc để thấy thẻ vừa gửi, rồi trượt tới cuối băng
    activeFilter = "all";
    renderNewReviews();
    goToSlide(getSlides().length - 1, false);

    reviewForm.reset();
    photoData = null;
    renderPhotoPreview();
    prefillFromAccount();
    showMessage(`Cảm ơn ${data.name}! Đánh giá của bạn đã được gửi tới Memori.`, "success");
    reviewsSection.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
}

// Gắn sự kiện
slideButtons.forEach((button) => {
    button.addEventListener("click", () => goToSlide((pendingSlide ?? getCurrentIndex()) + Number(button.dataset.slide)));
});

// Cập nhật thẻ đang xem khi vuốt / cuộn, mỗi khung hình một lần.
let sliderFrame = 0;
reviewTrack.addEventListener("scroll", () => {
    cancelAnimationFrame(sliderFrame);
    sliderFrame = requestAnimationFrame(updateSlider);
});

// Băng dừng hẳn, hoặc người dùng tự vuốt, thì lại tính thẻ đang xem theo vị trí cuộn.
reviewTrack.addEventListener("scrollend", () => { pendingSlide = null; });
reviewTrack.addEventListener("pointerdown", () => { pendingSlide = null; });

// Đổi cỡ màn hình thì căn lại thẻ đang xem vào giữa.
window.addEventListener("resize", () => goToSlide(getCurrentIndex(), false));

filterButtons.forEach((button) => {
    button.addEventListener("click", () => applyFilter(button.dataset.filter));
});

// Nút xoá nằm trong thẻ được vẽ lại nhiều lần, nên bắt sự kiện ở băng trượt.
reviewTrack.addEventListener("click", (event) => {
    const button = event.target.closest("[data-delete-review]");
    if (button) deleteReview(button.dataset.deleteReview);
});

photoInput.addEventListener("change", choosePhoto);
document.getElementById("photo-remove").addEventListener("click", removePhoto);

reviewForm.addEventListener("submit", submitReview);
// Sửa ô đang báo lỗi thì bỏ viền lỗi của ô đó.
reviewForm.addEventListener("input", (event) => event.target.removeAttribute("aria-invalid"));

// Khởi chạy
if (!reduceMotion) dropHeroSweets();
updateCartBadge();
renderNewReviews();
prefillFromAccount();

if ("IntersectionObserver" in window && !reduceMotion) {
    document.querySelectorAll("[data-reveal-group]").forEach(revealInOrder);
}
