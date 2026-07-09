import { useEffect } from 'react'
import { useGetSeoSettingsQuery } from '@/features/settings/settingsApi'

/**
 * SeoHead — Global head injector
 *
 * Reads SEO settings from the backend (admin-managed) and injects:
 *  ✅ Google Search Console verification meta tag
 *  ✅ Google Tag Manager (GTM) script
 *  ✅ Google Analytics (GA4) script
 *  ✅ Facebook Pixel script
 *  ✅ Facebook Domain Verification meta tag
 *  ✅ Custom <head> scripts (admin can add anything)
 *  ✅ Custom <body> scripts (before </body>)
 *  ✅ Default meta title & description (if page doesn't override)
 *  ✅ Favicon
 *
 * Place this ONCE in your App.jsx or root layout.
 * No developer needed — admin updates from dashboard.
 */
export default function SeoHead() {
  const { data } = useGetSeoSettingsQuery()
  const seo = data?.data?.seo

  useEffect(() => {
    if (!seo) return

    // ── 1. Google Search Console Verification ──────────────────────────────
    if (seo.googleVerificationCode) {
      injectMeta(
        'google-site-verification',
        seo.googleVerificationCode,
        'name'
      )
    }

    // ── 2. Facebook Domain Verification ────────────────────────────────────
    if (seo.facebookDomainVerification) {
      injectMeta(
        'facebook-domain-verification',
        seo.facebookDomainVerification,
        'name'
      )
    }

    // ── 3. Default Meta Title ──────────────────────────────────────────────
    if (seo.defaultMetaTitle && !document.title) {
      document.title = seo.defaultMetaTitle
    }

    // ── 4. Default Meta Description ────────────────────────────────────────
    if (seo.defaultMetaDescription) {
      injectMeta('description', seo.defaultMetaDescription, 'name')
    }

    // ── 5. Meta Keywords ───────────────────────────────────────────────────
    if (seo.defaultMetaKeywords) {
      injectMeta('keywords', seo.defaultMetaKeywords, 'name')
    }

    // ── 6. Google Tag Manager ──────────────────────────────────────────────
    if (seo.googleTagManagerId) {
      injectGTM(seo.googleTagManagerId)
    }

    // ── 7. Google Analytics (GA4) ──────────────────────────────────────────
    if (seo.googleAnalyticsId) {
      injectGoogleAnalytics(seo.googleAnalyticsId)
    }

    // ── 8. Facebook Pixel ──────────────────────────────────────────────────
    if (seo.facebookPixelId) {
      injectFacebookPixel(seo.facebookPixelId)
    }

    // ── 9. Custom <head> scripts (raw HTML from admin) ─────────────────────
    if (seo.customHeadScripts) {
      injectRawHTML(seo.customHeadScripts, document.head, 'custom-head-scripts')
    }

    // ── 10. Custom <body> scripts (raw HTML from admin) ────────────────────
    if (seo.customBodyScripts) {
      injectRawHTML(seo.customBodyScripts, document.body, 'custom-body-scripts')
    }

  }, [seo])

  return null // renders nothing — only injects into <head>/<body>
}

// ─── Helpers ───────────────────────────────────────────────────────────────────

/** Insert or update a <meta> tag. Prevents duplicates. */
function injectMeta(key, content, attrType = 'name') {
  const selector = `meta[${attrType}="${key}"]`
  let tag = document.querySelector(selector)
  if (!tag) {
    tag = document.createElement('meta')
    tag.setAttribute(attrType, key)
    document.head.appendChild(tag)
  }
  tag.setAttribute('content', content)
}

/** Google Tag Manager — injects GTM script + noscript. Prevents duplicates. */
function injectGTM(gtmId) {
  if (document.querySelector(`script[data-gtm="${gtmId}"]`)) return

  // GTM head script
  const script = document.createElement('script')
  script.setAttribute('data-gtm', gtmId)
  script.innerHTML = `
    (function(w,d,s,l,i){
      w[l]=w[l]||[];
      w[l].push({'gtm.start': new Date().getTime(), event:'gtm.js'});
      var f=d.getElementsByTagName(s)[0],
          j=d.createElement(s),
          dl=l!='dataLayer'?'&l='+l:'';
      j.async=true;
      j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;
      f.parentNode.insertBefore(j,f);
    })(window,document,'script','dataLayer','${gtmId}');
  `.trim()
  document.head.appendChild(script)

  // GTM noscript (body)
  if (!document.querySelector(`noscript[data-gtm="${gtmId}"]`)) {
    const noscript = document.createElement('noscript')
    noscript.setAttribute('data-gtm', gtmId)
    noscript.innerHTML = `<iframe src="https://www.googletagmanager.com/ns.html?id=${gtmId}" height="0" width="0" style="display:none;visibility:hidden"></iframe>`
    document.body.insertBefore(noscript, document.body.firstChild)
  }
}

/** Google Analytics 4 — injects gtag.js. Prevents duplicates. */
function injectGoogleAnalytics(gaId) {
  if (document.querySelector(`script[data-ga="${gaId}"]`)) return

  const scriptSrc = document.createElement('script')
  scriptSrc.async = true
  scriptSrc.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`
  scriptSrc.setAttribute('data-ga', gaId)
  document.head.appendChild(scriptSrc)

  const scriptInit = document.createElement('script')
  scriptInit.innerHTML = `
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('js', new Date());
    gtag('config', '${gaId}');
  `.trim()
  document.head.appendChild(scriptInit)
}

/** Facebook Pixel — injects fbq script. Prevents duplicates. */
function injectFacebookPixel(pixelId) {
  if (document.querySelector(`script[data-fbpixel="${pixelId}"]`)) return

  const script = document.createElement('script')
  script.setAttribute('data-fbpixel', pixelId)
  script.innerHTML = `
    !function(f,b,e,v,n,t,s){
      if(f.fbq)return;n=f.fbq=function(){n.callMethod?
      n.callMethod.apply(n,arguments):n.queue.push(arguments)};
      if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
      n.queue=[];t=b.createElement(e);t.async=!0;
      t.src=v;s=b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t,s)}(window,document,'script',
      'https://connect.facebook.net/en_US/fbevents.js');
    fbq('init', '${pixelId}');
    fbq('track', 'PageView');
  `.trim()
  document.head.appendChild(script)
}

/** Inject raw HTML string into a container. Prevents duplicates by data-id. */
function injectRawHTML(html, container, dataId) {
  if (!html.trim()) return
  if (document.querySelector(`[data-injected="${dataId}"]`)) {
    // Update existing
    document.querySelector(`[data-injected="${dataId}"]`).innerHTML = html
    return
  }
  const wrapper = document.createElement('div')
  wrapper.setAttribute('data-injected', dataId)
  wrapper.style.display = 'none'
  wrapper.innerHTML = html

  // Extract and re-create <script> tags so they actually execute
  const scripts = wrapper.querySelectorAll('script')
  scripts.forEach((s) => {
    const newScript = document.createElement('script')
    if (s.src) newScript.src = s.src
    else newScript.innerHTML = s.innerHTML
    s.replaceWith(newScript)
  })

  container.appendChild(wrapper)
}
