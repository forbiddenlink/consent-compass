/** @type {import('next-sitemap').IConfig} */
module.exports = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || 'https://consent-compass.vercel.app',
  generateRobotsTxt: true,
  generateIndexSitemap: false,
  // Next.js serves these metadata images as routes, but they are not pages.
  exclude: ['/icon.svg', '/opengraph-image.png', '/twitter-image.png'],
}
