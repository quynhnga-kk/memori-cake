# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Memori Cake: a static Vietnamese bakery storefront in plain HTML/CSS/JS. No framework, no build step, no package.json, no linter, no test suite. All UI copy is Vietnamese with full diacritics (`<html lang="vi">`).

## Running

- Open with VS Code Live Server on port 5501 (`.vscode/settings.json`), or any static server from the repo root (e.g. `npx serve .` / `python -m http.server 5501`). Pages also work over `file://`.
- The real home page is `index/index.html`; the root `index.html` only redirects there (keeping query/hash).
- `.tmp-rating-check.cjs` is a throwaway headless-Chrome (CDP) layout check for the home page's rating block, not a maintained test.

## Layout

- One folder per page, files named after the folder: `cart/cart.{html,css,js}`. Folders holding two pages: `checkout-thanks/` (`checkout.*`, `thanks.*`), `login-register/` (`login.*`, `register.*`). `support/` holds static policy pages with inline styles.
- `shared-nav.css` (repo root) styles the header dropdown; it is linked **after** each page's own CSS.
- Images live in `images/Images/` with Vietnamese filenames (spaces + diacritics); reference them relatively, e.g. `../images/Images/Dây chữ 01.jpg`.
- Every page duplicates the same header (`a.brand` → logo + script wordmark `.brand-name` "Memori Cake" (Google Font *Great Vibes*, styled in `shared-nav.css`), linking to `aboutus/aboutus.html` "Về chúng tôi" → `nav aria-label="Menu chính"` → `details/summary` "Sản phẩm" dropdown (Bánh, Phụ kiện) → Giỏ hàng with `.cart-badge` → Liên hệ → `.nav-cta` Đăng nhập, current page marked `aria-current="page"`). A menu change must be repeated on every page.
- Each page's CSS defines its own `:root` palette. `index/index.css` uses a wine/cream palette (`--rose: #7A2A3D`); other pages still use the older pink one (`--rose: #bd6b78`). Use the variables of the file being edited; don't unify palettes unless asked.

## Cross-page data flow (localStorage)

There is no backend. Pages pass state through localStorage, and helper functions (`getCart`, `saveCart`, `formatPrice`, `toNumber`, `createProductId`) are copy-pasted per file — keep names and behavior identical when adding another copy.

| Key | Shape | Written by | Read by |
|---|---|---|---|
| `memoriCart` | `[{ id, name, detail, image, price: number, quantity }]` | products, product-detail, accessories, accessories-detail | cart, checkout, and the header badge on pages that have one |
| `memoriProduct` | product clicked for "Xem chi tiết" (`price` is a string) | index, products | product-detail |
| `memoriCheckout` | `{ note, giftCard, giftCardFee, giftCardMessage, delivery, couponCode, shippingFee, discount }` (amounts after the coupon; gift card adds 10.000đ to the total, not to the coupon minimum) | cart | checkout |
| `memoriLastOrder` | `{ customer, cart, payment, checkoutInfo: { …, couponCode, shippingFee, discountAmount } }` | checkout | thanks |
| `memoriWishlist` | array of product ids | products | products |
| `memoriSavedCoupons` | array of coupon codes copied on the home page ("coupon wallet") | index, cart | cart (lists them as radio options, eligible codes first, biggest saving first); checkout removes the code used in the order |
| `memoriPendingCoupon` | the one code selected for the order in the cart (only valid codes) | cart | cart (preselects it); removed after an order |
| `memoriReviews` | `[{ id, name, email, type, rating: number, content, photo: data URL or null, createdAt }]` reviews sent from the form on the customer page (photo resized to 900px JPEG; the sender can delete their own) | customer | customer (appended to the end of the review slider, newest last; counted in the star filter) |
| `memoriUserCarts` | `{ userId: cart }`: each account's cart, stashed when the account leaves (logout, or the session found missing on page load) | shared-auth.js | shared-auth.js (merged into `memoriCart` on login: same id + detail → quantities summed, capped at `AUTH_MAX_QTY` 99) |
| `memoriCartOwner` | user id that owns the current `memoriCart` (absent = guest cart) | shared-auth.js | shared-auth.js (`syncAuthCartOwner()` on every page load) |

Gotchas:
- Accessories also write `memoriCart` (items carry an extra `key`). `accessories-detail.js` uses `${productId}:${optionId}[:digits]` as the id; the listing (`accessories.js`) adds the card as-is with the card's `data-id`, except `bong-so` / `nen-so`, which go to the detail page because their price depends on the chosen digits.
- Older data may use `qty` instead of `quantity`: read `item.quantity ?? item.qty`, always write `quantity`.
- Product ids are the name without diacritics, kebab-cased (`createProductId`). Cake product data lives in the HTML cards of `products/products.html` (JS reads the DOM); accessory data lives in JS objects in `accessories-detail.js`, selected by `?id=…&opt=…`. `product-detail` reads `?id=` plus `memoriProduct`.
- Prices in the cart are numbers, displayed via `toLocaleString("vi-VN")` as `250.000đ`.
- Wrap every localStorage read in `try/catch` and validate the type (`Array.isArray`).
- Checkout needs login: the cart button sends guests to `login-register/login.html?redirect=checkout` (`REDIRECT_URLS` in login.js whitelists targets), and `checkout.js` redirects to login when there is no session, or back to the cart when it is empty. On `cart.html` and `checkout.html`, `shared-auth.js` is loaded **before** the page script for this reason. Adding to the cart never needs login.
- Coupons: the six codes shown on the home page are defined in `COUPONS` + `getCouponResult()`, copied identically in `cart/cart.js` and `checkout-thanks/checkout.js`. Adding or changing a code means editing the home-page ticket (`index/index.html`) and both copies.

## Conventions

- HTML: 4-space indent; titles `Tên trang | Memori Cake`; section comments in Vietnamese uppercase (`<!-- SẢN PHẨM NỔI BẬT -->`); section headers as `.section-head` → `.section-eyebrow` / `h2` / `.section-intro`; JS hooks via `data-*` or `id`, not styling classes; inline SVG icons with `aria-hidden="true"`; Vietnamese `alt` text; below-the-fold images get `loading="lazy" decoding="async"` and dimensions.
- CSS: major sections `/* ==================== TÊN PHẦN ==================== */`; kebab-case block classes (home hero uses prefixed BEM, `mh-hero__content`); state classes follow the file (`.is-active` in newer code, `.active` in older); desktop-first with `@media (max-width: …)` grouped at the end, then `prefers-reduced-motion`. Fonts: Google Fonts *Be Vietnam Pro* (body) + *Playfair Display* (headings).
- JS: classic scripts at the end of `<body>` (no modules). `checkout-thanks/checkout.js` is the reference ordering: constants → state → read data → formatting → calculations → render → actions → event wiring → init. Comments and `console.error` messages in Vietnamese. Use modern syntax; `product-detail.js` is legacy style (`var`, IIFE, string concatenation) — don't spread it.

## Git

Team project with one branch per feature/teammate merged into `main` via PRs; keep diffs scoped to the page being worked on.
