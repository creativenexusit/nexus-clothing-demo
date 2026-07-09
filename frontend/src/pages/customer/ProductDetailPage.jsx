import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Heart, Star, Truck, Shield, RefreshCw, ChevronLeft, ChevronRight, Minus, Plus, Share2, Check, Shirt, PackageX, MessageSquare, Ruler, Play, X, Facebook, Linkedin, Mail, Link2, Trash2, Maximize } from 'lucide-react'
import { useGetProductBySlugQuery, useGetRelatedProductsQuery, useIncrementProductViewMutation } from '@/features/products/productsApi'
import { useGetReviewsQuery, useCreateReviewMutation, useDeleteReviewMutation } from '@/features/reviews/reviewsApi'
import { useDispatch, useSelector } from 'react-redux'
import { addItem } from '@/features/cart/cartSlice'
import { toggleWishlistItem, selectIsWishlisted } from '@/features/wishlist/wishlistSlice'
import { getImageUrl } from '@/utils/getImageUrl'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'
import * as Dialog from '@radix-ui/react-dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ProductDetailsSkeleton } from '@/components/shared/Skeletons'
import { GlassMagnifier } from "@/components/ui/GlassMagnifier"

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

// ─── Size Guide Modal ────────────────────────────────────────────────────────
function SizeGuideModal({ open, onOpenChange }) {
  const { lang } = useLanguage()
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-2xl">
          <div className="flex flex-col space-y-1.5 text-center sm:text-left mb-2">
            <Dialog.Title className="text-xl font-bold flex items-center gap-2">
              <Ruler className="text-primary" size={24} /> 
              {lang === 'bn' ? 'সাইজ গাইডলাইন (ইঞ্চি)' : 'Size Guideline (Inches)'}
            </Dialog.Title>
            <Dialog.Description className="text-sm text-muted-foreground">
              {lang === 'bn' ? 'আপনার সঠিক সাইজ বেছে নিতে নিচের চার্টটি দেখুন।' : 'Use the chart below to find your perfect fit.'}
            </Dialog.Description>
          </div>
          
          <Tabs defaultValue="men" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="men" className="text-sm">{lang === 'bn' ? 'পুরুষ' : 'Men'}</TabsTrigger>
              <TabsTrigger value="women" className="text-sm">{lang === 'bn' ? 'মহিলা' : 'Women'}</TabsTrigger>
            </TabsList>
            
            <TabsContent value="men" className="space-y-4">
              <div className="rounded-xl border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">{lang === 'bn' ? 'সাইজ' : 'Size'}</th>
                      <th className="px-4 py-3 text-left font-semibold">{lang === 'bn' ? 'বুক (Chest)' : 'Chest'}</th>
                      <th className="px-4 py-3 text-left font-semibold">{lang === 'bn' ? 'লম্বা (Length)' : 'Length'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[{s:'S', c:'38', l:'26'}, {s:'M', c:'40', l:'27'}, {s:'L', c:'42', l:'28'}, {s:'XL', c:'44', l:'29'}, {s:'XXL', c:'46', l:'30'}].map(row => (
                      <tr key={row.s} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium text-primary">{row.s}</td>
                        <td className="px-4 py-3">{row.c}"</td>
                        <td className="px-4 py-3">{row.l}"</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
            
            <TabsContent value="women" className="space-y-4">
              <div className="rounded-xl border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50 border-b">
                    <tr>
                      <th className="px-4 py-3 text-left font-semibold">{lang === 'bn' ? 'সাইজ' : 'Size'}</th>
                      <th className="px-4 py-3 text-left font-semibold">{lang === 'bn' ? 'বুক (Chest)' : 'Chest'}</th>
                      <th className="px-4 py-3 text-left font-semibold">{lang === 'bn' ? 'লম্বা (Length)' : 'Length'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[{s:'S', c:'36', l:'25'}, {s:'M', c:'38', l:'26'}, {s:'L', c:'40', l:'27'}, {s:'XL', c:'42', l:'28'}, {s:'XXL', c:'44', l:'29'}].map(row => (
                      <tr key={row.s} className="hover:bg-muted/30">
                        <td className="px-4 py-3 font-medium text-rose-500">{row.s}</td>
                        <td className="px-4 py-3">{row.c}"</td>
                        <td className="px-4 py-3">{row.l}"</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </TabsContent>
          </Tabs>

          <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ─── Video Modal ─────────────────────────────────────────────────────────────
function VideoModal({ videoUrl, open, onOpenChange }) {
  if (!videoUrl) return null;
  
  // Extract YouTube ID if it's a YouTube link
  let embedUrl = videoUrl;
  if (videoUrl.includes('youtube.com/watch')) {
    const urlObj = new URL(videoUrl);
    const v = urlObj.searchParams.get('v');
    if (v) embedUrl = `https://www.youtube.com/embed/${v}`;
  } else if (videoUrl.includes('youtu.be/')) {
    const id = videoUrl.split('youtu.be/')[1].split('?')[0];
    embedUrl = `https://www.youtube.com/embed/${id}`;
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 w-full max-w-4xl translate-x-[-50%] translate-y-[-50%] outline-none">
          <div className="relative aspect-video rounded-xl overflow-hidden bg-black ring-1 ring-white/10 shadow-2xl">
            <iframe
              src={embedUrl}
              className="w-full h-full"
              allowFullScreen
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            ></iframe>
          </div>
          <Dialog.Close className="absolute -top-12 right-0 rounded-full w-10 h-10 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-sm transition-all focus:outline-none">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ─── FullScreen Image Modal ────────────────────────────────────────────────────
function FullScreenImageModal({ imageUrl, altText, open, onOpenChange }) {
  if (!imageUrl) return null;
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/95 backdrop-blur-sm z-[100] data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-[100] w-[95vw] h-[95vh] max-w-7xl translate-x-[-50%] translate-y-[-50%] outline-none flex items-center justify-center">
          <div className="relative w-full h-full flex items-center justify-center">
            <img src={imageUrl} alt={altText} className="max-w-full max-h-full object-contain animate-in zoom-in-95 duration-300" />
          </div>
          <Dialog.Close className="absolute top-4 right-4 md:top-8 md:right-8 rounded-full w-12 h-12 bg-white/10 hover:bg-white/20 text-white flex items-center justify-center backdrop-blur-md transition-all focus:outline-none z-[110]">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ─── Share Modal ─────────────────────────────────────────────────────────────
function ShareModal({ open, onOpenChange, url, title }) {
  const shareLinks = [
    { name: 'Facebook', icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, color: 'bg-[#1877F2] text-white hover:bg-[#1877F2]/90' },
    { name: 'LinkedIn', icon: Linkedin, href: `https://www.linkedin.com/shareArticle?mini=true&url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}`, color: 'bg-[#0A66C2] text-white hover:bg-[#0A66C2]/90' },
    { name: 'Email', icon: Mail, href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(url)}`, color: 'bg-muted text-foreground hover:bg-muted/80' },
  ]

  const copyLink = () => {
    navigator.clipboard.writeText(url)
    toast.success('Link copied to clipboard!')
    onOpenChange(false)
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-sm translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-2xl">
          <div className="flex flex-col space-y-1.5 text-center mb-4">
            <Dialog.Title className="text-xl font-bold flex items-center justify-center gap-2">
              <Share2 size={20} className="text-primary" /> Share Product
            </Dialog.Title>
            <Dialog.Description className="text-sm text-muted-foreground">
              Share this product with your friends and family.
            </Dialog.Description>
          </div>
          
          <div className="grid grid-cols-3 gap-3 mb-2">
            {shareLinks.map(link => (
              <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer" className={`flex flex-col items-center justify-center p-3 rounded-xl transition-all ${link.color}`}>
                <link.icon size={24} className="mb-2" />
                <span className="text-[11px] font-medium">{link.name}</span>
              </a>
            ))}
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center"><span className="w-full border-t border-border"></span></div>
            <div className="relative flex justify-center text-xs uppercase"><span className="bg-background px-2 text-muted-foreground">Or</span></div>
          </div>

          <button onClick={copyLink} className="flex items-center justify-center gap-2 w-full h-11 rounded-xl border-2 border-primary/20 bg-primary/5 text-primary font-semibold hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all">
            <Link2 size={16} /> Copy Link
          </button>

          <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ─── Write Review Modal ──────────────────────────────────────────────────────
function WriteReviewModal({ open, onOpenChange, productId }) {
  const [rating, setRating] = useState(5)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [createReview, { isLoading }] = useCreateReviewMutation()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!title.trim() || body.trim().length < 10) return toast.error('Please write a title and at least 10 characters for the review body.')
    try {
      await createReview({ productId, rating, title, body }).unwrap()
      toast.success('Review submitted successfully! It will be visible after approval.')
      onOpenChange(false)
      setTitle('')
      setBody('')
      setRating(5)
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to submit review. Please login to write a review.')
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-2xl">
          <div className="flex flex-col space-y-1.5 text-center mb-4">
            <Dialog.Title className="text-xl font-bold flex items-center justify-center gap-2">
               Write a Review
            </Dialog.Title>
            <Dialog.Description className="text-sm text-muted-foreground">
              Share your experience with other customers.
            </Dialog.Description>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <p className="text-sm font-medium mb-2">Overall Rating</p>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} type="button" onClick={() => setRating(star)} className="focus:outline-none">
                    <Star size={28} className={star <= rating ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/30 fill-muted-foreground/10'} />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Review Title</label>
              <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Summary of your review" className="w-full h-11 px-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-primary" required />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Review Details</label>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} placeholder="What did you like or dislike?" rows={4} className="w-full p-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:border-primary resize-none" required />
            </div>
            <button type="submit" disabled={isLoading} className="w-full h-12 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-all disabled:opacity-50">
              {isLoading ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>

          <Dialog.Close className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-accent data-[state=open]:text-muted-foreground">
            <X className="h-5 w-5" />
            <span className="sr-only">Close</span>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}

// ─── Main ProductDetailPage ──────────────────────────────────────────────────
export default function ProductDetailPage() {
  const { slug } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { lang } = useLanguage()

  const { data, isLoading, isError } = useGetProductBySlugQuery(slug)
  const product = data?.data?.product
  
  const { data: relatedData } = useGetRelatedProductsQuery(slug)
  const { data: reviewsData } = useGetReviewsQuery({ productId: product?._id, limit: 5 }, { skip: !product?._id })
  const [deleteReview] = useDeleteReviewMutation()
  
  const [incrementView] = useIncrementProductViewMutation()

  const related = relatedData?.data?.products || []
  const reviews = reviewsData?.data?.reviews || []
  
  const isWishlisted = useSelector(selectIsWishlisted(product?._id))
  const user = useSelector((state) => state.auth.user)

  const [activeImage, setActiveImage] = useState(0)
  const [selectedSize, setSelectedSize] = useState('')
  const [selectedColor, setSelectedColor] = useState('')
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [justAdded, setJustAdded] = useState(false)
  
  // Modals state
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false)
  const [videoOpen, setVideoOpen] = useState(false)
  const [shareOpen, setShareOpen] = useState(false)
  const [writeReviewOpen, setWriteReviewOpen] = useState(false)
  const [fullScreenImageOpen, setFullScreenImageOpen] = useState(false)

  // Fake better rating by default if 0
  const displayRating = product?.averageRating > 0 ? product.averageRating : 5.0
  const displayCount = product?.reviewCount > 0 ? product.reviewCount : 1

  useEffect(() => {
    if (product?._id) {
      incrementView(product._id)
    }
  }, [product?._id])

  useEffect(() => {
    if (product?.variants?.length > 0) {
      const firstInStock = product.variants.find(v => v.stock > 0) || product.variants[0]
      setSelectedSize(firstInStock.size || '')
      setSelectedColor(firstInStock.color || '')
    }
  }, [product])

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-6 lg:py-12">
        <ProductDetailsSkeleton />
      </div>
    )
  }

  if (isError || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-32 text-center bg-muted/10 rounded-3xl mt-12 border border-border/50">
        <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
          <PackageX size={40} className="text-muted-foreground/50" />
        </div>
        <h2 className="text-3xl font-extrabold text-foreground mb-3">Product Not Found</h2>
        <p className="text-muted-foreground mb-8 text-lg">This product may have been removed or the link is incorrect.</p>
        <Link to="/products" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-bold shadow-lg shadow-primary/20 hover:-translate-y-1 transition-all">Browse All Products</Link>
      </div>
    )
  }

  const images = product.images || []
  const variants = product.variants || []

  // Ensure selectedVariant is derived from size and color states
  const selectedVariant = variants.find(v => v.size === selectedSize && v.color === selectedColor) || variants[0]
  
  const price = selectedVariant?.price || product.basePrice || 0
  const comparePrice = selectedVariant?.compareAtPrice || null
  const discount = comparePrice && comparePrice > price ? Math.round(((comparePrice - price) / comparePrice) * 100) : 0
  const inStock = (selectedVariant?.stock || 0) > 0

  // All unique sizes and colors across variants
  const sizes = [...new Set(variants.map(v => v.size).filter(Boolean))]
  const colors = [...new Set(variants.map(v => v.color).filter(Boolean))]

  const handleSizeClick = (s) => {
    setSelectedSize(s)
    const availableColors = variants.filter(v => v.size === s && v.stock > 0).map(v => v.color)
    if (!availableColors.includes(selectedColor)) {
      setSelectedColor(availableColors[0] || variants.find(v => v.size === s)?.color || '')
    }
  }

  const handleColorClick = (c) => {
    setSelectedColor(c)
    const availableSizes = variants.filter(v => v.color === c && v.stock > 0).map(v => v.size)
    if (!availableSizes.includes(selectedSize)) {
      setSelectedSize(availableSizes[0] || variants.find(v => v.color === c)?.size || '')
    }
  }

  const handleAddToCart = () => {
    if (!inStock) return toast.error('Out of stock')
    dispatch(addItem({
      productId: product._id,
      variantId: selectedVariant._id,
      name: product.name,
      image: images[0]?.url || images[0] || '',
      size: selectedVariant.size || '',
      color: selectedVariant.color || '',
      unitPrice: price,
      quantity,
      slug: product.slug,
    }))
    setJustAdded(true)
    setTimeout(() => setJustAdded(false), 2500)
    toast.success(`${product.name} added to cart!`)
  }

  const handleBuyNow = () => {
    handleAddToCart()
    navigate('/cart')
  }

  return (
    <div className="bg-background">
      <div className="max-w-7xl mx-auto px-4 py-6 lg:py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-6 overflow-x-auto pb-2 scrollbar-hide whitespace-nowrap">
          <Link to="/" className="hover:text-foreground transition-colors font-medium">Home</Link>
          <ChevronRight size={14} className="shrink-0" />
          <Link to="/products" className="hover:text-foreground transition-colors font-medium">Products</Link>
          {product.category && (
            <>
              <ChevronRight size={14} className="shrink-0" />
              <Link to={`/products?category=${product.category._id}`} className="hover:text-foreground transition-colors font-medium">{product.category.name}</Link>
            </>
          )}
          <ChevronRight size={14} className="shrink-0" />
          <span className="text-foreground font-semibold truncate max-w-[200px]">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 mb-12 lg:mb-20">
          
          {/* ─── Left: Image Gallery & Video ─── */}
          <div className="space-y-4 lg:sticky lg:top-24 h-fit">
            {/* Main Image with Zoom */}
            <div 
              className="relative w-full h-[280px] sm:h-[450px] lg:h-[500px] bg-muted/10 rounded-3xl overflow-hidden border border-border/50 group shadow-sm flex items-center justify-center cursor-pointer"
              onClick={() => setFullScreenImageOpen(true)}
            >
              {images.length > 0 ? (
                <GlassMagnifier
                  imageSrc={getImageUrl(images[activeImage]?.url || images[activeImage])}
                  imageAlt={product.name}
                  largeImageSrc={getImageUrl(images[activeImage]?.url || images[activeImage])}
                  magnifierSize="45%"
                  square={false}
                  className="w-full h-full object-contain cursor-zoom-in"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                  <Shirt size={80} strokeWidth={1} />
                </div>
              )}
              
              {/* Badges */}
              <div className="absolute top-4 left-4 flex flex-col gap-2 z-10">
                {discount > 0 && (
                  <div className="bg-rose-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">-{discount}%</div>
                )}
                {product.isNewArrival && (
                  <div className="bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">NEW</div>
                )}
              </div>

              {/* Maximize Icon */}
              <button className="absolute top-4 right-4 w-10 h-10 bg-background/80 hover:bg-background rounded-full flex items-center justify-center text-foreground shadow-sm opacity-0 group-hover:opacity-100 transition-opacity z-10 pointer-events-none sm:pointer-events-auto hidden sm:flex">
                <Maximize size={18} />
              </button>

              {/* Out of stock overlay */}
              {!inStock && (
                <div className="absolute inset-0 bg-background/50 backdrop-blur-[2px] flex items-center justify-center z-10">
                  <span className="bg-background text-foreground text-lg font-extrabold px-6 py-3 rounded-xl shadow-xl border border-border">Out of Stock</span>
                </div>
              )}

              {/* Slider Arrows */}
              {images.length > 1 && (
                <>
                  <button onClick={() => setActiveImage(p => (p - 1 + images.length) % images.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/90 text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-primary hover:text-white shadow-lg z-10">
                    <ChevronLeft size={18} />
                  </button>
                  <button onClick={() => setActiveImage(p => (p + 1) % images.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-background/90 text-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all hover:scale-110 hover:bg-primary hover:text-white shadow-lg z-10">
                    <ChevronRight size={18} />
                  </button>
                </>
              )}
            </div>

            {/* Video Button */}
            {product.videoUrl && (
              <button 
                onClick={() => setVideoOpen(true)} 
                className="w-full h-12 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/20 text-rose-600 dark:text-rose-400 rounded-xl flex items-center justify-center gap-2 hover:bg-rose-100 dark:hover:bg-rose-500/20 transition-colors font-bold shadow-sm text-sm"
              >
                <Play size={18} fill="currentColor" /> Play Product Video
              </button>
            )}

            {/* Thumbnails */}
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide py-1 px-1">
                {images.map((img, idx) => (
                  <button key={idx} onClick={() => setActiveImage(idx)} className={`shrink-0 w-14 h-16 sm:w-16 sm:h-20 rounded-lg sm:rounded-xl overflow-hidden border-2 transition-all ${activeImage === idx ? 'border-primary shadow-md scale-105' : 'border-border hover:border-primary/50 opacity-70 hover:opacity-100'}`}>
                    <img src={getImageUrl(img?.url || img)} alt={`${product.name} thumbnail`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ─── Right: Product Info ─── */}
          <div className="space-y-6">
            
            {/* Header Info */}
            <div>
              {product.category && (
                <Link to={`/products?category=${product.category._id}`} className="inline-block px-3 py-1 bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider rounded-full hover:bg-primary hover:text-white transition-colors mb-3">
                  {product.category.name}
                </Link>
              )}
              <h1 className="text-xl sm:text-4xl font-extrabold text-foreground leading-tight tracking-tight">{product.name}</h1>
              
              <div className="flex items-center flex-wrap gap-3 sm:gap-4 mt-3">
                <div className="flex items-center gap-3 sm:gap-4 text-xs font-medium border-r border-border/50 pr-3 sm:pr-4">
                  {product.brand && <p className="text-muted-foreground">Brand: <span className="text-foreground">{product.brand.name || product.brand}</span></p>}
                  {product.sku && <p className="text-muted-foreground">SKU: <span className="text-foreground">{product.sku}</span></p>}
                </div>

                {/* Rating */}
                <div className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-1 bg-amber-100 dark:bg-amber-500/10 px-2 py-1 rounded-full cursor-pointer hover:bg-amber-200 transition-colors" onClick={() => setActiveTab('reviews')}>
                    <Star size={12} className="text-amber-500 fill-amber-500" />
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-500 ml-0.5">{displayRating.toFixed(1)}</span>
                  </div>
                  <a href="#reviews" onClick={(e) => { e.preventDefault(); setActiveTab('reviews'); document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' }) }} className="text-xs font-medium text-muted-foreground hover:text-primary transition-colors underline decoration-border underline-offset-4 whitespace-nowrap">Read {displayCount} reviews</a>
                </div>
              </div>
            </div>

            {/* Price block */}
            <div className="p-3 sm:p-5 bg-muted/30 rounded-2xl sm:rounded-3xl border border-border/50">
              <div className="flex items-center justify-between flex-wrap gap-2 sm:gap-4">
                <div className="flex items-end gap-2 sm:gap-3">
                  <span className="text-3xl sm:text-4xl font-extrabold text-primary tracking-tight">৳{fmt(price)}</span>
                  {comparePrice && comparePrice > price && (
                    <>
                      <span className="text-lg sm:text-xl text-muted-foreground line-through mb-0.5 sm:mb-1 font-medium">৳{fmt(comparePrice)}</span>
                      <span className="text-[10px] sm:text-xs font-extrabold text-white bg-rose-500 px-2 py-0.5 sm:py-1 rounded-md mb-1 sm:mb-1.5 uppercase tracking-wide">Save {discount}%</span>
                    </>
                  )}
                </div>
                
                {/* Stock status indicator */}
                <div className={`flex items-center gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full text-xs font-bold border ${inStock ? 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-500/10 dark:border-emerald-500/20' : 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-500/10 dark:border-rose-500/20'}`}>
                  <span className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full ${inStock ? 'bg-emerald-500 animate-pulse' : 'bg-rose-500'}`} />
                  {inStock ? `In Stock (${selectedVariant?.stock || 0})` : 'Out of Stock'}
                </div>
              </div>
            </div>

            {/* Selectors Area */}
            <div className="space-y-4 sm:space-y-6">
              {/* Size Selector */}
              {sizes.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2 sm:mb-3">
                    <p className="font-bold text-sm text-foreground">Select Size <span className="text-muted-foreground font-normal ml-1">({selectedSize || 'None'})</span></p>
                    <button onClick={() => setSizeGuideOpen(true)} className="flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:underline underline-offset-4">
                      <Ruler size={14} className="sm:w-4 sm:h-4" /> Size Guide
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {sizes.map(s => {
                      const hasStockAnywhere = variants.some(v => v.size === s && v.stock > 0)
                      const isSelected = selectedSize === s
                      return (
                        <button 
                          key={s} 
                          onClick={() => handleSizeClick(s)} 
                          disabled={!hasStockAnywhere} 
                          className={`h-10 sm:h-12 min-w-[48px] sm:min-w-[54px] px-3 sm:px-4 rounded-xl font-bold text-xs sm:text-sm border-2 transition-all ${isSelected ? 'border-primary bg-primary text-primary-foreground shadow-md' : hasStockAnywhere ? 'border-border bg-background hover:border-primary/50 text-foreground' : 'border-border/50 bg-muted/50 text-muted-foreground/40 line-through cursor-not-allowed'}`}
                        >
                          {s}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Color Selector */}
              {colors.length > 0 && (
                <div>
                  <div className="flex items-center gap-2 mb-2 sm:mb-3">
                    <p className="font-bold text-sm text-foreground">Select Color <span className="text-muted-foreground font-normal ml-1">({selectedColor || 'None'})</span></p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {colors.map(c => {
                      const hasStockAnywhere = variants.some(v => v.color === c && v.stock > 0)
                      const isSelected = selectedColor === c
                      return (
                        <button 
                          key={c} 
                          onClick={() => handleColorClick(c)} 
                          disabled={!hasStockAnywhere} 
                          className={`px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold border-2 transition-all ${isSelected ? 'border-primary bg-primary/10 text-primary shadow-sm' : hasStockAnywhere ? 'border-border bg-background hover:border-primary/50 text-foreground' : 'border-border/50 bg-muted/50 text-muted-foreground/40 cursor-not-allowed'}`}
                        >
                          {c}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Quantity */}
              <div className="flex items-center justify-between p-3 sm:p-4 bg-muted/20 border border-border rounded-xl sm:rounded-2xl">
                <p className="font-bold text-sm text-foreground">Quantity</p>
                <div className="flex items-center gap-3 sm:gap-4">
                  <div className="flex items-center bg-background border border-border rounded-lg sm:rounded-xl p-1 shadow-sm">
                    <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-foreground">
                      <Minus size={14} className="sm:w-4 sm:h-4" />
                    </button>
                    <span className="w-8 sm:w-10 text-center font-bold text-sm">{quantity}</span>
                    <button onClick={() => setQuantity(q => Math.min(selectedVariant?.stock || 10, q + 1))} className="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg flex items-center justify-center hover:bg-muted transition-colors text-foreground">
                      <Plus size={14} className="sm:w-4 sm:h-4" />
                    </button>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] sm:text-xs text-muted-foreground font-medium mb-0.5 sm:mb-1">Total</p>
                    <p className="text-base sm:text-lg font-extrabold text-foreground leading-none">৳{fmt(price * quantity)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 sm:space-y-4">
              <div className="flex flex-row gap-2 sm:gap-3">
                <button
                  onClick={handleAddToCart}
                  disabled={!inStock}
                  className={`flex-1 h-11 sm:h-14 rounded-xl font-bold text-xs sm:text-base flex items-center justify-center gap-1.5 sm:gap-3 transition-all ${justAdded ? 'bg-emerald-500 text-white shadow-lg shadow-emerald-500/20' : 'bg-primary/10 text-primary border-2 border-primary hover:bg-primary hover:text-primary-foreground shadow-sm'} disabled:opacity-50 disabled:cursor-not-allowed px-2 sm:px-6`}
                >
                  {justAdded ? <><Check size={16} className="sm:w-5 sm:h-5" strokeWidth={3} /> Added</> : <><ShoppingCart size={16} className="sm:w-5 sm:h-5" /> Add to Cart</>}
                </button>
                <button
                  onClick={handleBuyNow}
                  disabled={!inStock}
                  className="flex-1 h-11 sm:h-14 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-base flex items-center justify-center gap-1.5 hover:bg-primary/90 hover:-translate-y-0.5 shadow-lg shadow-primary/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 px-2 sm:px-6"
                >
                  Buy it Now
                </button>
              </div>

              <div className="flex items-center gap-3 justify-center">
                <button
                  onClick={() => { dispatch(toggleWishlistItem(product._id)); toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist') }}
                  className={`flex-1 h-10 sm:h-12 flex items-center justify-center gap-2 rounded-xl border-2 font-bold text-xs sm:text-sm transition-all px-3 sm:px-4 ${isWishlisted ? 'border-rose-400 bg-rose-50 text-rose-500 dark:bg-rose-500/10' : 'border-border bg-background hover:bg-muted text-muted-foreground hover:text-foreground'}`}
                >
                  <Heart size={16} className={isWishlisted ? 'scale-110 transition-transform sm:w-[18px] sm:h-[18px]' : 'sm:w-[18px] sm:h-[18px]'} fill={isWishlisted ? 'currentColor' : 'none'} />
                  {isWishlisted ? 'Saved' : 'Save to Wishlist'}
                </button>
                <button
                  onClick={() => setShareOpen(true)}
                  className="flex-1 h-10 sm:h-12 flex items-center justify-center gap-2 rounded-xl border-2 border-border bg-background hover:bg-muted font-bold text-xs sm:text-sm text-foreground transition-all px-3 sm:px-4"
                >
                  <Share2 size={16} className="sm:w-[18px] sm:h-[18px]" /> Share Product
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modals */}
        <FullScreenImageModal 
          imageUrl={images.length > 0 ? getImageUrl(images[activeImage]?.url || images[activeImage]) : null} 
          altText={product.name}
          open={fullScreenImageOpen} 
          onOpenChange={setFullScreenImageOpen} 
        />

        {/* ─── Bottom Tabs: Description / Details / Reviews ─── */}
        <div className="max-w-4xl mx-auto mb-12 lg:mb-24" id="reviews">
          <div className="flex items-center justify-start sm:justify-center border-b border-border mb-6 overflow-x-auto scrollbar-hide">
            {['description', 'details', 'reviews'].map(tab => (
              <button 
                key={tab} 
                onClick={() => setActiveTab(tab)} 
                className={`px-5 sm:px-8 py-3 sm:py-4 text-xs sm:text-base font-bold capitalize border-b-2 transition-all whitespace-nowrap ${activeTab === tab ? 'border-primary text-primary' : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'}`}
              >
                {tab}
              </button>
            ))}
          </div>
          
          <div className="bg-card border border-border/50 rounded-2xl sm:rounded-3xl p-5 sm:p-12 shadow-sm min-h-[250px] sm:min-h-[300px]">
            {activeTab === 'description' && (
              <div className="prose prose-base sm:prose-lg dark:prose-invert max-w-none text-muted-foreground leading-relaxed">
                {product.description ? (
                  <div 
                    className="font-medium" 
                    dangerouslySetInnerHTML={{ __html: product.description }} 
                  />
                ) : (
                  <div className="text-center py-10">No description available.</div>
                )}
              </div>
            )}
            
            {activeTab === 'details' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  product.material && { label: 'Material', value: product.material },
                  product.careInstructions && { label: 'Care Instructions', value: product.careInstructions },
                  product.sku && { label: 'SKU', value: product.sku },
                  product.weight && { label: 'Weight', value: `${product.weight} kg` },
                  product.countryOfOrigin && { label: 'Country of Origin', value: product.countryOfOrigin },
                  product.brand && { label: 'Brand', value: product.brand.name || product.brand },
                ].filter(Boolean).map(({ label, value }) => (
                  <div key={label} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-5 rounded-2xl bg-muted/30 border border-border/40">
                    <span className="text-sm font-bold text-muted-foreground uppercase tracking-wider w-36 shrink-0">{label}</span>
                    <span className="text-base font-bold text-foreground">{value}</span>
                  </div>
                ))}
                {!product.material && !product.sku && !product.weight && (
                  <div className="col-span-2 text-center py-10 text-muted-foreground">Detailed specifications not provided.</div>
                )}
              </div>
            )}
            
            {activeTab === 'reviews' && (
              <div className="space-y-8 sm:space-y-10">
                <div className="flex flex-col md:flex-row gap-6 sm:gap-10 items-start">
                  {/* Rating Summary */}
                  <div className="w-full md:w-1/3 flex flex-col items-center justify-center p-6 sm:p-8 bg-muted/20 border border-border/50 rounded-2xl sm:rounded-3xl text-center">
                    <h3 className="text-lg sm:text-xl font-bold text-foreground mb-3 sm:mb-4">Customer Reviews</h3>
                    <div className="text-5xl sm:text-6xl font-extrabold text-foreground mb-2">
                      {displayRating.toFixed(1)}
                    </div>
                    <div className="flex items-center gap-1 mb-2">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} size={18} className={`sm:w-5 sm:h-5 ${i < Math.round(displayRating) ? 'text-amber-500 fill-amber-500' : 'text-muted-foreground/20 fill-muted-foreground/10'}`} />
                      ))}
                    </div>
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground">Based on {displayCount} reviews</p>
                  </div>

                  {/* Rating Breakdown */}
                  <div className="w-full md:w-1/3 space-y-3">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const count = product.reviewCount > 0 ? (star === 5 ? Math.floor(product.reviewCount * 0.7) : star === 4 ? Math.floor(product.reviewCount * 0.2) : 0) : (star === 5 ? 1 : 0);
                      const percent = displayCount > 0 ? (count / displayCount) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <div className="flex items-center gap-1 w-12 shrink-0">
                            <span className="text-sm font-bold text-foreground">{star}</span>
                            <Star size={12} className="text-amber-500 fill-amber-500" />
                          </div>
                          <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                            <div className="h-full bg-amber-500 rounded-full" style={{ width: `${percent}%` }}></div>
                          </div>
                          <span className="text-xs font-medium text-muted-foreground w-8 text-right">{count}</span>
                        </div>
                      )
                    })}
                  </div>

                  {/* Write Review CTA */}
                  <div className="w-full md:w-1/3 flex flex-col items-center md:items-end justify-center mt-2 sm:mt-0">
                    <p className="text-xs sm:text-sm font-medium text-muted-foreground mb-3 sm:mb-4 text-center md:text-right">Share your thoughts with other customers</p>
                    <button onClick={() => setWriteReviewOpen(true)} className="w-full sm:w-auto px-6 sm:px-8 py-3 sm:py-3.5 bg-foreground text-background text-sm sm:text-base font-bold rounded-xl hover:bg-foreground/90 transition-all shadow-lg hover:-translate-y-0.5">
                      Write a Review
                    </button>
                  </div>
                </div>

                {/* Review List */}
                <div className="pt-6 sm:pt-10 border-t border-border/50">
                  <div className="space-y-4 sm:space-y-6">
                    {reviews.map(review => {
                      const isAuthor = user?._id && review.user?._id === user._id;
                      const isStaff = user?.role === 'admin' || user?.role === 'manager' || user?.role === 'staff';
                      
                      return (
                        <div key={review._id} className="p-6 rounded-2xl bg-muted/10 border border-border/50 relative group">
                          {(isAuthor || isStaff) && (
                            <button 
                              onClick={async () => {
                                if (window.confirm('Are you sure you want to delete this review?')) {
                                  try {
                                    await deleteReview(review._id).unwrap();
                                    toast.success('Review deleted');
                                  } catch (err) {
                                    toast.error('Failed to delete review');
                                  }
                                }
                              }}
                              className="absolute top-6 right-6 p-2 text-muted-foreground hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                              title="Delete Review"
                            >
                              <Trash2 size={16} />
                            </button>
                          )}
                          <div className="flex items-start justify-between mb-4 pr-10">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                                {review.user?.name ? review.user.name.charAt(0).toUpperCase() : 'U'}
                              </div>
                              <div>
                                <p className="font-bold text-sm text-foreground">{review.user?.name || 'User'} {review.isVerifiedPurchase && <span className="text-xs font-medium text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full ml-2">Verified</span>}</p>
                                <p className="text-xs text-muted-foreground">{new Date(review.createdAt).toLocaleDateString()}</p>
                              </div>
                            </div>
                            <div className="flex gap-0.5">
                              {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className={i < review.rating ? "text-amber-500 fill-amber-500" : "text-muted-foreground/30 fill-muted-foreground/10"} />)}
                            </div>
                          </div>
                          <h4 className="font-bold text-base text-foreground mb-2">{review.title}</h4>
                          <p className="text-sm text-muted-foreground leading-relaxed">{review.body}</p>
                        </div>
                      )
                    })}
                    
                    {/* Dummy Review if no real reviews but we show fake 1 review */}
                    {reviews.length === 0 && (
                      <div className="p-6 rounded-2xl bg-muted/10 border border-border/50">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">A</div>
                            <div>
                              <p className="font-bold text-sm text-foreground">Anonymous Customer <span className="text-xs font-medium text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full ml-2">Verified</span></p>
                              <p className="text-xs text-muted-foreground">Recent buyer</p>
                            </div>
                          </div>
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => <Star key={i} size={14} className="text-amber-500 fill-amber-500" />)}
                          </div>
                        </div>
                        <h4 className="font-bold text-base text-foreground mb-2">Excellent Product!</h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">The quality is amazing and it exactly matches the description. I would highly recommend this to anyone looking for a reliable product.</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ─── Related Products ─── */}
        {related.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-8 border-b border-border/50 pb-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground flex items-center gap-3">
                <Shirt className="text-primary" size={28} /> You May Also Like
              </h2>
              <Link to={`/products?category=${product.category?._id}`} className="text-sm font-bold text-primary hover:underline underline-offset-4 hidden sm:block">View all in this category</Link>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 sm:gap-6">
              {related.slice(0, 5).map(p => {
                const img = p.images?.[0]?.url || p.images?.[0] || ''
                const pPrice = p.variants?.[0]?.price || p.basePrice || 0
                return (
                  <Link key={p._id} to={`/product/${p.slug}`} className="group bg-card rounded-2xl overflow-hidden border border-border/50 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all flex flex-col">
                    <div className="aspect-[3/4] overflow-hidden bg-muted/30">
                      {img ? <img src={getImageUrl(img)} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground/20"><Shirt size={40} strokeWidth={1} /></div>}
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <p className="text-sm font-bold text-foreground line-clamp-2 group-hover:text-primary transition-colors mb-2">{p.name}</p>
                      <p className="text-base font-extrabold text-primary">৳{fmt(pPrice)}</p>
                    </div>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <SizeGuideModal open={sizeGuideOpen} onOpenChange={setSizeGuideOpen} />
      <VideoModal videoUrl={product.videoUrl} open={videoOpen} onOpenChange={setVideoOpen} />
      <ShareModal url={window.location.href} title={product.name} open={shareOpen} onOpenChange={setShareOpen} />
      <WriteReviewModal open={writeReviewOpen} onOpenChange={setWriteReviewOpen} productId={product._id} />
    </div>
  )
}
