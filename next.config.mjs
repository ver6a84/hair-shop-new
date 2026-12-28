/** @type {import('next').NextConfig} */
const nextConfig = {
  // ukrainian pages keep their current urls, russian ones live under /ru
  i18n: {
    locales: ['uk', 'ru'],
    defaultLocale: 'uk',
    // no redirects by Accept-Language: google must see the same page on the same url
    localeDetection: false,
  },
  // the merchant feed is generated from the live api; the url stays the one registered in merchant center
  async rewrites() {
    return [{ source: '/merchant-feed.csv', destination: '/api/merchant-feed' }]
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.perukytyt.com',
        pathname: '/**',
      },
    ],
  },
}


export default nextConfig;

// exposes cloudflare bindings (rate limiter and gemini key for the wig try-on) to `next dev`
if (process.env.NODE_ENV === 'development') {
  const { initOpenNextCloudflareForDev } = await import('@opennextjs/cloudflare')
  initOpenNextCloudflareForDev()
}
