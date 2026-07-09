import { useState, useEffect, useCallback, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Heart, Search, Star, ChevronRight, ArrowRight, Truck, Shield, RefreshCw, Headphones, Flame, Zap, Shirt, ChevronLeft } from 'lucide-react'
import { useGetFeaturedProductsQuery, useGetNewArrivalsQuery, useGetProductsQuery } from '@/features/products/productsApi'
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { useGetPublicBannersQuery } from '@/features/banners/bannerApi'
import { useDispatch, useSelector } from 'react-redux'
import { addItem } from '@/features/cart/cartSlice'
import { toggleWishlistItem, selectIsWishlisted } from '@/features/wishlist/wishlistSlice'
import { getImageUrl } from '@/utils/getImageUrl'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'
import { ProductCardSkeleton } from '@/components/shared/Skeletons'
import { Skeleton } from '@/components/ui/skeleton'

// ─── Banner Slider ────────────────────────────────────────────────────────────
function BannerSlider({ banners }) {
  const [current, setCurrent] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)

  const next = useCallback(() => setCurrent(c => (c + 1) % banners.length), [banners.length])
  const prev = () => setCurrent(c => (c - 1 + banners.length) % banners.length)

  useEffect(() => {
    if (banners.length <= 1) return
    const t = setInterval(next, 5000)
    return () => clearInterval(t)
  }, [next, banners.length])

  const handleTouchStart = (e) => { setStartX(e.touches[0].clientX); setIsDragging(true) }
  const handleTouchEnd = (e) => {
    if (!isDragging) return
    const diff = startX - e.changedTouches[0].clientX
    if (Math.abs(diff) > 50) diff > 0 ? next() : prev()
    setIsDragging(false)
  }

  if (!banners.length) return null

  return (
    <div
      className="relative w-full h-[280px] sm:h-[380px] md:h-[480px] overflow-hidden select-none"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {banners.map((banner, i) => (
        <div
          key={banner._id}
          className={`absolute inset-0 transition-opacity duration-700 ${i === current ? 'opacity-100 z-10' : 'opacity-0 z-0'}`}
          style={{ backgroundColor: banner.bgColor || '#1e1b4b' }}
        >
          {banner.image?.url && (
            <img src={getImageUrl(banner.image.url)} alt={banner.title} className="absolute inset-0 w-full h-full object-cover" />
          )}
          <div className="absolute inset-0 bg-gradient-to-r from-black/65 via-black/30 to-transparent" />
          <div className="relative z-10 h-full flex items-center px-6 sm:px-16 md:px-24">
            <div className="max-w-lg" style={{ color: banner.textColor || '#ffffff' }}>
              <h2 className="text-2xl sm:text-4xl md:text-5xl font-extrabold leading-tight mb-3 drop-shadow-lg">{banner.title}</h2>
              {banner.subtitle && <p className="text-sm sm:text-lg opacity-85 mb-6 leading-relaxed">{banner.subtitle}</p>}
              {banner.btnText && banner.btnLink && (
                <Link
                  to={banner.btnLink}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm shadow-lg transition-all hover:-translate-y-0.5"
                  style={{ backgroundColor: banner.textColor || '#fff', color: banner.bgColor || '#1e1b4b' }}
                >
                  {banner.btnText} <ChevronRight size={16} />
                </Link>
              )}
            </div>
          </div>
        </div>
      ))}
      {banners.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/60 transition-all">
            <ChevronLeft size={18} />
          </button>
          <button onClick={next} className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-black/40 backdrop-blur-sm text-white flex items-center justify-center hover:bg-black/60 transition-all">
            <ChevronRight size={18} />
          </button>
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2">
            {banners.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)} className={`rounded-full transition-all duration-300 ${i === current ? 'w-6 h-2 bg-white' : 'w-2 h-2 bg-white/40 hover:bg-white/70'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Circular Category Slider ─────────────────────────────────────────────────
function CategorySlider({ categories, t }) {
  const scrollRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [startX, setStartX] = useState(0)
  const [scrollLeft, setScrollLeft] = useState(0)

  // Build ordered list: for each root cat, insert it then its subcategories
  const rootCats = categories.filter(c => !c.parent)
  const orderedCats = []
  rootCats.forEach(root => {
    orderedCats.push({ ...root, isSub: false })
    const subs = categories.filter(c => c.parent === root._id || c.parent?._id === root._id)
    subs.forEach(sub => orderedCats.push({ ...sub, isSub: true }))
  })

  const onMouseDown = (e) => { setIsDragging(true); setStartX(e.pageX - scrollRef.current.offsetLeft); setScrollLeft(scrollRef.current.scrollLeft) }
  const onMouseMove = (e) => { if (!isDragging) return; e.preventDefault(); const x = e.pageX - scrollRef.current.offsetLeft; scrollRef.current.scrollLeft = scrollLeft - (x - startX) }
  const onMouseUp = () => setIsDragging(false)

  return (
    <section className="py-6 bg-background">
      <div className="max-w-7xl mx-auto px-4">
        <div
          ref={scrollRef}
          className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide cursor-grab active:cursor-grabbing items-end"
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          onMouseDown={onMouseDown}
          onMouseMove={onMouseMove}
          onMouseUp={onMouseUp}
          onMouseLeave={onMouseUp}
        >
          {orderedCats.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              draggable={false}
              className="flex flex-col items-center gap-2 shrink-0 group"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden border-2 border-border group-hover:border-primary transition-all duration-300 shadow-sm group-hover:shadow-md bg-muted/30">
                {cat.image?.url ? (
                  <img src={getImageUrl(cat.image.url)} alt={cat.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" draggable={false} />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 to-primary/5">
                    <Shirt size={28} className="text-primary/40" strokeWidth={1.5} />
                  </div>
                )}
              </div>
              <span className="text-xs sm:text-sm font-semibold text-foreground group-hover:text-primary transition-colors text-center max-w-[80px] sm:max-w-[96px] truncate">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product }) {
  const dispatch = useDispatch()
  const isWishlisted = useSelector(selectIsWishlisted(product._id))
  const { t } = useLanguage()

  const firstVariant = product.variants?.[0]
  const price = firstVariant?.price || product.basePrice || 0
  const originalPrice = firstVariant?.compareAtPrice || null
  const image = product.images?.[0]?.url || product.images?.[0] || ''

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (!firstVariant) return toast.error('No variant available')
    dispatch(addItem({
      productId: product._id,
      variantId: firstVariant._id,
      name: product.name,
      image,
      size: firstVariant.size || '',
      color: firstVariant.color || '',
      unitPrice: price,
      quantity: 1,
      slug: product.slug,
    }))
    toast.success(t.home.addToCart)
  }

  const handleWishlist = (e) => {
    e.preventDefault()
    dispatch(toggleWishlistItem(product._id))
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist')
  }

  return (
    <Link to={`/product/${product.slug}`} className="group relative flex flex-col h-full bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted/30 shrink-0">
        {image ? (
          <img src={getImageUrl(image)} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/20"><Shirt size={48} strokeWidth={1} /></div>
        )}
        {originalPrice && originalPrice > price && (
          <div className="absolute top-3 left-3 bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">
            -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
          </div>
        )}
        {product.isNewArrival && (
          <div className="absolute top-3 left-3 bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full">NEW</div>
        )}
        <button
          onClick={handleWishlist}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200 ${isWishlisted ? 'bg-rose-500 text-white' : 'bg-background/80 backdrop-blur-sm text-muted-foreground hover:bg-rose-50 hover:text-rose-500'}`}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>
        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button onClick={handleAddToCart} className="w-full py-3 bg-primary text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors">
            <ShoppingCart size={15} /> {t.home.addToCart}
          </button>
        </div>
      </div>
      <div className="p-3 flex-1 flex flex-col">
        <p className="text-xs text-muted-foreground mb-1 truncate">{product.category?.name || ''}</p>
        <h3 className="font-semibold text-sm text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors flex-1">{product.name}</h3>
        {product.averageRating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={11} className={i < Math.round(product.averageRating) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30 fill-muted-foreground/10'} />
            ))}
            <span className="text-xs text-muted-foreground ml-1">({product.reviewCount || 0})</span>
          </div>
        )}
        <div className="flex items-center gap-2 mt-auto">
          <span className="text-base font-bold text-primary">৳{fmt(price)}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm text-muted-foreground line-through">৳{fmt(originalPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}

