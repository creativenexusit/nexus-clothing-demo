import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, ChevronRight, Search, X } from 'lucide-react'
import { useGetMyOrdersQuery } from '@/features/orders/ordersApi'
import toast from 'react-hot-toast'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

const STATUS_COLORS = {
  pending: 'bg-amber-500/10 text-amber-600 border-amber-200',
  confirmed: 'bg-blue-500/10 text-blue-600 border-blue-200',
  processing: 'bg-violet-500/10 text-violet-600 border-violet-200',
  shipped: 'bg-cyan-500/10 text-cyan-600 border-cyan-200',
  delivered: 'bg-emerald-500/10 text-emerald-600 border-emerald-200',
  cancelled: 'bg-rose-500/10 text-rose-500 border-rose-200',
}

const FILTER_TABS = ['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled']

export default function MyOrdersPage() {
  const [activeTab, setActiveTab] = useState('all')
  const [search, setSearch] = useState('')

  const { data, isLoading } = useGetMyOrdersQuery({ status: activeTab === 'all' ? '' : activeTab, limit: 50 })
  const orders = (data?.data?.orders || []).filter(o =>
    !search || o.orderId?.toLowerCase().includes(search.toLowerCase()) || o._id?.includes(search)
  )

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground">My Orders</h1>
        <span className="text-sm text-muted-foreground">{orders.length} orders</span>
      </div>

      {/* Search */}
      <div className="relative">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search by order ID..."
          className="w-full h-10 pl-9 pr-4 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X size={14} /></button>}
      </div>

      {/* Status Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
        {FILTER_TABS.map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)} className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold capitalize border transition-all ${activeTab === tab ? 'bg-primary text-primary-foreground border-primary' : 'border-border text-muted-foreground hover:border-primary/30 hover:text-foreground'}`}>
            {tab}
          </button>
        ))}
      </div>

      {/* Orders */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-24 bg-muted/50 rounded-2xl animate-pulse" />)}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-16 bg-card rounded-2xl border border-border/50">
          <Package size={48} className="mx-auto text-muted-foreground/30 mb-4" strokeWidth={1.5} />
          <p className="font-medium text-foreground mb-1">No orders found</p>
          <p className="text-sm text-muted-foreground mb-5">Start shopping to see your orders here</p>
          <Link to="/products" className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium">Shop Now</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => (
            <div key={order._id} className="bg-card rounded-2xl border border-border/50 p-5 hover:border-border transition-colors">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-semibold text-foreground">{order.orderId || `#${order._id?.slice(-8).toUpperCase()}`}</span>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize border ${STATUS_COLORS[order.status] || 'bg-muted text-muted-foreground'}`}>{order.status}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    {new Date(order.createdAt).toLocaleDateString('en-BD', { day: 'numeric', month: 'long', year: 'numeric' })} · {order.items?.length} item{order.items?.length !== 1 ? 's' : ''}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-primary">৳{fmt(order.totalAmount)}</p>
                  <p className="text-xs text-muted-foreground capitalize">{order.paymentMethod?.replace(/_/g, ' ')}</p>
                </div>
              </div>

              <div className="flex items-center justify-between flex-wrap gap-2">
                {order.trackingId && (
                  <p className="text-xs text-muted-foreground">Tracking: <span className="font-mono text-foreground">{order.trackingId}</span></p>
                )}
                <div className="flex items-center gap-2 ml-auto">

                  <Link to={`/dashboard/orders/${order._id}`} className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium text-primary border border-primary/30 hover:bg-primary/5 transition-colors">
                    View Details <ChevronRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
