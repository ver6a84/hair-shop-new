// App constants
export const SITE_URL = 'https://perukytut.com.ua'

// Locales
export const LOCALES = {
  UK: 'uk',
  RU: 'ru'
}
export const DEFAULT_LOCALE = LOCALES.UK
// while false, /ru pages are noindex and not linked via hreflang/sitemap/language switcher.
// switch to true once the static texts are translated to russian
export const RU_LOCALE_READY = true

export const APP_NAME = 'Hair Shop'
export const APP_VERSION = '1.0.0'

// API endpoints
export const API_BASE_URL = process.env.NODE_ENV === 'production' 
  ? 'https://api.hairshop.com' 
  : 'http://localhost:3000/api'

// Product categories
export const PRODUCT_CATEGORIES = {
  WIGS: 1,
  TAILS: 2,
  TOPPERS: 3,
  // TODO(redesign): the category has no products in the database yet — see REDESIGN_TODO.md
  ACCESSORIES: 4
};
export const COLOR_CATEGORIES = {
  LIGHT: 1,
  DARK: 2
}

const HAIR_TYPES = {
  NATURAL: 1,
  SYNTHETIC: 2
};

 export const HAIR_LENGTHS = {
  SHORT: [0, 20],
  MEDIUM: [21, 30],
  LONG: [31, 100]
};

export const CATEGORIES_URLS = {
  [PRODUCT_CATEGORIES.WIGS]: 'wigs',
  [PRODUCT_CATEGORIES.TAILS]: 'tails',
  [PRODUCT_CATEGORIES.TOPPERS]: 'toppers',
  [PRODUCT_CATEGORIES.ACCESSORIES]: 'accessories'
};

export const CATEGORY_ID_BY_URL = {
  [CATEGORIES_URLS[PRODUCT_CATEGORIES.WIGS]]: PRODUCT_CATEGORIES.WIGS,
  [CATEGORIES_URLS[PRODUCT_CATEGORIES.TAILS]]: PRODUCT_CATEGORIES.TAILS,
  [CATEGORIES_URLS[PRODUCT_CATEGORIES.TOPPERS]]: PRODUCT_CATEGORIES.TOPPERS,
  [CATEGORIES_URLS[PRODUCT_CATEGORIES.ACCESSORIES]]: PRODUCT_CATEGORIES.ACCESSORIES
};

// category card pictures in /public; null shows a drawn placeholder until a photo is added
export const CATEGORY_IMAGES = {
  [PRODUCT_CATEGORIES.WIGS]: '/wigs_desktop.webp',
  [PRODUCT_CATEGORIES.TAILS]: '/tails_desktop.webp',
  [PRODUCT_CATEGORIES.TOPPERS]: '/toppers_desktop.webp',
  [PRODUCT_CATEGORIES.ACCESSORIES]: null
};

// one place for every contact the layout shows
export const CONTACTS = {
  phones: [
    { href: 'tel:+380932054774', label: '+380 93 205-47-74' },
    { href: 'tel:+380634367991', label: '+380 63 436-79-91' }
  ],
  email: 'perukitut@gmail.com',
  telegram: 'https://t.me/perukytut',
  viber: 'viber://chat?number=%2B380932054774',
  instagram: 'https://www.instagram.com/perukytut',
  facebook: 'https://www.facebook.com/profile.php?id=61582294457333',
  mapsPlace: 'https://www.google.com/maps/place/%D0%9F%D0%B5%D1%80%D1%83%D0%BA%D0%B8+%D0%B2+%D0%92%D1%96%D0%BD%D0%BD%D0%B8%D1%86%D1%96/@49.2387066,28.4998818,17z',
  // the final embed url: the short maps.google.com link redirects through a response that forbids framing
  mapsEmbed: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m3!2m1!1s49.2387066,28.4998818!6i17!3m1!1suk!5m1!1suk'
}

// switches for parts of the redesign that need more than the frontend to work — see REDESIGN_TODO.md
export const FEATURES = {
  // needs the `q` filter of GET /v2/products deployed in hair-shop-worker
  SEARCH: true,
  // stored in the browser only, works as is
  FAVORITES: true,
  // customer accounts do not exist yet: the icon is shown but does nothing
  PROFILE: true
}

// Routes
export const ROUTES = {
  HOME: '/',
  PRODUCTS: '/products',
  CART: '/cart',
  ABOUT: '/about',
  CONTACT: '/contact',
  CONTACT_US: '/contact_us',
  DELIVERY: '/delivery-ukraine',
  RETURN: '/return',
  CARE: '/care',
  COLORS: '/colors',
  HOW_TO_CHOOSE: '/yak-obraty-peruku',
  SHINE_SPRAY: '/sprey-dlya-blysku-shtuchnoho-volossya',
  SAVE_ON_WIGS: '/yak-kupyty-peruku-deshevshe',
  TRY_ON: '/prymirka-peruky-onlain',
  FAVORITES: '/favorites',
  SEARCH: '/search',
  PRIVACY: '/privacy',
  OFERTA: '/oferta'
}

export const SERVICE_ID = 'service_j7qrtug'
export const TEMPLATE_ID_CONTACT_US = 'template_suxpbsw'
export const TEMPLATE_ID_ORDER = 'template_hs606rg'
export const PUBLIC_KEY = 'b2mz7W1o1e4LwrwL3'

// the product the shine spray article is about
export const SHINE_SPRAY_ID = '1217a0aa-0427-409c-979f-329691f5e538'

export const LIDER_IDS = [
  '306085fd-19a0-4c70-99f7-918c59ecc535',
  'f6d24824-9f17-4e25-9a74-77ba0439177f',
  'e09d3e06-1a45-40ea-95c6-d87706cbfbfd',
  '3c9c488f-43f0-4b66-b0f3-418e3fbdc938',
  '63c2b4ba-e523-4cf3-bfcf-568d2c9f7fb5',
  '2f2f7f67-0037-41f1-9463-e0f4e0a84cbf'
];
