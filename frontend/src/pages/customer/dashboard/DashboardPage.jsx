import { Link } from 'react-router-dom'
import { Package, Heart, MapPin, ShoppingBag, TrendingUp, ChevronRight } from 'lucide-react'
import { useGetMyOrdersQuery } from '@/features/orders/ordersApi'
import { useSelector } from 'react-redux'
import { selectWishlistIds } from '@/features/wishlist/wishlistSlice'
import { useGetProfileQuery } from '@/features/users/usersApi'
import { useLanguage } from '@/components/LanguageProvider'

const fmt = (n) => new Intl.NumberFormat('en-BD').format(n || 0)

const STATUS_COLORS = {
  pending:    'bg-amber-500/10 text-amber-600',
  confirmed:  'bg-blue-500/10 text-blue-600',
  processing: 'bg-violet-500/10 text-violet-600',
  shipped:    'bg-cyan-500/10 text-cyan-600',
  delivered:  'bg-emerald-500/10 text-emerald-600',
  cancelled:  'bg-rose-500/10 text-rose-500',
}

export default function DashboardPage() {
  const { data: ordersData } = useGetMyOrdersQuery({ limit: 5 })
  const { data: profileData } = useGetProfileQuery()
  const wishlistIds = useSelector(selectWishlistIds)
  const { t } = useLanguage()
  const D = t.dashboard

  const orders = ordersData?.data?.orders || []
  const profile = profileData?.data?.user
  const totalSpent = profile?.totalSpent || 0
  const totalOrders = profile?.totalOrders || orders.length

  const STATS = [
    { label: D.totalOrders,    value: totalOrders,         icon: Package,    color: 'text-blue-500',   bg: 'bg-blue-500/10',   to: '/dashboard/orders' },
    { label: D.totalSpent,     value: `৳${fmt(totalSpent)}`,icon: TrendingUp, color: 'text-emerald-500',bg: 'bg-emerald-500/10',to: '/dashboard/orders' },
    { label: D.wishlistItems,  value: wishlistIds.length,  icon: Heart,      color: 'text-rose-500',   bg: 'bg-rose-500/10',   to: '/dashboard/wishlist' },
    { label: D.savedAddresses, value: profile?.addresses?.length || 0, icon: MapPin, color: 'text-violet-500', bg: 'bg-violet-500/10', to: '/dashboard/addresses' },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-foreground">{D.title}</h1>
        <p className="text-muted-foreground text-sm mt-1">{D.welcome}, {profile?.name || ''}!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {STATS.map(stat => (
          <Link key={stat.label} to={stat.to} className="bg-card rounded-2xl border border-border/50 p-4 hover:border-primary/30 hover:shadow-md transition-all group">
            <div className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center mb-3`}>
              <stat.icon size={18} className={stat.color} />
            </div>
            <p className="text-xl font-bold text-foreground">{stat.value}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
          </Link>
        ))}
      </div>

      {/* Recent Orders */}
      <div className="bg-card rounded-2xl border border-border/50 p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-foreground flex items-center gap-2">
            <Package size={16} className="text-primary" /> {D.recentOrders}
          </h2>
          <Link to="/dashboard/orders" className="text-xs text-primary font-medium flex items-center gap-1 hover:gap-1.5 transition-all">
            {D.viewAll} <ChevronRight size={13} />
          </Link>
        </div>

        {orders.length === 0 ? (
          <div className="text-center py-10">
            <ShoppingBag size={40} className="mx-auto text-muted-foreground/30 mb-3" strokeWidth={1.5} />
            <p className="text-muted-foreground text-sm">{D.noOrders}</p>
            <Link to="/products" className="inline-block mt-4 text-sm text-primary font-medium hover:underline">
              {D.startShopping}
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.slice(0, 5).map(order => (
              <Link key={order._id} to={`/dashboard/orders/${order._id}`} className="flex items-center justify-between p-4 rounded-xl border border-border/50 hover:border-primary/30 hover:bg-muted/20 transition-all group">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-mono text-xs text-muted-foreground">{order.orderId || `#${order._id?.slice(-6).toUpperCase()}`}</p>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${STATUS_COLORS[order.status] || 'bg-muted text-muted-foreground'}`}>
                      {D.status?.[order.status] || order.status}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.items?.length || 0} {t.common.price && order.items?.length !== 1 ? 'items' : 'item'} · {new Date(order.createdAt).toLocaleDateString('en-BD', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-primary">৳{fmt(order.totalAmount)}</p>
                  <ChevronRight size={14} className="ml-auto text-muted-foreground group-hover:text-primary transition-colors mt-1" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 gap-4">
        <Link to="/products" className="bg-gradient-to-br from-primary/10 to-primary/5 border border-primary/20 rounded-2xl p-5 hover:from-primary/20 hover:to-primary/10 transition-all group">
          <ShoppingBag size={24} className="text-primary mb-3" />
          <p className="font-semibold text-foreground text-sm">{D.browseProducts}</p>
          <p className="text-xs text-muted-foreground mt-1">{D.browseDesc}</p>
        </Link>
        <Link to="/dashboard/wishlist" className="bg-gradient-to-br from-rose-500/10 to-rose-500/5 border border-rose-500/20 rounded-2xl p-5 hover:from-rose-500/20 hover:to-rose-500/10 transition-all group">
          <Heart size={24} className="text-rose-500 mb-3" />
          <p className="font-semibold text-foreground text-sm">{D.myWishlist}</p>
          <p className="text-xs text-muted-foreground mt-1">{wishlistIds.length} {D.savedItems}</p>
        </Link>
      </div>
    </div>
  )
}
