import { Link } from 'react-router-dom'
import { Heart, ShoppingCart, Trash2, ExternalLink, Shirt } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import { selectWishlistIds, toggleWishlistItem } from '@/features/wishlist/wishlistSlice'
import { useGetProductsQuery } from '@/features/products/productsApi'
import { addItem } from '@/features/cart/cartSlice'
import { getImageUrl } from '@/utils/getImageUrl'
import toast from 'react-hot-toast'
import { ProductCardSkeleton } from '@/components/shared/Skeletons'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

export default function WishlistPage() {
  const dispatch = useDispatch()
  const wishlistIds = useSelector(selectWishlistIds)

  // Fetch products that match wishlist IDs (by passing IDs as filter)
  // Since productsApi doesn't have getByIds, we use getProducts — it loads all and we filter client-side
  const { data, isLoading } = useGetProductsQuery({ limit: 100 }, { skip: wishlistIds.length === 0 })
  const allProducts = data?.data?.products || []
  const wishlistProducts = allProducts.filter(p => wishlistIds.includes(p._id))

  const handleAddToCart = (product) => {
    const firstVariant = product.variants?.[0]
    if (!firstVariant) return toast.error('No variant available')
    dispatch(addItem({
      productId: product._id,
      variantId: firstVariant._id,
      name: product.name,
      image: product.images?.[0]?.url || product.images?.[0] || '',
      size: firstVariant.size || '',
      color: firstVariant.color || '',
      unitPrice: firstVariant.price || product.basePrice || 0,
      quantity: 1,
      slug: product.slug,
    }))
    toast.success('Added to cart!')
  }

  if (wishlistIds.length === 0) {
    return (
      <div className="text-center py-16">
        <Heart size={64} className="mx-auto text-muted-foreground/20 mb-5" strokeWidth={1} />
        <h2 className="text-xl font-bold text-foreground mb-2">Your Wishlist is Empty</h2>
        <p className="text-muted-foreground mb-6">Save products you love and come back to them later</p>
        <Link to="/products" className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors inline-flex items-center gap-2">
          <ExternalLink size={16} /> Browse Products
        </Link>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <Heart size={20} className="text-rose-500 fill-rose-500" /> My Wishlist
        </h1>
        <span className="text-sm text-muted-foreground">{wishlistIds.length} {wishlistIds.length === 1 ? 'item' : 'items'}</span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: wishlistIds.length || 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : wishlistProducts.length === 0 ? (
        <div className="text-center py-10 text-muted-foreground text-sm">
          <p>Wishlist products are loading or may be unavailable.</p>
          <Link to="/products" className="text-primary hover:underline mt-2 inline-block">Browse Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {wishlistProducts.map(product => {
            const img = product.images?.[0]?.url || product.images?.[0] || ''
            const price = product.variants?.[0]?.price || product.basePrice || 0
            const comparePrice = product.variants?.[0]?.compareAtPrice
            const discount = comparePrice && comparePrice > price ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0

            return (
              <div key={product._id} className="group relative bg-card rounded-2xl md:rounded-3xl border border-border/40 overflow-hidden shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">
                
                {/* Image Section */}
                <Link to={`/product/${product.slug}`} className="block relative aspect-[4/5] overflow-hidden bg-muted/20">
                  {img ? (
                    <img src={getImageUrl(img)} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                      <Shirt size={40} strokeWidth={1} />
                    </div>
                  )}
                  {/* Badges & Actions Overlay */}
                  <div className="absolute top-3 left-3 right-3 flex justify-between items-start z-10">
                    {discount > 0 ? (
                      <span className="bg-rose-500/90 backdrop-blur-sm text-white text-[10px] sm:text-xs font-bold px-2.5 py-1 rounded-full shadow-sm">
                        -{discount}%
                      </span>
                    ) : <div />}
                    <button
                      onClick={(e) => { e.preventDefault(); dispatch(toggleWishlistItem(product._id)); toast.success('Removed from wishlist') }}
                      className="h-8 w-8 rounded-full bg-white/80 dark:bg-black/50 backdrop-blur-md text-rose-500 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm"
                      title="Remove"
                    >
                      <Trash2 size={14} className="fill-rose-500/20" />
                    </button>
                  </div>
                </Link>

                {/* Content Section */}
                <div className="p-4 sm:p-5 flex flex-col flex-1">
                  <Link to={`/product/${product.slug}`} className="text-sm font-semibold text-foreground line-clamp-2 hover:text-primary transition-colors leading-snug mb-2">
                    {product.name}
                  </Link>
                  
                  <div className="flex items-center gap-2 mb-4 mt-auto">
                    <span className="text-base font-bold text-primary">৳{fmt(price)}</span>
                    {comparePrice && comparePrice > price && (
                      <span className="text-xs font-medium text-muted-foreground line-through decoration-rose-500/50">
                        ৳{fmt(comparePrice)}
                      </span>
                    )}
                  </div>
                  
                  <button
                    onClick={() => handleAddToCart(product)}
                    className="w-full h-10 rounded-xl bg-primary/10 text-primary text-sm font-semibold flex items-center justify-center gap-2 hover:bg-primary hover:text-primary-foreground hover:shadow-md transition-all active:scale-95"
                  >
                    <ShoppingCart size={16} /> Add to Cart
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
