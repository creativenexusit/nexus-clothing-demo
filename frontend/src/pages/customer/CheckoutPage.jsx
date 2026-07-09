import { useState, useEffect } from 'react'
import { useLanguage } from '@/components/LanguageProvider'
import { useNavigate, Link } from 'react-router-dom'
import { MapPin, Plus, CreditCard, Wallet, Banknote, ChevronRight, Check, Loader2, Shirt, Lock } from 'lucide-react'
import { useSelector, useDispatch } from 'react-redux'
import {
  selectCartItems, selectCartSubtotal, selectCartTotal, selectCartCoupon, clearCart
} from '@/features/cart/cartSlice'
import { usePlaceOrderMutation } from '@/features/orders/ordersApi'
import { useGetProfileQuery, useAddAddressMutation } from '@/features/users/usersApi'
import { getImageUrl } from '@/utils/getImageUrl'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

const PAYMENT_METHODS = [
  { id: 'cod', label: 'Cash on Delivery', icon: Banknote, desc: 'Pay when you receive your order' },
  { id: 'bkash', label: 'bKash', icon: Wallet, desc: 'Pay via bKash mobile banking' },
  { id: 'nagad', label: 'Nagad', icon: Wallet, desc: 'Pay via Nagad mobile banking' },
  { id: 'sslcommerz', label: 'Credit / Debit Card', icon: CreditCard, desc: 'Visa, Mastercard, etc.' },
]

