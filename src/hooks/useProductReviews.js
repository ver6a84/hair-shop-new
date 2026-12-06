import { useCallback, useEffect, useState } from 'react'
import { baseUrl } from '@/api/index'

// Reviews of one product, newest first, with the average rating.
// `add` posts a review and reloads the list.
export default function useProductReviews(productId) {
  const [reviews, setReviews] = useState([])
  const [loaded, setLoaded] = useState(false)

  const load = useCallback(async () => {
    if (!productId) return
    try {
      const res = await fetch(`${baseUrl}/comments?product_id=${productId}`)
      if (!res.ok) throw new Error(`comments: ${res.status}`)
      const data = await res.json()
      const list = Array.isArray(data.comments) ? data.comments : []
      list.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      setReviews(list)
    } catch (error) {
      console.error('Failed to load reviews:', error)
      setReviews([])
    } finally {
      setLoaded(true)
    }
  }, [productId])

  useEffect(() => {
    setLoaded(false)
    load()
  }, [load])

  const add = useCallback(async ({ name, rating, review }) => {
    const res = await fetch(`${baseUrl}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, rating, review, product_id: productId }),
    })
    if (!res.ok) throw new Error(`add comment: ${res.status}`)
    await load()
  }, [productId, load])

  const count = reviews.length
  const average = count ? reviews.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count : 0

  return { reviews, loaded, count, average, add }
}