// ─── Category Products Section ────────────────────────────────────────────────
function CategoryProductSection({ category, lang }) {
  const { data, isLoading } = useGetProductsQuery({ category: category._id, limit: 4 })
  const products = data?.data?.products || []

  if (isLoading) {
    return (
      <section className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-4">
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
          {Array.from({ length: 4 }).map((_, i) => <ProductCardSkeleton key={i} />)}
        </div>
      </section>
    )
  }
  if (products.length === 0) return null

  return (
    <section className="max-w-7xl mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          {category.image?.url && (
            <div className="w-9 h-9 rounded-full overflow-hidden border border-border/50 shrink-0">
              <img src={getImageUrl(category.image.url)} alt={category.name} className="w-full h-full object-cover" />
            </div>
          )}
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-foreground">{category.name}</h2>
            <p className="text-xs text-muted-foreground">{products.length} {lang === 'bn' ? 'টি পণ্য' : 'products'}</p>
          </div>
        </div>
        <Link
          to={`/products?category=${category._id}`}
          className="flex items-center gap-1.5 text-sm text-primary font-semibold border border-primary/30 px-3 py-1.5 rounded-lg hover:bg-primary/5 transition-all"
        >
          {lang === 'bn' ? 'আরও দেখুন' : 'View More'} <ArrowRight size={14} />
        </Link>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        {products.slice(0, 4).map(p => <ProductCard key={p._id} product={p} />)}
      </div>
    </section>
  )
}

