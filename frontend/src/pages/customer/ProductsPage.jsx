import { useState, useEffect } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { SlidersHorizontal, X, Search, Star, Heart, ShoppingCart, ChevronDown, ChevronRight, ChevronLeft, Grid3X3, LayoutList, Shirt, SearchX, Ruler } from 'lucide-react'
import { useGetProductsQuery } from '@/features/products/productsApi'
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi'
import { useDispatch, useSelector } from 'react-redux'
import { addItem } from '@/features/cart/cartSlice'
import { toggleWishlistItem, selectIsWishlisted } from '@/features/wishlist/wishlistSlice'
import { getImageUrl } from '@/utils/getImageUrl'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'
import * as Dialog from '@radix-ui/react-dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductCardSkeleton } from '@/components/shared/Skeletons'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free Size']
const COLORS = ['Black', 'White', 'Red', 'Blue', 'Green', 'Yellow', 'Orange', 'Pink', 'Purple', 'Grey', 'Brown', 'Navy']

// Removed SizeGuideModal from here

// ─── Product Card ─────────────────────────────────────────────────────────────
function ProductCard({ product, t }) {
  const dispatch = useDispatch()
  const isWishlisted = useSelector(selectIsWishlisted(product._id))
  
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
      slug: product.slug 
    }))
    toast.success(t.home.addToCart)
  }

  return (
    <Link to={`/product/${product.slug}`} className="group relative flex flex-col h-full bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted/30 shrink-0">
        {image ? (
          <img src={getImageUrl(image)} alt={product.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
            <Shirt size={44} strokeWidth={1} />
          </div>
        )}
        
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {originalPrice && originalPrice > price && (
            <div className="bg-rose-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm w-fit">
              -{Math.round(((originalPrice - price) / originalPrice) * 100)}%
            </div>
          )}
          {product.isNewArrival && (
            <div className="bg-emerald-500 text-white text-[11px] font-bold px-2 py-0.5 rounded-full shadow-sm w-fit">
              NEW
            </div>
          )}
        </div>

        <button
          onClick={(e) => { 
            e.preventDefault(); 
            dispatch(toggleWishlistItem(product._id)); 
            toast.success(isWishlisted ? 'Removed' : 'Wishlisted!') 
          }}
          className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center shadow-sm transition-all duration-300 ${isWishlisted ? 'bg-rose-500 text-white' : 'bg-background/90 backdrop-blur-sm text-muted-foreground hover:bg-rose-50 hover:text-rose-500 hover:scale-110'}`}
        >
          <Heart size={15} fill={isWishlisted ? 'currentColor' : 'none'} className={isWishlisted ? 'scale-110' : ''} />
        </button>

        <div className="absolute bottom-0 left-0 right-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300">
          <button
            onClick={handleAddToCart}
            className="w-full py-3.5 bg-primary/95 backdrop-blur-sm text-primary-foreground text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary transition-colors"
          >
            <ShoppingCart size={16} /> {t.home.addToCart}
          </button>
        </div>
      </div>
      
      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-1">
          <p className="text-xs font-medium text-muted-foreground truncate">{product.category?.name || t.home.clothing}</p>
          {firstVariant?.size && (
             <span className="text-[10px] font-bold px-1.5 py-0.5 bg-muted rounded text-muted-foreground">{firstVariant.size}</span>
          )}
        </div>
        
        <h3 className="font-semibold text-[15px] text-foreground line-clamp-2 mb-2 group-hover:text-primary transition-colors flex-1 leading-snug">
          {product.name}
        </h3>
        
        {product.averageRating > 0 && (
          <div className="flex items-center gap-1 mb-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} size={12} className={i < Math.round(product.averageRating) ? 'text-amber-400 fill-amber-400' : 'text-muted-foreground/30 fill-muted-foreground/10'} />
            ))}
            <span className="text-xs font-medium text-muted-foreground ml-1">({product.reviewCount || 0})</span>
          </div>
        )}
        
        <div className="flex items-center gap-2 mt-auto pt-2">
          <span className="text-lg font-bold text-primary">৳{fmt(price)}</span>
          {originalPrice && originalPrice > price && (
            <span className="text-sm font-medium text-muted-foreground line-through decoration-muted-foreground/50">৳{fmt(originalPrice)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}

// ─── Categories Sidebar Component ─────────────────────────────────────────────
function CategorySidebar({ categories, currentCategory, setParam }) {
  const rootCats = categories.filter(c => !c.parent)
  const [expandedCats, setExpandedCats] = useState({})

  // If a child is selected, auto-expand its parent
  useEffect(() => {
    if (currentCategory) {
      const selected = categories.find(c => c._id === currentCategory)
      if (selected?.parent) {
        setExpandedCats(prev => ({ ...prev, [selected.parent._id || selected.parent]: true }))
      } else {
        setExpandedCats(prev => ({ ...prev, [currentCategory]: true }))
      }
    }
  }, [currentCategory, categories])

  const toggleExpand = (id, e) => {
    e.stopPropagation()
    setExpandedCats(prev => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="space-y-1">
      <button 
        onClick={() => setParam('category', '')} 
        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${!currentCategory ? 'bg-primary text-primary-foreground shadow-sm' : 'hover:bg-muted/60 text-muted-foreground hover:text-foreground'}`}
      >
        All Categories
      </button>
      
      {rootCats.map(cat => {
        const children = categories.filter(c => c.parent?._id === cat._id || c.parent === cat._id)
        const hasChildren = children.length > 0
        const isSelected = currentCategory === cat._id
        const isExpanded = expandedCats[cat._id]
        const childIsSelected = children.some(c => c._id === currentCategory)

        return (
          <div key={cat._id} className="flex flex-col">
            <div className={`flex items-center rounded-lg transition-all ${isSelected || childIsSelected ? 'bg-primary/5 border border-primary/20' : 'hover:bg-muted/40 border border-transparent'}`}>
              <button 
                onClick={() => setParam('category', cat._id)} 
                className={`flex-1 text-left px-3 py-2.5 text-sm font-medium transition-colors ${isSelected ? 'text-primary' : childIsSelected ? 'text-primary/80' : 'text-foreground'}`}
              >
                {cat.name}
              </button>
              
              {hasChildren && (
                <button 
                  onClick={(e) => toggleExpand(cat._id, e)}
                  className="p-2 mr-1 rounded-md text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                >
                  <ChevronDown size={16} className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`} />
                </button>
              )}
            </div>

            {hasChildren && isExpanded && (
              <div className="flex flex-col gap-1 pl-4 pr-1 py-1.5 ml-2 mt-1 border-l-2 border-primary/10">
                {children.map(child => (
                  <button 
                    key={child._id}
                    onClick={() => setParam('category', child._id)}
                    className={`w-full text-left px-3 py-2 rounded-md text-sm transition-all flex items-center gap-2 ${currentCategory === child._id ? 'bg-primary/10 text-primary font-medium' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`}
                  >
                    <div className={`w-1.5 h-1.5 rounded-full ${currentCategory === child._id ? 'bg-primary' : 'bg-transparent'}`} />
                    {child.name}
                  </button>
                ))}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ─── Main ProductsPage ────────────────────────────────────────────────────────
export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filterOpen, setFilterOpen] = useState(false)
  const { t, lang } = useLanguage()

  // Params
  const search = searchParams.get('search') || ''
  const category = searchParams.get('category') || ''
  const sort = searchParams.get('sort') || 'new'
  const minPrice = searchParams.get('minPrice') || ''
  const maxPrice = searchParams.get('maxPrice') || ''
  const size = searchParams.get('size') || ''
  const color = searchParams.get('color') || ''
  const page = Number(searchParams.get('page')) || 1
  const [view, setView] = useState('grid')

  const [localMin, setLocalMin] = useState(minPrice)
  const [localMax, setLocalMax] = useState(maxPrice)
  const [searchInput, setSearchInput] = useState(search)

  const { data: productsData, isLoading, isFetching } = useGetProductsQuery({
    search, category, sort, minPrice, maxPrice, size, color, page, limit: 16
  })
  const { data: catData } = useGetCategoriesQuery()

  const products = productsData?.data?.products || []
  const pagination = productsData?.data?.pagination || {}
  const categories = catData?.data?.categories || []

  // Update localized sort options based on language
  const SORT_OPTIONS = [
    { label: lang === 'bn' ? 'নতুন আগে' : 'Newest First', value: 'new' },
    { label: lang === 'bn' ? 'দাম: কম থেকে বেশি' : 'Price: Low to High', value: 'price_asc' },
    { label: lang === 'bn' ? 'দাম: বেশি থেকে কম' : 'Price: High to Low', value: 'price_desc' },
    { label: lang === 'bn' ? 'সবচেয়ে জনপ্রিয়' : 'Most Popular', value: 'popular' },
  ]

  const setParam = (key, value) => {
    const params = Object.fromEntries(searchParams.entries())
    if (value) params[key] = value
    else delete params[key]
    
    if (key !== 'page') {
      params.page = '1'
    }
    
    setSearchParams(params)
    if (window.innerWidth < 1024) setFilterOpen(false)
  }

  const applyPrice = () => {
    const params = Object.fromEntries(searchParams.entries())
    if (localMin) params.minPrice = localMin; else delete params.minPrice
    if (localMax) params.maxPrice = localMax; else delete params.maxPrice
    params.page = '1'
    setSearchParams(params)
    if (window.innerWidth < 1024) setFilterOpen(false)
  }

  const clearAll = () => {
    setLocalMin(''); setLocalMax(''); setSearchInput('')
    setSearchParams({})
    if (window.innerWidth < 1024) setFilterOpen(false)
  }

  const activeFilters = [
    category && { label: categories.find(c => c._id === category)?.name || 'Category', key: 'category' },
    size && { label: `Size: ${size}`, key: 'size' },
    color && { label: `Color: ${color}`, key: 'color' },
    minPrice && { label: `Min ৳${minPrice}`, key: 'minPrice' },
    maxPrice && { label: `Max ৳${maxPrice}`, key: 'maxPrice' },
  ].filter(Boolean)

  return (
    <div className="bg-muted/10 min-h-screen pb-10">


      <div className="max-w-7xl mx-auto px-4 py-4">
        {/* Search + Sort bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3 mb-4 bg-card p-2 rounded-2xl shadow-sm border border-border/50">
          <form
            onSubmit={(e) => { e.preventDefault(); setParam('search', searchInput) }}
            className="flex-1 w-full sm:w-auto relative"
          >
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder={t.home.searchPlaceholder}
              className="w-full h-12 pl-11 pr-4 rounded-xl bg-muted/30 border-transparent text-sm focus:outline-none focus:bg-background focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {searchInput && (
              <button type="button" onClick={() => {setSearchInput(''); setParam('search', '')}} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                <X size={16} />
              </button>
            )}
          </form>

          <div className="flex w-full sm:w-auto gap-2">
            {/* Filter toggle (Mobile only / or Desktop) */}
            <button
              onClick={() => setFilterOpen(!filterOpen)}
              className={`h-12 px-5 rounded-xl border flex items-center gap-2 font-semibold text-sm transition-all flex-1 sm:flex-none justify-center ${filterOpen ? 'bg-primary text-primary-foreground border-primary' : 'bg-background hover:bg-muted/50 border-border'}`}
            >
              <SlidersHorizontal size={18} /> {t.products.filter} 
              {activeFilters.length > 0 && <span className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${filterOpen ? 'bg-white text-primary' : 'bg-primary text-white'}`}>{activeFilters.length}</span>}
            </button>

            {/* Sort */}
            <div className="relative flex-1 sm:flex-none">
              <select
                value={sort}
                onChange={(e) => setParam('sort', e.target.value)}
                className="w-full h-12 pl-4 pr-10 rounded-xl border border-border bg-background text-sm font-medium appearance-none focus:outline-none focus:ring-2 focus:ring-primary/20 cursor-pointer"
              >
                {SORT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" />
            </div>

            {/* View toggle */}
            <div className="hidden sm:flex bg-muted/50 p-1 rounded-xl shrink-0 h-12">
              <button onClick={() => setView('grid')} className={`h-full w-12 flex items-center justify-center rounded-lg transition-all ${view === 'grid' ? 'bg-background shadow-sm text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}>
                <Grid3X3 size={18} strokeWidth={2.5} />
              </button>
              <button onClick={() => setView('list')} className={`h-full w-12 flex items-center justify-center rounded-lg transition-all ${view === 'list' ? 'bg-background shadow-sm text-foreground font-medium' : 'text-muted-foreground hover:text-foreground'}`}>
                <LayoutList size={18} strokeWidth={2.5} />
              </button>
            </div>
          </div>
        </div>

        {/* Active Filters */}
        {activeFilters.length > 0 && (
          <div className="flex items-center gap-2 mb-4 flex-wrap bg-card p-2 rounded-xl border border-border/50 shadow-sm">
            <span className="text-xs font-semibold text-muted-foreground px-2 uppercase tracking-wider">Active:</span>
            {activeFilters.map(f => (
              <button key={f.key} onClick={() => setParam(f.key, '')} className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold hover:bg-primary hover:text-white transition-colors group">
                {f.label} <X size={12} className="group-hover:scale-110 transition-transform" />
              </button>
            ))}
            <button onClick={clearAll} className="text-xs font-bold text-muted-foreground hover:text-destructive transition-colors ml-2">Clear All</button>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-4">
          {/* Mobile Overlay */}
          {filterOpen && (
            <div 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] lg:hidden animate-in fade-in duration-300"
              onClick={() => setFilterOpen(false)}
            />
          )}

          {/* Sidebar Filters */}
          <aside className={`
            fixed inset-y-0 left-0 z-[70] w-[85vw] max-w-sm bg-card lg:bg-transparent border-r lg:border-none border-border overflow-y-auto lg:overflow-visible shadow-2xl lg:shadow-none transition-transform duration-300 ease-in-out
            lg:relative lg:w-[260px] lg:z-0 lg:transform-none lg:transition-none
            ${filterOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
          `}>
            <div className="bg-card lg:border border-border/50 lg:rounded-2xl p-5 sm:p-6 lg:p-4 shadow-sm min-h-full lg:min-h-0">
              
              {/* Mobile Header */}
              <div className="flex items-center justify-between mb-8 pb-4 border-b border-border/50 lg:hidden">
                <h2 className="font-extrabold text-xl flex items-center gap-2">
                  <SlidersHorizontal size={20} className="text-primary"/> {t.products.filter}
                </h2>
                <button onClick={() => setFilterOpen(false)} className="w-8 h-8 flex items-center justify-center bg-muted/50 hover:bg-muted rounded-full text-foreground transition-colors">
                  <X size={18} />
                </button>
              </div>

              {/* Categories Tree */}
              <div className="mb-8">
                <h3 className="font-bold text-base mb-4 flex items-center gap-2"><LayoutList size={18} className="text-primary"/> {t.nav.categories}</h3>
                <CategorySidebar categories={categories} currentCategory={category} setParam={setParam} />
              </div>

              <hr className="border-border/50 mb-8" />

              {/* Price Range */}
              <div className="mb-8">
                <h3 className="font-bold text-base mb-4 flex items-center gap-2"><SlidersHorizontal size={18} className="text-primary"/> Price Range</h3>
                <div className="flex gap-2 items-center mb-3">
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">৳</span>
                    <input type="number" placeholder="0" value={localMin} onChange={e => setLocalMin(e.target.value)} className="w-full h-11 pl-7 pr-3 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                  <span className="text-muted-foreground font-medium">-</span>
                  <div className="relative flex-1">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">৳</span>
                    <input type="number" placeholder="Max" value={localMax} onChange={e => setLocalMax(e.target.value)} className="w-full h-11 pl-7 pr-3 rounded-xl border border-border bg-muted/30 text-sm focus:outline-none focus:ring-2 focus:ring-primary/20" />
                  </div>
                </div>
                <button onClick={applyPrice} className="w-full h-10 rounded-xl bg-primary/10 text-primary font-bold text-sm hover:bg-primary hover:text-white transition-colors">Apply Price</button>
              </div>

              <hr className="border-border/50 mb-8" />

              {/* Size */}
              <div className="mb-8">
                <h3 className="font-bold text-base mb-4 flex items-center gap-2"><Shirt size={18} className="text-primary"/> Size</h3>
                <div className="flex flex-wrap gap-2">
                  {SIZES.map(s => (
                    <button key={s} onClick={() => setParam('size', size === s ? '' : s)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${size === s ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20' : 'bg-background border-border hover:border-primary/40 text-foreground'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <h3 className="font-bold text-base mb-4 flex items-center gap-2"><div className="w-4 h-4 rounded-full bg-gradient-to-br from-red-500 via-green-500 to-blue-500"/> Color</h3>
                <div className="flex flex-wrap gap-2">
                  {COLORS.map(c => (
                    <button key={c} onClick={() => setParam('color', color === c ? '' : c)} className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border-2 ${color === c ? 'bg-primary text-primary-foreground border-primary shadow-md shadow-primary/20' : 'bg-background border-border hover:border-primary/40 text-foreground'}`}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          </aside>

          {/* Product Grid */}
          <div className="flex-1 min-w-0">
            {isLoading || isFetching ? (
              <div className={`grid gap-5 sm:gap-6 ${view === 'grid' ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 lg:grid-cols-2'}`}>
                {Array.from({ length: 12 }).map((_, i) => (
                  <ProductCardSkeleton key={i} />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-24 bg-card rounded-3xl border border-border/50 shadow-sm">
                <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
                  <SearchX size={40} className="text-muted-foreground/50" />
                </div>
                <h3 className="text-2xl font-bold text-foreground mb-3">{t.products.noProducts}</h3>
                <p className="text-muted-foreground mb-8 max-w-sm mx-auto text-sm sm:text-base">We couldn't find any products matching your current filters. Try adjusting them.</p>
                <button onClick={clearAll} className="px-8 py-3.5 rounded-xl bg-primary text-primary-foreground text-sm font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 hover:-translate-y-0.5 transition-all">Clear All Filters</button>
              </div>
            ) : (
              <div className={`grid gap-4 sm:gap-6 ${view === 'grid' ? 'grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1 lg:grid-cols-2'}`}>
                {products.map(p => <ProductCard key={p._id} product={p} t={t} />)}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-16 pb-8">
                {page > 1 && (
                  <button onClick={() => setParam('page', String(page - 1))} className="h-11 px-5 rounded-xl bg-card border border-border shadow-sm text-sm font-bold hover:bg-muted transition-colors flex items-center gap-2"><ChevronLeft size={16}/> Prev</button>
                )}
                {Array.from({ length: Math.min(pagination.pages, 5) }).map((_, i) => {
                  let p = i + 1;
                  // Basic logic to center the current page if pages > 5
                  if (pagination.pages > 5 && page > 3) {
                    p = page - 2 + i;
                  }
                  if (p > pagination.pages) return null;

                  return (
                    <button key={p} onClick={() => setParam('page', String(p))} className={`h-11 w-11 rounded-xl text-sm font-bold transition-all shadow-sm ${p === page ? 'bg-primary text-primary-foreground border-primary scale-110' : 'bg-card border border-border hover:bg-muted text-foreground'}`}>
                      {p}
                    </button>
                  )
                })}
                {page < pagination.pages && (
                  <button onClick={() => setParam('page', String(page + 1))} className="h-11 px-5 rounded-xl bg-card border border-border shadow-sm text-sm font-bold hover:bg-muted transition-colors flex items-center gap-2">Next <ChevronRight size={16}/></button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
