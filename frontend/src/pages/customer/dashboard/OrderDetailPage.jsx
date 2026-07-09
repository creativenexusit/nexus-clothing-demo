import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { ArrowLeft, Package, MapPin, CreditCard, AlertTriangle, Loader2, CheckCircle, Shirt } from 'lucide-react'
import { useGetOrderDetailQuery, useRequestReturnMutation } from '@/features/orders/ordersApi'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { generateInvoicePDF } from '@/utils/generateInvoice'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

const STATUS_COLORS = {
  pending: 'bg-amber-500/10 text-amber-600',
  confirmed: 'bg-blue-500/10 text-blue-600',
  processing: 'bg-violet-500/10 text-violet-600',
  shipped: 'bg-cyan-500/10 text-cyan-600',
  delivered: 'bg-emerald-500/10 text-emerald-600',
  cancelled: 'bg-rose-500/10 text-rose-500',
}

export default function OrderDetailPage() {
  const { id } = useParams()
  const { data, isLoading, error } = useGetOrderDetailQuery(id)
  const { data: settingsData } = useGetSettingsQuery()
  const [requestReturn, { isLoading: returningOrder }] = useRequestReturnMutation()
  const [showReturnForm, setShowReturnForm] = useState(false)
  const [returnReason, setReturnReason] = useState('')

  const order = data?.data?.order
  const settings = settingsData?.data?.settings

  if (isLoading) {
    return (
      <div className="space-y-4">
        {Array.from({ length: 4 }).map((_, i) => <div key={i} className="h-28 bg-muted/50 rounded-2xl animate-pulse" />)}
      </div>
    )
  }

  if (error || !order) {
    return (
      <div className="text-center py-16">
        <AlertTriangle size={40} className="mx-auto text-muted-foreground/40 mb-4" strokeWidth={1.5} />
        <p className="text-muted-foreground font-medium mb-2">Order not found or error occurred</p>
        <p className="text-xs text-rose-500 max-w-md mx-auto mb-4">{error?.data?.message || error?.error || 'Unknown error'}</p>
        <Link to="/dashboard/orders" className="inline-block text-sm text-primary font-medium">← Back to Orders</Link>
      </div>
    )
  }

  const currentStepIdx = STATUS_STEPS.indexOf(order.status)
  const canReturn = order.status === 'delivered'

  const handleReturn = async () => {
    if (!returnReason.trim()) return toast.error('Please provide a return reason')
    try {
      await requestReturn({ id: order._id, reason: returnReason }).unwrap()
      toast.success('Return request submitted!')
      setShowReturnForm(false)
    } catch (err) {
      toast.error(err?.data?.message || 'Return request failed')
    }
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link to="/dashboard/orders" className="text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-xl font-bold text-foreground">Order Details</h1>
          <p className="text-xs text-muted-foreground">{order.orderId || `#${order._id?.slice(-8).toUpperCase()}`}</p>
        </div>
        <span className={`ml-auto text-xs font-bold px-3 py-1 rounded-full capitalize ${STATUS_COLORS[order.status] || 'bg-muted text-muted-foreground'}`}>{order.status}</span>
      </div>

      {/* Status Timeline */}
      {order.status !== 'cancelled' && (
        <div className="bg-card rounded-2xl border border-border/50 p-5">
          <h2 className="font-semibold text-foreground text-sm mb-5 flex items-center gap-2"><Package size={15} className="text-primary" /> Order Tracking</h2>
          <div className="flex items-center">
            {STATUS_STEPS.map((step, idx) => {
              const isDone = idx <= currentStepIdx
              const isCurrent = idx === currentStepIdx
              return (
                <div key={step} className="flex items-center flex-1 last:flex-none">
                  <div className="flex flex-col items-center gap-1.5">
                    <div className={`w-7 h-7 rounded-full flex items-center justify-center ${isDone ? 'bg-primary text-primary-foreground' : 'bg-muted/60 text-muted-foreground'} ${isCurrent ? 'ring-4 ring-primary/20 scale-110' : ''} transition-all`}>
                      {isDone ? <CheckCircle size={14} /> : <span className="text-[10px] font-bold">{idx + 1}</span>}
                    </div>
                    <span className={`text-[9px] font-semibold capitalize text-center ${isCurrent ? 'text-primary' : isDone ? 'text-foreground' : 'text-muted-foreground'}`}>{step}</span>
                  </div>
                  {idx < STATUS_STEPS.length - 1 && (
                    <div className={`flex-1 h-0.5 mx-1 ${idx < currentStepIdx ? 'bg-primary' : 'bg-muted/50'} transition-all`} />
                  )}
                </div>
              )
            })}
          </div>
          {order.trackingId && (
            <p className="text-xs text-muted-foreground mt-4">Tracking ID: <span className="font-mono text-foreground font-medium">{order.trackingId}</span></p>
          )}
        </div>
      )}

      {/* Items */}
      <div className="bg-card rounded-2xl border border-border/50 p-5">
        <h2 className="font-semibold text-foreground text-sm mb-4">Items ({order.items?.length})</h2>
        <div className="space-y-4">
          {order.items?.map((item, idx) => {
            const img = item.productImage
            return (
              <div key={idx} className="flex gap-4 pb-4 border-b border-border/30 last:border-0 last:pb-0">
                <Link to={`/products`} className="w-16 h-18 rounded-xl overflow-hidden bg-muted/30 shrink-0 hover:opacity-80 transition-opacity">
                  {img ? <img src={getImageUrl(img)} alt={item.productName} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-muted-foreground/20"><Shirt size={24} strokeWidth={1} /></div>}
                </Link>
                <div className="flex-1">
                  <Link to={`/products`} className="font-medium text-foreground text-sm hover:text-primary transition-colors">{item.productName}</Link>
                  <p className="text-xs text-muted-foreground mt-0.5">{[item.size, item.color].filter(Boolean).join(' · ')} · Qty: {item.quantity}</p>
                </div>
                <p className="font-bold text-primary text-sm shrink-0">৳{fmt(item.unitPrice * item.quantity)}</p>
              </div>
            )
          })}
        </div>

        {/* Total */}
        <div className="border-t border-border/50 pt-4 mt-4 space-y-2 text-xs">
          <div className="flex justify-between text-muted-foreground font-medium"><span>Subtotal</span><span>৳{fmt(order.subtotal)}</span></div>
          {order.discountAmount > 0 && <div className="flex justify-between text-emerald-600 font-medium"><span>Coupon Discount</span><span>-৳{fmt(order.discountAmount)}</span></div>}
          {order.campaignDiscountAmount > 0 && <div className="flex justify-between text-emerald-600 font-medium"><span>Campaign Offer</span><span>-৳{fmt(order.campaignDiscountAmount)}</span></div>}
          {order.loyaltyDiscountAmount > 0 && <div className="flex justify-between text-emerald-600 font-medium"><span>Loyalty Reward</span><span>-৳{fmt(order.loyaltyDiscountAmount)}</span></div>}
          <div className="flex justify-between text-muted-foreground font-medium"><span>Delivery</span><span>{order.deliveryCharge === 0 ? 'FREE' : `৳${fmt(order.deliveryCharge)}`}</span></div>
          <div className="flex justify-between font-black pt-3 border-t border-border/50 text-base text-foreground"><span>Total</span><span className="text-primary">৳{fmt(order.totalAmount)}</span></div>
        </div>
      </div>

      {/* Address + Payment */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {order.shippingAddress && (
          <div className="bg-card rounded-2xl border border-border/50 p-5">
            <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2"><MapPin size={14} className="text-primary" /> Delivery Address</h3>
            <p className="text-sm font-medium text-foreground">{order.shippingAddress.fullName}</p>
            <p className="text-xs text-muted-foreground">{order.shippingAddress.phone}</p>
            <p className="text-xs text-muted-foreground mt-1">{order.shippingAddress.addressLine1}{order.shippingAddress.addressLine2 ? `, ${order.shippingAddress.addressLine2}` : ''}</p>
            <p className="text-xs text-muted-foreground">{order.shippingAddress.city}, {order.shippingAddress.district}</p>
          </div>
        )}
        <div className="bg-card rounded-2xl border border-border/50 p-5">
          <h3 className="font-semibold text-sm text-foreground mb-3 flex items-center gap-2"><CreditCard size={14} className="text-primary" /> Payment</h3>
          <p className="text-sm font-medium text-foreground capitalize">{order.paymentMethod?.replace(/_/g, ' ')}</p>
          <p className="text-xs text-muted-foreground mt-1">Status: <span className={`font-semibold ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>{order.paymentStatus}</span></p>
          <p className="text-xs text-muted-foreground mt-2">Placed: {new Date(order.createdAt).toLocaleString('en-BD')}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-3 flex-wrap">
        <button onClick={() => generateInvoicePDF(order, settings)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-primary text-primary text-sm font-semibold hover:bg-primary/5 transition-colors">
          Download Invoice
        </button>
        {canReturn && !order.returnRequest?.requestedAt && (
          <button onClick={() => setShowReturnForm(!showReturnForm)} className="flex items-center gap-2 px-5 py-2.5 rounded-xl border-2 border-border text-foreground text-sm font-semibold hover:bg-muted/50 transition-colors">
            Request Return
          </button>
        )}
        {order.returnRequest?.requestedAt && (
          <div className="px-5 py-2.5 rounded-xl bg-amber-500/10 text-amber-600 text-sm font-medium border border-amber-200">
            Return Requested · {order.returnRequest.status}
          </div>
        )}
      </div>

      {/* Return Form */}
      {showReturnForm && (
        <div className="bg-card rounded-2xl border border-border/50 p-5 space-y-4">
          <h3 className="font-semibold text-foreground">Return Request</h3>
          <textarea
            value={returnReason} onChange={e => setReturnReason(e.target.value)}
            placeholder="Describe the reason for return..."
            rows={3}
            className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
          />
          <div className="flex gap-3">
            <button onClick={handleReturn} disabled={returningOrder} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium disabled:opacity-60">
              {returningOrder ? <Loader2 size={14} className="animate-spin" /> : null} Submit Request
            </button>
            <button onClick={() => setShowReturnForm(false)} className="px-5 py-2.5 rounded-xl border border-border text-sm hover:bg-muted/50 transition-colors">Cancel</button>
          </div>
        </div>
      )}
    </div>
  )
}
