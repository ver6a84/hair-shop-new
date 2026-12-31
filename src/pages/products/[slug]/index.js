import Head from 'next/head'
import Products from '@/components/Products'
import CanonicalLink from '@/components/CanonicalLink'
import { getProducts } from '@/api/index'
import { PRODUCT_CATEGORIES, CATEGORY_ID_BY_URL } from '@/utils/constants'
import { PROMO_COOKIE, parsePromo, toFullPriceRange } from '@/utils/discount'
import { useTranslation } from '@/hooks/useTranslation'

// divides evenly into the 2- and 3-column grids
const PAGE_SIZE = 12

// lists narrowed or reordered by these are variations of the category page and share its canonical
const FILTER_PARAMS = ['type', 'length', 'minPrice', 'maxPrice', 'sortOrder']

export async function getServerSideProps(context) {
  const { slug } = context.params
  const query = context.query

  const selectedCategory = CATEGORY_ID_BY_URL[slug] || PRODUCT_CATEGORIES.WIGS
  const page = Math.max(1, Number(query.page) || 1)

  const hasDiscount = parsePromo(query.promo) || parsePromo(context.req.cookies[PROMO_COOKIE])
  const priceRange = hasDiscount ? toFullPriceRange(query) : {}

  const { items, totalPages, totalProducts } = await getProducts({ ...query, ...priceRange, category: selectedCategory, page, limit: PAGE_SIZE })

  // every page of the plain list is its own canonical, so google does not drop the products listed after page 1
  const isPlainPage = page > 1 && page <= totalPages && Number.isInteger(page) && !FILTER_PARAMS.some((param) => query[param])
  const canonicalPath = `/products/${slug}${isPlainPage ? `?page=${page}` : ''}`

  return {
    props: {
      products: Array.isArray(items) ? items : [],
      totalPages: totalPages || 0,
      totalProducts,
      page,
      perPage: PAGE_SIZE,
      selectedCategory,
      canonicalPath
    }
  }
}

export default function ProductsPage({ products, totalPages, totalProducts, page, perPage, selectedCategory, canonicalPath }) {
  const { t } = useTranslation()

  return (
    <>
      <Head>
        <title>{t('meta.categoryTitle', { category: t(`categories.${selectedCategory}`) })}</title>
      </Head>
      <CanonicalLink path={canonicalPath} />
      <Products
        products={products}
        totalPages={totalPages}
        totalProducts={totalProducts}
        page={page}
        perPage={perPage}
        selectedCategory={selectedCategory}
      />
    </>
  )
}
