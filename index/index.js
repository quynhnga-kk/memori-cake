const header = document.querySelector("header");

// Ẩn menu ở đầu trang, hiện menu khi cuộn.
window.addEventListener("scroll", () => {
    header.classList.toggle("show-header", window.scrollY !== 0);
});

// Dùng cùng dữ liệu sản phẩm với trang chi tiết.
document.querySelectorAll(".product-card").forEach((card) => {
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

// Xem lớn ảnh trong mục Khoảnh khắc cùng Memori.
const momentDialog = document.querySelector(".moment-dialog");
const momentDialogImage = momentDialog.querySelector(".moment-dialog-image");
const momentDialogTitle = document.getElementById("moment-dialog-title");
const momentDialogDescription = document.getElementById("moment-dialog-description");
const momentFrames = [...document.querySelectorAll("[data-moment-select]")];
const momentStoryOccasion = document.getElementById("moment-story-occasion");
const momentStoryTitle = document.getElementById("moment-story-title");
const momentStoryDescription = document.getElementById("moment-story-description");
const momentCurrentNumber = document.getElementById("moment-current-number");
const momentOpenCurrent = document.querySelector("[data-moment-open]");
let activeMomentIndex = 0;

function selectMoment(index, { moveFocus = false, ensureVisible = false } = {}) {
    activeMomentIndex = (index + momentFrames.length) % momentFrames.length;
    const selectedFrame = momentFrames[activeMomentIndex];
    const image = selectedFrame.querySelector("img");
    const title = selectedFrame.dataset.title;
    const description = selectedFrame.dataset.description;

    momentFrames.forEach((frame, frameIndex) => {
        const isActive = frameIndex === activeMomentIndex;
        frame.classList.toggle("is-active", isActive);
        frame.setAttribute("aria-pressed", String(isActive));
    });

    momentStoryOccasion.textContent = selectedFrame.dataset.occasion;
    momentStoryTitle.textContent = title;
    momentStoryDescription.textContent = description;
    momentCurrentNumber.textContent = String(activeMomentIndex + 1).padStart(2, "0");
    momentOpenCurrent.setAttribute("aria-label", `Xem ảnh lớn: ${title}`);

    momentDialogImage.src = image.currentSrc || image.src;
    momentDialogImage.alt = selectedFrame.dataset.imageAlt;
    momentDialogTitle.textContent = title;
    momentDialogDescription.textContent = description;

    if (moveFocus) selectedFrame.focus();
    if (ensureVisible) {
        selectedFrame.scrollIntoView({
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
            block: "nearest",
            inline: "center"
        });
    }
}

momentFrames.forEach((frame, index) => {
    frame.addEventListener("click", () => selectMoment(index));
});

document.querySelector("[data-moment-prev]").addEventListener("click", () => {
    selectMoment(activeMomentIndex - 1, { ensureVisible: true });
});

document.querySelector("[data-moment-next]").addEventListener("click", () => {
    selectMoment(activeMomentIndex + 1, { ensureVisible: true });
});

document.querySelector(".moment-film").addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        selectMoment(activeMomentIndex + direction, { moveFocus: true, ensureVisible: true });
    }
});

momentOpenCurrent.addEventListener("click", () => {
    momentDialog.showModal();
    document.body.classList.add("moment-lightbox-open");
});

selectMoment(0);

momentDialog.querySelector(".moment-dialog-close").addEventListener("click", () => {
    momentDialog.close();
});

momentDialog.addEventListener("keydown", (event) => {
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

// Sao chép mã trên trang chủ và chuyển mã sang giỏ hàng để áp dụng.
document.querySelectorAll("[data-coupon-code]").forEach((button) => {
    button.addEventListener("click", async () => {
        const code = button.dataset.couponCode;
        const status = document.getElementById("coupon-copy-status");
        let copied = false;
        localStorage.setItem("memoriPendingCoupon", code);

        try {
            await navigator.clipboard.writeText(code);
            copied = true;
        } catch {
            try {
                const helper = document.createElement("textarea");
                helper.value = code;
                helper.setAttribute("readonly", "");
                helper.style.position = "fixed";
                helper.style.opacity = "0";
                document.body.append(helper);
                helper.select();
                copied = document.execCommand("copy");
                helper.remove();
            } catch {
                copied = false;
            }
        }

        status.textContent = copied
            ? `Đã sao chép ${code}. Mở giỏ hàng để áp dụng ưu đãi.`
            : `Mã ${code} đã sẵn sàng. Mở giỏ hàng để áp dụng.`;

        if (copied) {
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
    });
});

// Điều hướng băng chuyền mã ưu đãi bằng nút mũi tên.
const couponViewport = document.getElementById("coupon-viewport");
const couponTrack = document.getElementById("coupon-track");

if (couponViewport && couponTrack) {
    const previousCoupon = document.querySelector('[data-coupon-scroll="previous"]');
    const nextCoupon = document.querySelector('[data-coupon-scroll="next"]');
    const couponArrows = [previousCoupon, nextCoupon];

    const updateCouponArrows = () => {
        const maxScroll = couponViewport.scrollWidth - couponViewport.clientWidth;
        previousCoupon.disabled = couponViewport.scrollLeft <= 2;
        nextCoupon.disabled = maxScroll <= 2 || couponViewport.scrollLeft >= maxScroll - 2;
    };

    couponArrows.forEach((button) => {
        button.addEventListener("click", () => {
            const card = couponTrack.querySelector(".coupon-card");
            const gap = parseFloat(getComputedStyle(couponTrack).gap) || 0;
            const direction = button.dataset.couponScroll === "next" ? 1 : -1;
            const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
            couponViewport.scrollBy({ left: direction * (card.getBoundingClientRect().width + gap), behavior });
        });
    });

    couponViewport.addEventListener("scroll", updateCouponArrows, { passive: true });
    window.addEventListener("resize", updateCouponArrows);
    updateCouponArrows();
}

const couponCards = document.querySelectorAll(".coupon-card");
if ("IntersectionObserver" in window) {
    const couponReveal = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
        });
    }, { root: couponViewport, threshold: .18 });

    couponCards.forEach((card) => couponReveal.observe(card));
} else {
    couponCards.forEach((card) => card.classList.add("is-visible"));
}
