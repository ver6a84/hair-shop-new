import { getCloudflareContext } from '@opennextjs/cloudflare'
import { getProduct } from '@/api'
import { getImageUrlByKey } from '@/api/images'

const MODEL = 'gemini-nano-banana-3'
const API_URL = 'https://generativelanguage.googleapis.com/v1beta/interactions'
const API_REVISION = '2026-05-20'
const API_TIMEOUT_MS = 60_000

const WIG_WIDTH = 768
const WIG_HEIGHT = 1024
const MAX_PHOTO_BYTES = 700 * 1024
// catalog photos of a color are front, side and back on a mannequin
const MAX_WIG_IMAGES = 3

const buildPrompt = (wigImagesCount) => [
  wigImagesCount > 1
    ? `Replace the hairstyle of the person in image 1 with the wig shown on the mannequin in images 2 to ${wigImagesCount + 1}. They are photos of the same wig: image 2 is the front view, the others show it from the side and back.`
    : 'Replace the hairstyle of the person in image 1 with the wig shown on the mannequin in image 2.',
  // without this the model keeps long original hair and only adds the wig bangs
  'Remove all of the person\'s original hair: none of it may be visible, including on the shoulders and neck.',
  'The new hair is exactly this wig — the same length, cut, volume, bangs, color and texture.',
  'Match the wig\'s true hair shade: ignore the color cast of the mannequin photos and do not make the hair warmer, more orange or more saturated than it is in them.',
  'Keep the person\'s face, identity, expression, head position, clothing and background unchanged, the head stays facing the camera as in image 1.',
  'Photorealistic portrait photo.'
].join(' ')

const fetchWigImage = async (imageObj) => {
  const response = await fetch(getImageUrlByKey(imageObj, {
    width: WIG_WIDTH,
    height: WIG_HEIGHT,
    format: 'jpeg'
  }))
  return response.ok ? response.arrayBuffer() : null
}

// the photo is resized in the browser, so the body stays small
export const config = {
  api: {
    bodyParser: { sizeLimit: '1mb' }
  }
}

const toImagePart = (data) => ({ type: 'image', mime_type: 'image/jpeg', data })

const getMimeType = (base64) => (base64.startsWith('iVBOR') ? 'image/png' : 'image/jpeg')

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'method_not_allowed' })
  }

  const { productId, variantId, photo } = req.body ?? {}
  const photoMatch = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(photo ?? '')
  if (!productId || !photoMatch) {
    return res.status(400).json({ error: 'bad_request' })
  }

  const photoBytes = Buffer.from(photoMatch[1], 'base64')
  if (photoBytes.length > MAX_PHOTO_BYTES) {
    return res.status(413).json({ error: 'photo_too_large' })
  }

  // the key is a worker secret (.dev.vars locally), it must never reach the client
  const { env } = getCloudflareContext()
  if (!env.GEMINI_API_KEY) {
    console.error('Wig try-on failed: GEMINI_API_KEY is not set')
    return res.status(500).json({ error: 'not_configured' })
  }

  if (env.TRY_ON_LIMITER) {
    const { success } = await env.TRY_ON_LIMITER.limit({
      key: req.headers['cf-connecting-ip'] ?? 'unknown'
    })
    if (!success) {
      return res.status(429).json({ error: 'rate_limited' })
    }
  }

  // wig images are taken from our own catalog, never from the client
  const product = await getProduct(productId)
  const variant = product?.variants?.find((item) => String(item.id) === String(variantId))
    ?? product?.variants?.[0]
  if (!variant?.images?.length) {
    return res.status(404).json({ error: 'product_not_found' })
  }

  const wigImageObjs = [...variant.images]
    .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0))
    .slice(0, MAX_WIG_IMAGES)
  const wigImages = (await Promise.all(wigImageObjs.map(fetchWigImage))).filter(Boolean)
  if (!wigImages.length) {
    return res.status(502).json({ error: 'wig_image_unavailable' })
  }

  try {
    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'x-goog-api-key': env.GEMINI_API_KEY,
        'Content-Type': 'application/json',
        'Api-Revision': API_REVISION
      },
      body: JSON.stringify({
        model: MODEL,
        input: [
          { type: 'text', text: buildPrompt(wigImages.length) },
          toImagePart(photoMatch[1]),
          ...wigImages.map((image) => toImagePart(Buffer.from(image).toString('base64')))
        ],
        response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '3:4', image_size: '1K' }
      }),
      signal: AbortSignal.timeout(API_TIMEOUT_MS)
    })

    if (!response.ok) {
      console.error('Wig try-on failed:', response.status, await response.text())
      // 402 — prepaid credits are used up, 429 — rate or spend limit
      const quotaExceeded = response.status === 402 || response.status === 429
      return res.status(quotaExceeded ? 503 : 502).json({
        error: quotaExceeded ? 'quota_exceeded' : 'generation_failed'
      })
    }

    const result = await response.json()
    const image = result.steps
      ?.filter((step) => step.type === 'model_output')
      .flatMap((step) => step.content ?? [])
      .find((part) => part.type === 'image')?.data
    if (!image) {
      console.error('Wig try-on returned no image, status:', result.status)
      return res.status(502).json({ error: 'generation_failed' })
    }

    return res.status(200).json({ image: `data:${getMimeType(image)};base64,${image}` })
  } catch (error) {
    console.error('Wig try-on failed:', error)
    return res.status(502).json({ error: 'generation_failed' })
  }
}
