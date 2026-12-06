# Redesign: what is left before release

Branches `redesign/home`, `redesign/catalog` (released), `redesign/product`. Design source: Stitch project "Wig E-Commerce Design".
Search the code for `TODO(redesign)` to find each place mentioned here.

## Done

- Design tokens, fonts (Playfair Display + Manrope, both with Cyrillic), buttons, tags: `src/styles/design-system.css`
- New header (contact bar, search, favourites, cart total, menu row, mobile drawer) and bottom tab bar on phones
- New footer
- Home page: hero, categories, best sellers, consultation banner, guides, store with Google map, benefits
- Product card (used on the home page, catalog, favourites, search): material tag, favourite heart, colour thumbnails, "Купити" button
- Favourites: work fully, stored in the browser (`localStorage`), page `/favorites`
- All new texts in Ukrainian and Russian
- Catalog (`/products/[slug]`): title and intro per category, length tabs for wigs, filters sidebar (on phones a panel that slides up), active filter chips, sorting, numbered pages, store block. 12 products per page.
- `/products`: category cards from the home page
- Product page: swipeable photos with thumbnails, colour picker, quantity, add to cart, online try-on, Telegram/Viber help, store, delivery/payment/return, description and specifications, reviews (new form and list), similar products, a buy bar on phones
- Info pages on one layout (contents list, help and store cards, consultation banner): about (with the store map), delivery, return, care, how to choose, colour guide (cards with a filter by code or name), privacy, offer
- Contacts (`/contact`): contact cards, "Написати нам" form, seller, social links, store with map; `/contact_us` shows the same form. The form sends the same EmailJS fields as before.
- Cart (`/cart`) and checkout (`/checkout`): steps, item cards with quantity and colour name, summary, help card, confirmation with the order number and next steps. The order sent to the API is unchanged.

## Needs your action

### Accessories category
The site already shows "Аксесуари" (category id `4`, url `/products/accessories`) in the menu, footer and home page.
- [ ] Add products with `category_id = 4` in the database. Until then `/products/accessories` is empty.
- [ ] Add a photo: set it in `CATEGORY_IMAGES` in `src/utils/constants.js` (now `null`, so a drawn placeholder is shown).
- [ ] `src/pages/api/merchant-feed.js`: add the Google product category and name for accessories (now they fall back to wigs).
- [ ] `scripts/generate-sitemap.js`: add `accessories` to its own category list once there are products.

### Search
The header search opens `/search?q=…`, which calls `GET /v2/products?q=…`.
- [ ] Deploy `hair-shop-worker` (the `q` filter is added there, not deployed). Until then the API ignores `q` and the search page lists all products.
- To hide search until then: `FEATURES.SEARCH = false` in `src/utils/constants.js`.

### Profile
Customer accounts do not exist. The icon in the header is shown, does nothing, and says "Особистий кабінет — незабаром".
- [ ] Decide: build accounts (API: registration/login, orders history) or hide the icon with `FEATURES.PROFILE = false`.

### Telegram / Viber
All contacts are in one place: `CONTACTS` in `src/utils/constants.js`.
The current values are taken from the old footer (`t.me/perukytut`, Viber `+380932054774`).
- [ ] Check them or replace them there.

### Photos
- [ ] Hero: uses the old `/hero_image.webp`. A new photo in the warm cream style of the design would fit better.
- [ ] Guides: use the old `/care.webp` and `/WigsColors.webp`.

## Not used from the design on purpose

- Claims that cannot be confirmed: "1 200+ клієнтів", "350+ моделей", "80+ відтінків", "сертифікована якість", "гіпоалергенні", "відповідаємо за 15 хвилин", "відправка в день замовлення", "анонімне пакування". They were replaced with facts the site already states (Нова пошта 1–3 days, cash on delivery, return conditions, store address and hours).
- Flat colour dots on product cards: the real variant photos are shown as round thumbnails instead.
- Material Symbols font: icons are inline SVG (`src/components/ui/UiIcon.jsx`) plus the existing brand icons.

### Catalog filters from the design that need data first
Not built, because products do not have this information yet:
- [ ] Bangs (straight / side / none), shade palette, cap construction (classic, monofilament, lace front), "mixed" hair type: need new product fields in the database and the admin.
- [ ] Number of products next to each filter option and "Популярні" / "Новинки" sorting: need API changes.

### Product page parts from the design that need data first
- [ ] Length options with their own prices, cap size, density, weight, cap construction: new product fields.
- [ ] Old price and discount badge: variants have `promo_price`, but the cart charges `price`; showing a promo needs the cart and checkout to use it too.
- [ ] "Разом дешевше" accessory bundle: once accessories are in the shop.

### Cart & checkout parts from the design that need work first
- [ ] Promo codes (hidden for now). Today `POST /v2/promos/redeem` marks a code used as soon as it is typed, and the discount never reaches the order. Fix: check the code without using it, mark it used in `POST /api/checkout`, and save the code and discounted total with the order and in the email.
- [ ] Delivery method choice with city and branch fields (or Nova Poshta search, needs their API key): now one address field.
- [ ] Online payment, payment in parts, free delivery threshold, "do not call me": not offered by the shop.

## Texts to check

- [ ] "Як обрати перуку", FAQ "Чи можна повернути перуку, якщо вона не підійшла?" answers "Так…", but the return page says worn wigs of proper quality are not returnable (КМУ №172). Make them agree (both locales, and the `faq` list used for Google).

## Clean-up

- [ ] `src/styles/pages.module.css` and `variables.css` are no longer used by the redesigned pages; remove what is left unused.
