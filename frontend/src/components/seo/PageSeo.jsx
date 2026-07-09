import { useEffect } from 'react'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'

/**
 * PageSeo — Per-page meta tags
 *
 * Usage:
 *   <PageSeo
 *     title="Product Name | Smart Clothing"
 *     description="Best product ever"
 *     image="https://cdn.cloudinary.com/..."
 *     url="https://yoursite.com/products/slug"
 *   />
 *
 * If title/description not provided, falls back to admin-set defaults.
 */
export default function PageSeo({ title, description, image, url, noIndex = false }) {
  const { data } = useGetSettingsQuery()
  const seo = data?.data?.settings?.seo
  const company = data?.data?.settings?.company

  const finalTitle = title || seo?.defaultMetaTitle || company?.name || 'Smart Clothing'
  const finalDesc = description || seo?.defaultMetaDescription || ''
  const finalImage = image || seo?.ogImage || ''
  const finalUrl = url || seo?.canonicalUrl || window.location.href

  useEffect(() => {
    // ── Page title ──────────────────────────────────────────────────────────
    document.title = finalTitle

    // ── Standard meta ───────────────────────────────────────────────────────
    setMeta('description', finalDesc)
    setMeta('robots', noIndex ? 'noindex,nofollow' : 'index,follow')

    // ── Open Graph (Facebook, WhatsApp, etc.) ───────────────────────────────
    setMeta('og:title', finalTitle, 'property')
    setMeta('og:description', finalDesc, 'property')
    setMeta('og:url', finalUrl, 'property')
    setMeta('og:type', 'website', 'property')
    if (finalImage) setMeta('og:image', finalImage, 'property')

    // ── Twitter Card ────────────────────────────────────────────────────────
    setMeta('twitter:card', 'summary_large_image')
    setMeta('twitter:title', finalTitle)
    setMeta('twitter:description', finalDesc)
    if (finalImage) setMeta('twitter:image', finalImage)

    // ── Canonical URL ───────────────────────────────────────────────────────
    let canonical = document.querySelector('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.appendChild(canonical)
    }
    canonical.href = finalUrl

  }, [finalTitle, finalDesc, finalImage, finalUrl, noIndex])

  return null
}

function setMeta(key, content, attrType = 'name') {
  if (content === undefined || content === null) return
  const selector = `meta[${attrType}="${key}"]`
  let tag = document.querySelector(selector)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrType, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}