// ─── Main HomePage ────────────────────────────────────────────────────────────
export default function HomePage() {
  const { data: featuredData, isLoading: featLoading } = useGetFeaturedProductsQuery()
  const { data: newData, isLoading: newLoading } = useGetNewArrivalsQuery()
  const { data: catData } = useGetCategoriesQuery()
  const { data: settingsData } = useGetSettingsQuery()
  const { data: bannerData } = useGetPublicBannersQuery()
  const { t, lang } = useLanguage()

  const featured = featuredData?.data?.products || []
  const newArrivals = newData?.data?.products || []
  const categories = catData?.data?.categories || []
  const rootCategories = categories.filter(c => !c.parent)
  const company = settingsData?.data?.settings?.company
  const campaign = settingsData?.data?.settings?.campaign
  const banners = bannerData?.data?.banners || []

  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
  }

  const FEATURES = [
    { icon: Truck,      title: t.home.freeDelivery,  desc: t.home.freeDeliveryDesc },
    { icon: Shield,     title: t.home.securePayment, desc: t.home.securePaymentDesc },
    { icon: RefreshCw,  title: t.home.easyReturn,    desc: t.home.easyReturnDesc },
    { icon: Headphones, title: t.home.support,        desc: t.home.supportDesc },
  ]

  return (
    <div className="min-h-screen bg-background">

      {/* Banner Slider */}
      {banners.length > 0 && <BannerSlider banners={banners} />}

      {/* Hero (shown if no banners) */}
      {banners.length === 0 && (
        <section className="hero-fallback relative min-h-[85vh] flex items-center justify-center overflow-hidden">
          {/* Animated gradient background */}
          <div className="hero-bg absolute inset-0" />

          {/* Animated floating orbs */}
          <div className="hero-orb hero-orb--1" />
          <div className="hero-orb hero-orb--2" />
          <div className="hero-orb hero-orb--3" />
          <div className="hero-orb hero-orb--4" />

          {/* Grid pattern overlay */}
          <div className="absolute inset-0 opacity-[0.03]" style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '60px 60px'
          }} />

          {/* Radial glow accents */}
          <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-[radial-gradient(circle,_rgba(139,92,246,0.2)_0%,_transparent_70%)] animate-pulse" style={{ animationDuration: '4s' }} />
          <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-[radial-gradient(circle,_rgba(59,130,246,0.15)_0%,_transparent_70%)] animate-pulse" style={{ animationDuration: '5s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[radial-gradient(circle,_rgba(168,85,247,0.08)_0%,_transparent_60%)]" />

          {/* Floating decorative shapes */}
          <div className="hero-shape hero-shape--1">
            <Shirt size={24} strokeWidth={1} />
          </div>
          <div className="hero-shape hero-shape--2">
            <Star size={20} strokeWidth={1} />
          </div>
          <div className="hero-shape hero-shape--3">
            <Heart size={18} strokeWidth={1} />
          </div>

          {/* Main content */}
          <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
            {/* Badge */}
            <div className="hero-badge inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white/[0.07] backdrop-blur-xl border border-white/[0.12] text-violet-300 text-sm font-semibold mb-8 shadow-lg shadow-violet-500/5">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-violet-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-violet-400" />
              </span>
              <Zap size={14} className="text-violet-400" /> {t.home.newCollection}
            </div>

            {/* Title */}
            <h1 className="hero-title text-5xl sm:text-6xl md:text-8xl font-black text-white mb-6 leading-[1.05] tracking-tight">
              {t.home.heroTitle1}<br />
              <span className="hero-gradient-text bg-gradient-to-r from-violet-400 via-fuchsia-400 to-cyan-400 bg-clip-text text-transparent bg-[length:200%_auto]">
                {t.home.heroTitle2}
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-lg sm:text-xl text-slate-300/90 mb-10 max-w-2xl mx-auto leading-relaxed font-light">
              {company?.tagline || t.home.heroSubtitle}
            </p>

            {/* Search bar - glassmorphism style */}
            <form onSubmit={handleSearch} className="flex items-center gap-2 max-w-xl mx-auto mb-10">
              <div className="flex-1 relative group">
                <div className="absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-blue-600 rounded-2xl opacity-0 group-hover:opacity-30 blur transition-opacity duration-500" />
                <div className="relative flex items-center">
                  <Search size={18} className="absolute left-4 text-slate-400" />
                  <input
                    type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.home.searchPlaceholder}
                    className="w-full h-14 pl-12 pr-4 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/[0.1] text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-500/50 focus:bg-white/[0.08] transition-all duration-300 text-base"
                  />
                </div>
              </div>
              <button type="submit" className="h-14 px-7 rounded-2xl bg-gradient-to-r from-violet-600 to-blue-600 text-white font-semibold hover:shadow-lg hover:shadow-violet-500/25 hover:-translate-y-0.5 transition-all duration-300 whitespace-nowrap">
                {t.home.searchBtn}
              </button>
            </form>

            {/* CTA Buttons */}
            <div className="flex items-center justify-center gap-4 flex-wrap mb-12">
              <Link to="/products" className="group relative px-9 py-4 rounded-2xl font-bold text-base overflow-hidden transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-violet-500/20">
                <div className="absolute inset-0 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-blue-600 bg-[length:200%_auto] hero-gradient-text" />
                <span className="relative z-10 text-white flex items-center gap-2">{t.home.shopNow} <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></span>
              </Link>
              <Link to="/products?sort=new" className="px-9 py-4 rounded-2xl bg-white/[0.06] backdrop-blur-xl border border-white/[0.12] text-white font-bold text-base hover:bg-white/[0.12] hover:-translate-y-1 transition-all duration-300">
                {t.home.newArrivals}
              </Link>
            </div>

            {/* Trust indicators - glassmorphism cards */}
            <div className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap">
              {[
                { icon: Truck, label: t.home.freeDelivery },
                { icon: Shield, label: t.home.securePayment },
                { icon: RefreshCw, label: t.home.easyReturn },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] backdrop-blur-sm border border-white/[0.06] text-slate-400 text-xs sm:text-sm font-medium hover:bg-white/[0.08] hover:text-white transition-all duration-300 cursor-default">
                  <item.icon size={15} className="text-violet-400/80" />
                  {item.label}
                </div>
              ))}
            </div>
          </div>

          {/* Bottom fade */}
          <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-background to-transparent z-10" />
        </section>
      )}

      {/* Category Circular Slider */}
      {categories.length > 0 && <CategorySlider categories={categories} t={t} />}

      {/* Featured Products */}
      {(featLoading || featured.length > 0) && (
        <section className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
                <Flame size={20} className="text-rose-500" /> {t.home.featuredProducts}
              </h2>
              <p className="text-muted-foreground text-sm mt-0.5">{t.home.handpicked}</p>
            </div>
            <Link to="/products?featured=true" className="flex items-center gap-1.5 text-sm text-primary font-medium hover:gap-2.5 transition-all">
              {t.home.viewAll} <ArrowRight size={14} />
            </Link>
          </div>
          {featLoading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {Array.from({ length: 8 }).map((_, i) => <ProductCardSkeleton key={i} />)}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
              {featured.slice(0, 8).map(p => <ProductCard key={p._id} product={p} />)}
            </div>
          )}
        </section>
      )}

      {/* New Arrivals */}
      {(newLoading || newArrivals.length > 0) && (
        <section className="bg-muted/30 py-6">
          <div className="max-w-7xl mx-auto px-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-foreground flex items-center gap-2">
                  <Zap size={20} className="text-primary" /> {t.home.newArrivals}
                </h2>
                <p className="text-muted-foreground text-sm mt-0.5">{t.home.freshStyles}</p>
              </div>
              <Link to="/products?sort=new" className="flex items-center gap-1.5 text-sm text-primary font-medium hover:gap-2.5 transition-all">
                {t.home.seeAll} <ArrowRight size={14} />
              </Link>
            </div>
            {newLoading ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {Array.from({ length: 5 }).map((_, i) => <ProductCardSkeleton key={i} />)}
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {newArrivals.slice(0, 10).map(p => <ProductCard key={p._id} product={p} />)}
              </div>
            )}
          </div>
        </section>
      )}

      {/* Category-wise Product Sections (root + subcategories) */}
      {rootCategories.slice(0, 5).map(cat => (
        <div key={cat._id}>
          {/* Root category products */}
          <CategoryProductSection category={cat} lang={lang} />
          {/* Subcategory products */}
          {categories
            .filter(c => c.parent === cat._id || c.parent?._id === cat._id)
            .map(sub => (
              <CategoryProductSection key={sub._id} category={sub} lang={lang} />
            ))}
        </div>
      ))}

      {/* Features Strip — before footer */}
      <section className="border-y border-border/50 bg-card/50 backdrop-blur mt-4">
        <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 divide-x divide-border/50">
          {FEATURES.map((f) => (
            <div key={f.title} className="flex items-center gap-3 py-5 px-4 sm:px-6 hover:bg-primary/3 transition-colors">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                <f.icon size={20} className="text-primary" />
              </div>
              <div>
                <p className="text-sm font-semibold text-foreground">{f.title}</p>
                <p className="text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>


    </div>
  )
}
