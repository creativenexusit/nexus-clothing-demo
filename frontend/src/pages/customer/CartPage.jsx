import { Link, useNavigate } from 'react-router-dom'
import { useLanguage } from '@/components/LanguageProvider'
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Tag, X, Package, Shirt, Lock } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import {
  selectCartItems, selectCartSubtotal, selectCartTotal, selectCartCoupon, selectCartCount,
  removeItem, updateQuantity, clearCart, setCoupon, removeCoupon
} from '@/features/cart/cartSlice'
import { useApplyCouponMutation } from '@/features/cart/cartApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { useState } from 'react'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

export default function CartPage() {
  const { t } = useLanguage()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const items = useSelector(selectCartItems)
  const subtotal = useSelector(selectCartSubtotal)
  const total = useSelector(selectCartTotal)
  const coupon = useSelector(selectCartCoupon)
  const count = useSelector(selectCartCount)

  const [couponCode, setCouponCode] = useState('')
  const [applyCouponMutation, { isLoading: applyingCoupon }] = useApplyCouponMutation()

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return toast.error('Enter a coupon code')
    try {
      const res = await applyCouponMutation({ code: couponCode.trim(), subtotal }).unwrap()
      dispatch(setCoupon({
        code: couponCode.trim(),
        discount: res.data?.coupon?.discountPercent || 0,
        discountAmount: res.data?.discountAmount || 0,
      }))
      toast.success('Coupon applied!')
      setCouponCode('')
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid coupon code')
    }
  }

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon())
    toast.success('Coupon removed')
  }

  const deliveryFee = subtotal >= 1000 ? 0 : 60
  const finalTotal = total + deliveryFee

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <div className="max-w-sm mx-auto">
          <ShoppingBag size={80} className="mx-auto text-muted-foreground/30 mb-6" strokeWidth={1} />
          <h2 className="text-2xl font-bold text-foreground mb-2">{t.cart?.empty || 'Your cart is empty'}</h2>
          <p className="text-muted-foreground mb-8">{t.cart?.emptyDesc || 'Start shopping and add items to your cart'}</p>
          <Link to="/products" className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors">
            <ShoppingBag size={18} /> {t.home?.shopNow || 'Shop Now'}
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground">
          {t.cart?.title || 'Shopping Cart'} <span className="text-lg text-muted-foreground font-normal">({count} {t.cart?.items || 'items'})</span>
        </h1>
        <button onClick={() => { dispatch(clearCart()); toast.success('Cart cleared') }} className="text-sm text-rose-500 hover:text-rose-600 flex items-center gap-1.5 transition-colors">
          <Trash2 size={14} /> Clear All
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={`${item.productId}-${item.variantId}`} className="flex gap-4 p-4 bg-card rounded-2xl border border-border/50 hover:border-border transition-colors group">
              {/* Image */}
              <Link to={`/product/${item.slug}`} className="shrink-0 w-24 h-28 sm:w-28 sm:h-32 rounded-xl overflow-hidden bg-muted/30">
                {item.image ? (
                  <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted-foreground/20">
                    <Shirt size={28} strokeWidth={1} />
                  </div>
                )}
              </Link>

              {/* Details */}
              <div className="flex-1 min-w-0 flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Link to={`/product/${item.slug}`} className="font-semibold text-foreground hover:text-primary transition-colors line-clamp-2 text-sm sm:text-base">{item.name}</Link>
                    <button onClick={() => dispatch(removeItem({ productId: item.productId, variantId: item.variantId }))} className="shrink-0 text-muted-foreground hover:text-rose-500 transition-colors p-1">
                      <X size={16} />
                    </button>
                  </div>
                  <div className="flex items-center gap-3 mt-1 flex-wrap">
                    {item.size && <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">Size: {item.size}</span>}
                    {item.color && <span className="text-xs text-muted-foreground bg-muted/50 px-2 py-0.5 rounded-full">Color: {item.color}</span>}
                  </div>
                </div>

                <div className="flex items-center justify-between flex-wrap gap-3 mt-3">
                  {/* Quantity */}
                  <div className="flex items-center border border-border/70 rounded-xl overflow-hidden">
                    <button onClick={() => dispatch(updateQuantity({ productId: item.productId, variantId: item.variantId, quantity: item.quantity - 1 }))} className="w-9 h-9 flex items-center justify-center hover:bg-muted/50 transition-colors">
                      <Minus size={13} />
                    </button>
                    <span className="w-10 text-center text-sm font-semibold">{item.quantity}</span>
                    <button onClick={() => dispatch(updateQuantity({ productId: item.productId, variantId: item.variantId, quantity: item.quantity + 1 }))} className="w-9 h-9 flex items-center justify-center hover:bg-muted/50 transition-colors">
                      <Plus size={13} />
                    </button>
                  </div>

                  {/* Price */}
                  <div className="text-right">
                    <p className="text-base font-bold text-primary">৳{fmt(item.unitPrice * item.quantity)}</p>
                    {item.quantity > 1 && <p className="text-xs text-muted-foreground">৳{fmt(item.unitPrice)} each</p>}
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Continue shopping */}
          <Link to="/products" className="flex items-center gap-2 text-sm text-primary font-medium hover:gap-3 transition-all pt-2">
            ← {t.cart?.continueShopping || 'Continue Shopping'}
          </Link>
        </div>

        {/* Order Summary */}
        <div className="space-y-4">
          {/* Coupon */}
          <div className="p-5 bg-card rounded-2xl border border-border/50">
            <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2"><Tag size={16} /> Promo Code</h3>
            {coupon ? (
              <div className="flex items-center justify-between p-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                <div>
                  <p className="text-sm font-semibold text-emerald-600">{coupon.code}</p>
                  <p className="text-xs text-emerald-600/80">-৳{fmt(coupon.discountAmount)} saved</p>
                </div>
                <button onClick={handleRemoveCoupon} className="text-muted-foreground hover:text-rose-500 transition-colors">
                  <X size={16} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter promo code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleApplyCoupon()}
                  className="flex-1 h-10 px-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <button
                  onClick={handleApplyCoupon}
                  disabled={applyingCoupon}
                  className="h-10 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60"
                >
                  Apply
                </button>
              </div>
            )}
          </div>

          {/* Price Breakdown */}
          <div className="p-5 bg-card rounded-2xl border border-border/50 space-y-3 shadow-xl">
            <h3 className="font-semibold text-foreground mb-4">{t.cart?.orderSummary || 'Order Summary'}</h3>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t.cart?.subtotal || 'Subtotal'}</span>
              <span className="font-medium">৳{fmt(subtotal)}</span>
            </div>
            {coupon && (
              <div className="flex justify-between text-sm text-emerald-600">
                <span>Coupon ({coupon.code})</span>
                <span>-৳{fmt(coupon.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">{t.cart?.shipping || 'Shipping'}</span>
              <span className={deliveryFee === 0 ? 'text-emerald-600 font-medium' : 'font-medium'}>
                {deliveryFee === 0 ? (t.cart?.freeShipping || 'Free') : `৳${fmt(deliveryFee)}`}
              </span>
            </div>
            {deliveryFee > 0 && (
              <p className="text-xs text-muted-foreground">Add ৳{fmt(1000 - subtotal)} more for free delivery</p>
            )}
            <div className="border-t border-border/50 pt-3 flex justify-between font-bold text-lg">
              <span>{t.cart?.total || 'Total'}</span>
              <span className="text-primary">৳{fmt(finalTotal)}</span>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-4 rounded-xl bg-primary text-primary-foreground font-bold text-base flex items-center justify-center gap-2 hover:bg-primary/90 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/20 mt-2"
            >
              {t.cart?.checkout || 'Proceed to Checkout'} <ArrowRight size={18} />
            </button>

            {/* Trust badges */}
            <div className="flex items-center justify-center gap-4 pt-2">
              <span className="text-xs text-muted-foreground flex items-center gap-1"><Package size={12} /> Fast Delivery</span>
              <span className="text-xs text-muted-foreground flex items-center gap-1"><Lock size={11} /> Secure Pay</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