export default function CheckoutPage() {
  const { t } = useLanguage()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const subtotal = useSelector(selectCartSubtotal)
  const total = useSelector(selectCartTotal)
  const coupon = useSelector(selectCartCoupon)

  const { data: profileData } = useGetProfileQuery()
  const profile = profileData?.data?.user
  const user = useSelector(state => state.auth.user)
  const addresses = profile?.addresses || []

  const [placeOrder, { isLoading }] = usePlaceOrderMutation()
  const [addAddress] = useAddAddressMutation()

  const [selectedAddressId, setSelectedAddressId] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('cod')
  const [showAddAddress, setShowAddAddress] = useState(true)
  const [note, setNote] = useState('')

  // New address form state
  const [newAddr, setNewAddr] = useState({
    fullName: profile?.name || user?.name || '',
    phone: profile?.phone || user?.phone || '',
    district: 'Dhaka',
    city: '',
    addressLine1: '',
  })
  const [savingAddr, setSavingAddr] = useState(false)

  const selectedAddress = addresses.find(a => a._id === selectedAddressId)
  
  const activeDistrict = showAddAddress ? newAddr.district : selectedAddress?.district || 'Dhaka'
  const isInsideDhaka = activeDistrict.toLowerCase() === 'dhaka'
  
  // Delivery Charge: Dhaka = 60, Outside = 120 (Free if subtotal >= 3000)
  const deliveryFee = subtotal >= 3000 ? 0 : (isInsideDhaka ? 60 : 120)
  const finalTotal = total + deliveryFee

  useEffect(() => {
    if (addresses.length > 0 && !selectedAddressId) {
      setSelectedAddressId(addresses.find(a => a.isDefault)?._id || addresses[0]?._id || '')
      setShowAddAddress(false)
    }
  }, [addresses, selectedAddressId])

  useEffect(() => {
    setNewAddr(prev => ({
      ...prev,
      fullName: prev.fullName || profile?.name || user?.name || '',
      phone: prev.phone || profile?.phone || user?.phone || '',
    }))
  }, [profile, user])

  const handleSaveAddress = async () => {
    if (!newAddr.fullName || !newAddr.phone || !newAddr.addressLine1 || !newAddr.district || !newAddr.city) {
      return toast.error('Fill in all required address fields')
    }
    setSavingAddr(true)
    try {
      const res = await addAddress({ ...newAddr }).unwrap()
      const saved = res?.data?.user?.addresses?.at(-1)
      if (saved?._id) setSelectedAddressId(saved._id)
      setShowAddAddress(false)
      toast.success('Address saved!')
    } catch {
      toast.error('Failed to save address')
    } finally {
      setSavingAddr(false)
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddressId && !showAddAddress) return toast.error('Select a delivery address')
    if (items.length === 0) return toast.error('Your cart is empty')
    
    if (showAddAddress) {
        if (!newAddr.fullName.trim()) return toast.error('Full name is required')
        if (!newAddr.phone.trim()) return toast.error('Phone number is required')
        if (!newAddr.city.trim()) return toast.error('City/Thana is required')
        if (!newAddr.addressLine1.trim()) return toast.error('Delivery address is required')
    }

    const orderItems = items.map(i => ({
      product: i.productId, 
      variant: i.variantId, 
      quantity: i.quantity, 
      unitPrice: i.unitPrice,
      size: i.size,
      color: i.color
    }))

    try {
      const finalAddress = showAddAddress ? { ...newAddr, city: newAddr.district } : selectedAddress;
      if (!finalAddress || !finalAddress.phone) return toast.error('Please complete your delivery details');

      const res = await placeOrder({
        items: orderItems,
        shippingAddress: finalAddress,
        paymentMethod,
        couponCode: coupon?.code,
        notes: note,
        deliveryCharge: deliveryFee,
      }).unwrap()
      dispatch(clearCart())
      toast.success('Order placed successfully!')
      navigate(`/order-confirmation/${res.data?.order?._id}`)
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to place order')
    }
  }

  if (items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold mb-4">{t.cart?.empty || 'Your cart is empty'}</h2>
        <Link to="/products" className="px-8 py-3 rounded-xl bg-primary text-primary-foreground font-semibold">{t.home?.shopNow || 'Shop Now'}</Link>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-2xl sm:text-3xl font-bold text-foreground mb-8">{t.checkout?.title || 'Checkout'}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Address + Payment */}
        <div className="lg:col-span-2 space-y-6">

          {/* Delivery Address */}
          <div className="bg-card rounded-2xl border border-border/50 p-6">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-bold text-foreground flex items-center gap-2"><MapPin size={18} className="text-primary" /> {t.checkout?.shippingInfo || 'Delivery Address'}</h2>
              <button onClick={() => setShowAddAddress(!showAddAddress)} className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all">
                <Plus size={14} /> Add New
              </button>
            </div>

            {/* Saved Addresses */}
            {addresses.length > 0 && !showAddAddress && (
              <div className="space-y-3">
                {addresses.map(addr => (
                  <button key={addr._id} onClick={() => setSelectedAddressId(addr._id)} className={`w-full text-left p-4 rounded-xl border-2 transition-all ${selectedAddressId === addr._id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/30'}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-full">{addr.label || 'Home'}</span>
                          {addr.isDefault && <span className="text-xs text-emerald-600 bg-emerald-500/10 px-2 py-0.5 rounded-full font-medium">Default</span>}
                        </div>
                        <p className="font-semibold text-sm text-foreground">{addr.fullName}</p>
                        <p className="text-sm text-muted-foreground">{addr.phone}</p>
                        <p className="text-sm text-muted-foreground mt-0.5">{addr.addressLine1}{addr.addressLine2 ? `, ${addr.addressLine2}` : ''}</p>
                        <p className="text-sm text-muted-foreground">{addr.city}, {addr.district} {addr.postalCode && `- ${addr.postalCode}`}</p>
                      </div>
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 mt-1 ${selectedAddressId === addr._id ? 'border-primary bg-primary' : 'border-muted-foreground/30'}`}>
                        {selectedAddressId === addr._id && <Check size={11} className="text-white" />}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {/* Add Address Form */}
            {showAddAddress && (
              <div className="space-y-4 mt-2">
                {/* Name */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name *</label>
                  <input
                    type="text"
                    value={newAddr.fullName}
                    onChange={e => setNewAddr(p => ({ ...p, fullName: e.target.value }))}
                    placeholder="e.g. Nazmul Hasan"
                    className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {/* Phone */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone *</label>
                  <input
                    type="tel"
                    value={newAddr.phone}
                    onChange={e => setNewAddr(p => ({ ...p, phone: e.target.value }))}
                    placeholder="e.g. 01700000000"
                    className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {/* Delivery Area */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Delivery Area *</label>
                  <div className="grid grid-cols-2 gap-3">
                    <button 
                      type="button"
                      onClick={() => setNewAddr(p => ({ ...p, district: 'Dhaka' }))}
                      className={`h-10 rounded-xl border-2 text-sm font-bold transition-all ${newAddr.district === 'Dhaka' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background hover:bg-muted text-muted-foreground'}`}
                    >
                      Inside Dhaka
                    </button>
                    <button 
                      type="button"
                      onClick={() => setNewAddr(p => ({ ...p, district: 'Outside Dhaka' }))}
                      className={`h-10 rounded-xl border-2 text-sm font-bold transition-all ${newAddr.district !== 'Dhaka' ? 'border-primary bg-primary/10 text-primary' : 'border-border bg-background hover:bg-muted text-muted-foreground'}`}
                    >
                      Outside Dhaka
                    </button>
                  </div>
                </div>
                {/* City / Thana */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">City / Thana / Area *</label>
                  <input
                    type="text"
                    value={newAddr.city}
                    onChange={e => setNewAddr(p => ({ ...p, city: e.target.value }))}
                    placeholder="e.g. Dhanmondi, Mirpur..."
                    className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                  />
                </div>
                {/* Address */}
                <div>
                  <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Address *</label>
                  <textarea
                    value={newAddr.addressLine1}
                    onChange={e => setNewAddr(p => ({ ...p, addressLine1: e.target.value }))}
                    placeholder="House/Flat No, Road, Area, Landmark..."
                    rows={3}
                    className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
                  />
                </div>
                {/* Buttons (Only for logged-in users) */}
                {user && (
                  <div className="flex gap-3">
                    <button onClick={handleSaveAddress} disabled={savingAddr} className="flex-1 h-10 rounded-xl bg-primary text-primary-foreground text-sm font-medium flex items-center justify-center gap-2 disabled:opacity-60">
                      {savingAddr ? <Loader2 size={15} className="animate-spin" /> : <Check size={15} />} Save Address
                    </button>
                    {addresses.length > 0 && (
                      <button onClick={() => setShowAddAddress(false)} className="flex-1 h-10 rounded-xl bg-secondary text-secondary-foreground text-sm font-medium hover:bg-secondary/80">
                        Cancel
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-card rounded-2xl border border-border/50 p-6">
            <h2 className="font-bold text-foreground mb-5 flex items-center gap-2"><CreditCard size={18} className="text-primary" /> {t.checkout?.paymentMethod || 'Payment Method'}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_METHODS.map(m => (
                <button key={m.id} onClick={() => setPaymentMethod(m.id)} className={`p-4 rounded-xl border-2 text-left transition-all ${paymentMethod === m.id ? 'border-primary bg-primary/5' : 'border-border/50 hover:border-primary/30'}`}>
                  <div className="flex items-center gap-3">
                    <m.icon size={20} className={paymentMethod === m.id ? 'text-primary' : 'text-muted-foreground'} />
                    <div>
                      <p className="font-semibold text-sm text-foreground">{m.label}</p>
                      <p className="text-xs text-muted-foreground">{m.desc}</p>
                    </div>
                    <div className={`ml-auto w-4 h-4 rounded-full border-2 ${paymentMethod === m.id ? 'border-primary bg-primary' : 'border-muted-foreground/30'}`}>
                      {paymentMethod === m.id && <Check size={10} className="text-white m-auto" />}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Order Note */}
          <div className="bg-card rounded-2xl border border-border/50 p-6">
            <h2 className="font-bold text-foreground mb-3">Order Note (Optional)</h2>
            <textarea
              value={note}
              onChange={e => setNote(e.target.value)}
              rows={3}
              placeholder="Any special instructions for your order or delivery..."
              className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
            />
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="space-y-4">
          <div className="bg-card rounded-2xl border border-border/50 p-6 sticky top-24 shadow-xl">
            <h2 className="font-bold text-foreground mb-5">{t.cart?.orderSummary || 'Order Summary'} ({items.length} {t.cart?.items || 'items'})</h2>

            {/* Items list */}
            <div className="space-y-3 mb-5 max-h-64 overflow-y-auto pr-1">
              {items.map(item => (
                <div key={`${item.productId}-${item.variantId}`} className="flex gap-3">
                  <div className="w-14 h-16 rounded-lg overflow-hidden bg-muted/30 shrink-0">
                    {item.image ? <img src={getImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground/20"><Shirt size={24} strokeWidth={1} /></div>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-foreground line-clamp-2">{item.name}</p>
                    <p className="text-xs text-muted-foreground">{[item.size, item.color].filter(Boolean).join(' · ')} · Qty: {item.quantity}</p>
                    <p className="text-xs font-bold text-primary">৳{fmt(item.unitPrice * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="border-t border-border/50 pt-4 space-y-2.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t.cart?.subtotal || 'Subtotal'}</span>
                <span>৳{fmt(subtotal)}</span>
              </div>
              {coupon && (
                <div className="flex justify-between text-sm text-emerald-600">
                  <span>Coupon ({coupon.code})</span>
                  <span>-৳{fmt(coupon.discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">{t.cart?.shipping || 'Delivery'}</span>
                <span className={deliveryFee === 0 ? 'text-emerald-600 font-medium' : ''}>{deliveryFee === 0 ? (t.cart?.freeShipping || 'FREE') : `৳${fmt(deliveryFee)}`}</span>
              </div>
              <div className="flex justify-between font-bold text-lg border-t border-border/50 pt-2.5">
                <span>{t.cart?.total || 'Total'}</span>
                <span className="text-primary">৳{fmt(finalTotal)}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              disabled={isLoading || (!selectedAddressId && !showAddAddress)}
              className="w-full py-4 mt-5 rounded-xl bg-primary text-primary-foreground font-bold flex items-center justify-center gap-2 hover:bg-primary/90 transition-all disabled:opacity-60 disabled:cursor-not-allowed shadow-lg shadow-primary/20"
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Check size={18} />}
              {isLoading ? 'Placing Order...' : `${t.checkout?.placeOrder || 'Place Order'} • ৳${fmt(finalTotal)}`}
            </button>
            <p className="text-xs text-center text-muted-foreground mt-3 flex items-center justify-center gap-1"><Lock size={11} /> Your payment information is secure</p>
          </div>
        </div>
      </div>
    </div>
  )
}
