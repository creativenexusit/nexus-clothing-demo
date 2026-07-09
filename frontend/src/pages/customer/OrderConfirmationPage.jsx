import { Link, useParams } from 'react-router-dom'
import { CheckCircle, Package, Truck, MapPin, CreditCard, ArrowRight, Home, Shirt, PartyPopper, Phone, Mail, Globe, Link as LinkIcon } from 'lucide-react'
import { useGetOrderDetailQuery } from '@/features/orders/ordersApi'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { getImageUrl } from '@/utils/getImageUrl'
import { generateInvoicePDF } from '@/utils/generateInvoice'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

const STATUS_STEPS = ['pending', 'confirmed', 'processing', 'shipped', 'delivered']

export default function OrderConfirmationPage() {
  const { id } = useParams()
  const { data, isLoading } = useGetOrderDetailQuery(id, { skip: !id })
  const { data: settingsData } = useGetSettingsQuery()
  const order = data?.data?.order
  const settings = settingsData?.data?.settings

  if (isLoading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-muted/50 mx-auto mb-6 animate-pulse" />
        <div className="h-8 bg-muted/50 rounded-xl animate-pulse w-48 mx-auto mb-4" />
        <div className="h-4 bg-muted/50 rounded animate-pulse w-72 mx-auto" />
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      {/* Success Header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 rounded-full bg-emerald-500/15 flex items-center justify-center mx-auto mb-5 animate-[bounce_1s_ease-in-out]">
          <CheckCircle size={44} className="text-emerald-500" />
        </div>
        <h1 className="text-3xl font-extrabold text-foreground mb-2 flex items-center justify-center gap-2">
          Order Placed! <PartyPopper size={28} className="text-primary" />
        </h1>
        <p className="text-muted-foreground text-lg">
          Thank you for your order. We'll start processing it right away.
        </p>
        {order && (
          <div className="inline-flex items-center gap-2 mt-4 px-4 py-2 bg-primary/10 rounded-full text-sm font-medium text-primary">
            Order ID: <span className="font-mono font-bold">{order.orderId || order._id?.slice(-8).toUpperCase()}</span>
          </div>
        )}
      </div>

      {order ? (
        <div className="space-y-6">
          {/* Order Status Steps (Outside Invoice) */}
          <div className="bg-card rounded-2xl border border-border/50 p-6 shadow-sm">
            <h2 className="font-bold text-foreground mb-6 flex items-center gap-2"><Package size={18} className="text-primary" /> Order Status Tracking</h2>
            <div className="flex items-center">
              {STATUS_STEPS.map((step, idx) => {
                const currentIdx = STATUS_STEPS.indexOf(order.status)
                const isDone = idx <= currentIdx
                const isCurrent = idx === currentIdx
                return (
                  <div key={step} className="flex items-center flex-1">
                    <div className="flex flex-col items-center gap-1.5">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${isDone ? 'bg-primary text-primary-foreground shadow-md shadow-primary/30' : 'bg-muted/50 text-muted-foreground'} ${isCurrent ? 'ring-4 ring-primary/20 scale-110' : ''}`}>
                        {isDone ? <CheckCircle size={16} /> : idx + 1}
                      </div>
                      <span className={`text-[10px] font-medium capitalize text-center ${isCurrent ? 'text-primary' : isDone ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {step}
                      </span>
                    </div>
                    {idx < STATUS_STEPS.length - 1 && (
                      <div className={`flex-1 h-0.5 mx-1 transition-all ${idx < currentIdx ? 'bg-primary' : 'bg-muted/50'}`} />
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* PROFESSIONAL INVOICE DOCUMENT */}
          <div className="bg-white text-black rounded-2xl shadow-xl overflow-hidden print:shadow-none print:m-0 relative">
            {/* Logo Watermark */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden opacity-[0.03]">
              {(settings?.company?.favicon?.url || settings?.company?.lightLogo?.url) ? (
                <img 
                  src={getImageUrl(settings.company.favicon?.url || settings.company.lightLogo?.url)} 
                  alt="Watermark" 
                  className="w-[80%] aspect-square object-contain grayscale rotate-[-15deg]" 
                />
              ) : (
                <Shirt size={400} className="text-gray-900" />
              )}
            </div>

            {/* Top Color Bar */}
            <div className="h-3 w-full bg-primary relative z-10" />
            
            <div className="p-8 sm:p-12 relative z-10">
              {/* Header: Company Details Centered Stacked */}
              <div className="flex flex-col items-center text-center border-b border-gray-200 pb-8 mb-8">
                {settings?.company?.lightLogo?.url && (
                  <img 
                    src={getImageUrl(settings.company.lightLogo?.url)} 
                    alt="Logo" 
                    className="h-16 w-auto mb-4 object-contain"
                  />
                )}
                <h1 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight uppercase">
                  {settings?.company?.name || 'SMART CLOTHING'}
                </h1>
                {settings?.company?.tagline && (
                  <p className="text-[10px] font-bold text-primary uppercase tracking-[0.3em] mt-1">{settings.company.tagline}</p>
                )}
                <div className="mt-4 space-y-2 text-sm text-gray-600 font-medium">
                  {settings?.company?.address && <p>{settings.company.address}</p>}
                  <div className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs uppercase tracking-wider font-bold text-gray-400">
                    {settings?.company?.phone && <p>{settings.company.phone}</p>}
                    {settings?.company?.phone && settings?.company?.email && <span className="text-gray-200">|</span>}
                    {settings?.company?.email && <p>{settings.company.email}</p>}
                    {settings?.company?.email && <span className="text-gray-200">|</span>}
                    <p>{window.location.host}</p>
                  </div>
                </div>
              </div>

              {/* Row 2: User Details & Order Details side by side */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mb-10 border-b border-gray-100 pb-10">
                {/* Billed To */}
                <div className="space-y-4">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest border-l-4 border-primary pl-3">Billed To</h3>
                  {order.shippingAddress && (
                    <div className="text-sm text-gray-800 space-y-1.5 font-medium pl-4">
                      <p className="font-black text-gray-900 text-xl uppercase tracking-tight">{order.shippingAddress.fullName}</p>
                      <p className="flex items-center gap-2 text-gray-600"><Phone size={14} className="text-primary/50" /> {order.shippingAddress.phone}</p>
                      <p className="flex items-start gap-2 text-gray-600"><MapPin size={14} className="text-primary/50 mt-0.5" /> <span>{order.shippingAddress.addressLine1}</span></p>
                      <p className="pl-5 text-gray-500">{order.shippingAddress.city}, {order.shippingAddress.district}</p>
                    </div>
                  )}
                  {/* Customer Note Removed as per request */}
                </div>

                {/* Order Details */}
                <div className="space-y-4 md:text-right">
                  <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest md:border-r-4 md:border-primary md:pr-3 md:pl-0 pl-3 border-l-4 md:border-l-0">Order Details</h3>
                  <div className="text-sm space-y-2 font-medium md:pr-4">
                    <p className="flex justify-between md:justify-end gap-4"><span className="text-gray-400 uppercase text-[10px] font-black tracking-wider">Invoice No:</span> <span className="text-gray-900 font-bold">{order.orderNumber || order.orderId || order._id.slice(-8).toUpperCase()}</span></p>
                    <p className="flex justify-between md:justify-end gap-4"><span className="text-gray-400 uppercase text-[10px] font-black tracking-wider">Date:</span> <span className="text-gray-900">{new Date(order.createdAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })}</span></p>
                    <p className="flex justify-between md:justify-end gap-4"><span className="text-gray-400 uppercase text-[10px] font-black tracking-wider">Payment:</span> <span className="uppercase text-primary font-bold">{order.paymentMethod?.replace(/_/g, ' ') || 'COD'}</span></p>
                  </div>
                </div>
              </div>

              {/* Items Table */}
              <div className="mb-8">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b-2 border-gray-900 text-gray-900 uppercase tracking-wider text-xs">
                        <th className="py-3 px-2 font-black w-12">#</th>
                        <th className="py-3 px-2 font-black">Description</th>
                        <th className="py-3 px-4 font-black text-center">Qty</th>
                        <th className="py-3 px-4 font-black text-right">Unit Price</th>
                        <th className="py-3 px-2 font-black text-right">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-700 font-medium">
                      {order.items?.map((item, idx) => (
                        <tr key={idx}>
                          <td className="py-4 px-2 text-gray-400 font-bold">{String(idx + 1).padStart(2, '0')}</td>
                          <td className="py-4 px-2">
                            <p className="font-bold text-gray-900">{item.productName}</p>
                            <p className="text-xs text-gray-500 mt-0.5">{[item.size, item.color, item.sku && `SKU: ${item.sku}`].filter(Boolean).join(' · ')}</p>
                          </td>
                          <td className="py-4 px-4 text-center font-bold text-gray-900">{item.quantity}</td>
                          <td className="py-4 px-4 text-right">TK {fmt(item.unitPrice)}</td>
                          <td className="py-4 px-2 text-right font-bold text-gray-900">TK {fmt(item.unitPrice * item.quantity)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Calculations & Footer */}
              <div className="flex flex-col md:flex-row justify-between items-start gap-8">
                <div className="w-full md:w-1/2 space-y-6">
                  <div className="bg-primary/5 p-5 rounded-2xl border border-primary/10 flex justify-between items-center">
                    <div>
                      <h4 className="text-[10px] font-black text-primary uppercase tracking-[0.2em] mb-1">Payment Status</h4>
                      <p className={`text-xl font-black uppercase ${order.paymentStatus === 'paid' ? 'text-emerald-600' : 'text-amber-600'}`}>
                        {order.paymentStatus || 'Pending'}
                      </p>
                    </div>
                    
                    {/* QR Code inside Payment Status card */}
                    <div className="bg-white p-1.5 rounded-lg border border-gray-100 shadow-sm">
                      <img 
                        src={`https://api.qrserver.com/v1/create-qr-code/?size=80x80&data=${encodeURIComponent(window.location.href)}&color=000000&bgcolor=ffffff`} 
                        alt="Scan Order URL" 
                        className="w-14 h-14 mix-blend-multiply"
                      />
                    </div>
                  </div>

                  {order.trackingId && (
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
                      <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-1">Tracking ID</p>
                      <p className="font-mono text-gray-900 font-bold">{order.trackingId}</p>
                    </div>
                  )}
                </div>

                <div className="w-full md:w-5/12 space-y-2 text-sm font-medium text-gray-600 border-t border-gray-200 pt-4 md:border-none md:pt-0">
                  <div className="flex justify-between py-1">
                    <span>Subtotal</span>
                    <span className="text-gray-900">TK {fmt(order.subtotal)}</span>
                  </div>
                  {order.discountAmount > 0 && (
                    <div className="flex justify-between py-1 text-emerald-600">
                      <span>Coupon Discount</span>
                      <span>-TK {fmt(order.discountAmount)}</span>
                    </div>
                  )}
                  {order.campaignDiscountAmount > 0 && (
                    <div className="flex justify-between py-1 text-emerald-600">
                      <span>Campaign Offer</span>
                      <span>-TK {fmt(order.campaignDiscountAmount)}</span>
                    </div>
                  )}
                  {order.loyaltyDiscountAmount > 0 && (
                    <div className="flex justify-between py-1 text-emerald-600">
                      <span>Loyalty Reward</span>
                      <span>-TK {fmt(order.loyaltyDiscountAmount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between py-1">
                    <span>Delivery Charge</span>
                    <span className="text-gray-900">{order.deliveryCharge === 0 ? 'FREE' : `TK ${fmt(order.deliveryCharge)}`}</span>
                  </div>
                  <div className="flex justify-between py-3 border-t-2 border-gray-900 mt-2 font-black text-xl text-gray-900">
                    <span>Total Amount</span>
                    <span className="text-primary">TK {fmt(order.totalAmount)}</span>
                  </div>
                </div>
              </div>
              
              {/* Footer text */}
              <div className="mt-12 text-center text-[10px] font-bold text-gray-300 uppercase tracking-widest border-t border-gray-100 pt-8">
                Thank you for shopping with {settings?.company?.name || 'Smart Clothing'}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-card rounded-2xl border border-border/50 p-8 text-center">
          <Package size={48} className="mx-auto text-muted-foreground/40 mb-4" strokeWidth={1.5} />
          <p className="text-muted-foreground">Order details will appear here once loaded.</p>
        </div>
      )}

      {/* CTAs */}
      <div className="flex flex-col sm:flex-row gap-4 mt-10">
        <button onClick={() => generateInvoicePDF(order, settings)} className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-border text-foreground font-semibold hover:bg-muted/50 transition-colors">
          Download Invoice
        </button>
        <Link to="/dashboard/orders" className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary/5 transition-colors">
          <Package size={18} /> Track Orders
        </Link>
        <Link to="/products" className="flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all">
          <Home size={18} /> Continue Shopping
        </Link>
      </div>
    </div>
  )
}
