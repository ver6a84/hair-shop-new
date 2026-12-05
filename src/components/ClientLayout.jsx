'use client'

import { CartProvider, FilterProvider, FavoritesProvider } from '@/context'
import Header from './Header'
import Footer from '@/components/Footer'
import MobileTabBar from '@/components/MobileTabBar'
import ScrollToTop from '@/components/ScrollTop'
import styles from '@/styles/layout.module.css'

export default function ClientLayout({ children }) {
  return (
    <CartProvider>
      <FavoritesProvider>
        <FilterProvider>
          <div className={styles.wrapper}>
            <Header />
            <ScrollToTop />
            <main className={styles.main}>{children}</main>
            <Footer />
            <MobileTabBar />
          </div>
        </FilterProvider>
      </FavoritesProvider>
    </CartProvider>
  )
}
