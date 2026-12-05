'use client'

import { createContext, useCallback, useContext } from 'react'
import { useLocalStorage } from '@/hooks/useLocalStorage'

const FavoritesContext = createContext()

// product ids the visitor marked with the heart; kept in localStorage only
export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds, isReady] = useLocalStorage('favorites', [])

  const isFavorite = useCallback((productId) => favoriteIds.includes(productId), [favoriteIds])

  const toggleFavorite = useCallback((productId) => {
    setFavoriteIds((ids) => (ids.includes(productId) ? ids.filter((id) => id !== productId) : [...ids, productId]))
  }, [setFavoriteIds])

  const value = {
    favoriteIds,
    favoritesCount: favoriteIds.length,
    isReady,
    isFavorite,
    toggleFavorite
  }

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>
}

export function useFavorites() {
  const context = useContext(FavoritesContext)
  if (!context) {
    throw new Error('useFavorites must be used within a FavoritesProvider')
  }
  return context
}
