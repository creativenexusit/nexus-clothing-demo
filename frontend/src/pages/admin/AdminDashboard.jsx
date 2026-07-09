import { Link } from 'react-router-dom'
import {
  ShoppingBag, Users, Package, TrendingUp,
  Clock, AlertTriangle, ArrowRight, BarChart3,
  ShoppingCart, Star, RefreshCw
} from 'lucide-react'
import { useGetDashboardStatsQuery } from '@/features/admin/analytics/adminAnalyticsApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { useLanguage } from '@/components/LanguageProvider'

const formatCurrency = (n) =>
  new Intl.NumberFormat('bn-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 })
    .format(n || 0)

const formatNumber = (n) => new Intl.NumberFormat().format(n || 0)

function StatCard({ icon: Icon, label, value, color, sub, link }) {
  return (
    <Card className="border-border/50 hover:border-primary/30 transition-all group">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{label}</p>
            <p className="text-3xl font-bold mt-1 tracking-tight">{value}</p>
            {sub && <p className="text-xs text-muted-foreground mt-1">{sub}</p>}
          </div>
          <div className={`p-3 rounded-xl ${color}`}>
            <Icon size={22} className="text-white" />
          </div>
        </div>
        {link && (
          <Link
            to={link}
            className="mt-4 flex items-center gap-1 text-xs text-primary opacity-0 group-hover:opacity-100 transition-opacity"
          >
            View all <ArrowRight size={12} />
          </Link>
        )}
      </CardContent>
    </Card>
  )
}

export default function AdminDashboard() {
  const { data, isLoading, refetch, isFetching } = useGetDashboardStatsQuery()
  const { t } = useLanguage()
  const A = t.admin

  const stats = data?.data || {}
  const bestSellers = stats.bestSellers || []

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{A.dashboardTitle}</h1>
          <p className="text-muted-foreground mt-1">{A.dashboardSubtitle}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={refetch}
          className="gap-2"
          disabled={isFetching}
        >
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
          {A.refresh}
        </Button>
      </div>

      {/* Stats Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-3 bg-muted rounded w-1/2" />
                  <div className="h-8 bg-muted rounded w-3/4" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <StatCard icon={TrendingUp}    label={A.totalRevenue}   value={formatCurrency(stats.totalRevenue)}     color="bg-emerald-500" sub={A.fromPaidOrders}    link="/admin/analytics" />
          <StatCard icon={ShoppingBag}   label={A.totalOrders}    value={formatNumber(stats.totalOrders)}        color="bg-blue-500"    sub={A.allTime}           link="/admin/orders" />
          <StatCard icon={Clock}         label={A.pendingOrders}  value={formatNumber(stats.pendingOrders)}      color="bg-orange-500"  sub={A.needsAttention}    link="/admin/orders" />
          <StatCard icon={Users}         label={A.totalCustomers} value={formatNumber(stats.totalUsers)}         color="bg-violet-500"  sub={A.registeredUsers}   link="/admin/users" />
          <StatCard icon={Package}       label={A.activeProducts} value={formatNumber(stats.totalProducts)}      color="bg-sky-500"     sub={A.inYourCatalog}     link="/admin/products" />
          <StatCard icon={AlertTriangle} label={A.lowStock}       value={formatNumber(stats.lowStockProducts)}   color="bg-rose-500"    sub={A.productsLowUnits}  link="/admin/products/inventory" />
        </div>
      )}

      {/* Quick Actions */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: A.newOrder,      icon: ShoppingCart, href: '/admin/orders/add',  color: 'text-blue-500' },
          { label: A.addProductBtn, icon: Package,      href: '/admin/products/add',color: 'text-emerald-500' },
          { label: A.viewAnalytics, icon: BarChart3,    href: '/admin/analytics',   color: 'text-violet-500' },
          { label: A.manageStaff,   icon: Users,        href: '/admin/staff',       color: 'text-orange-500' },
        ].map((a) => (
          <Link key={a.href} to={a.href}>
            <Card className="border-border/50 hover:border-primary/30 hover:bg-muted/30 transition-all cursor-pointer">
              <CardContent className="p-4 flex flex-col items-center gap-2 text-center">
                <a.icon size={22} className={a.color} />
                <span className="text-xs font-medium">{a.label}</span>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {/* Best Sellers */}
      <Card className="border-border/50">
        <CardHeader className="border-b border-border/50 pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Star size={18} className="text-amber-500" />
                {A.bestSellers}
              </CardTitle>
              <CardDescription>{A.bestSellersDesc}</CardDescription>
            </div>
            <Link to="/admin/analytics">
              <Button variant="ghost" size="sm" className="gap-1 text-primary">
                {A.fullReport} <ArrowRight size={14} />
              </Button>
            </Link>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse flex justify-between">
                  <div className="h-4 bg-muted rounded w-1/3" />
                  <div className="h-4 bg-muted rounded w-1/6" />
                </div>
              ))}
            </div>
          ) : bestSellers.length === 0 ? (
            <p className="text-muted-foreground text-sm p-6">{A.noSalesData}</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30 text-muted-foreground text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3 text-left font-semibold">#</th>
                    <th className="px-6 py-3 text-left font-semibold">{A.product}</th>
                    <th className="px-6 py-3 text-right font-semibold">{A.unitsSold}</th>
                    <th className="px-6 py-3 text-right font-semibold">{A.revenue}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {bestSellers.map((p, i) => (
                    <tr key={p._id || i} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-3 text-muted-foreground font-medium">#{i + 1}</td>
                      <td className="px-6 py-3 font-medium">{p.name || '—'}</td>
                      <td className="px-6 py-3 text-right">
                        <Badge variant="secondary">{formatNumber(p.totalSold)}</Badge>
                      </td>
                      <td className="px-6 py-3 text-right font-semibold text-emerald-500">
                        {formatCurrency(p.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
