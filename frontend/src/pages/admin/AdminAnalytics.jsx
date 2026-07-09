import { useState } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, Legend,
} from 'recharts'
import {
  useGetSalesAnalyticsQuery,
  useGetCustomerAnalyticsQuery,
  useGetProductPerformanceQuery,
  useGetDashboardStatsQuery,
} from '@/features/admin/analytics/adminAnalyticsApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TrendingUp, Users, Package, DollarSign } from 'lucide-react'

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

const formatNumber = (n) => new Intl.NumberFormat().format(n || 0)

import { useLanguage } from '@/components/LanguageProvider'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export default function AdminAnalytics() {
  const [activeTab, setActiveTab] = useState('Sales')
  const [period, setPeriod]       = useState('monthly')
  const [year, setYear]           = useState(new Date().getFullYear())

  const { t } = useLanguage()
  const T = t.admin.analytics
  const TABS = [T.tabs.sales, T.tabs.customers, T.tabs.products]

  const { data: salesData, isLoading: salesLoading } = useGetSalesAnalyticsQuery({ period, year })
  const { data: customerData, isLoading: customerLoading } = useGetCustomerAnalyticsQuery()
  const { data: productData, isLoading: productLoading } = useGetProductPerformanceQuery()
  const { data: dashboardData } = useGetDashboardStatsQuery()

  const sales      = salesData?.data?.sales || []
  const customers  = customerData?.data || {}
  const products   = productData?.data?.products || []
  const dashboard  = dashboardData?.data || {}

  // Format sales for chart
  const chartData = sales.map((s) => ({
    name: period === 'monthly'
      ? MONTHS[(s._id?.month || 1) - 1]
      : period === 'daily'
      ? `${s._id?.day}`
      : `Wk ${s._id?.week}`,
    Orders: s.orders || 0,
    Revenue: s.revenue || 0,
  }))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{T.title}</h1>
        <p className="text-muted-foreground mt-1">{T.subtitle}</p>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: t.admin.totalRevenue, value: formatCurrency(dashboard.totalRevenue), icon: DollarSign, color: 'text-emerald-500' },
          { label: t.admin.totalOrders, value: formatNumber(dashboard.totalOrders), icon: TrendingUp, color: 'text-blue-500' },
          { label: t.admin.totalCustomers, value: formatNumber(dashboard.totalUsers), icon: Users, color: 'text-violet-500' },
          { label: t.admin.activeProducts, value: formatNumber(dashboard.totalProducts), icon: Package, color: 'text-orange-500' },
        ].map((kpi) => (
          <Card key={kpi.label} className="border-border/50">
            <CardContent className="p-5 flex items-center gap-4">
              <div className={`p-2.5 rounded-lg bg-muted`}>
                <kpi.icon size={18} className={kpi.color} />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{kpi.label}</p>
                <p className="text-xl font-bold">{kpi.value}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border/50">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Sales Tab */}
      {activeTab === T.tabs.sales && (
        <div className="space-y-6">
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle>{T.sales.overview}</CardTitle>
                  <CardDescription>{T.sales.overviewDesc}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <select
                    value={period}
                    onChange={(e) => setPeriod(e.target.value)}
                    className="h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    <option value="daily">{T.sales.daily}</option>
                    <option value="monthly">{T.sales.monthly}</option>
                  </select>
                  <select
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                    className="h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  >
                    {[2024, 2025, 2026].map((y) => <option key={y} value={y}>{y}</option>)}
                  </select>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              {salesLoading ? (
                <div className="h-64 animate-pulse bg-muted rounded-lg" />
              ) : chartData.length === 0 ? (
                <div className="h-64 flex items-center justify-center text-muted-foreground">
                  {T.sales.noData}
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={320}>
                  <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} />
                    <Tooltip
                      contentStyle={{
                        background: 'hsl(var(--background))',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                        fontSize: 12
                      }}
                      formatter={(value, name) => [
                        name === 'Revenue' ? formatCurrency(value) : value,
                        name
                      ]}
                    />
                    <Legend />
                    <Bar yAxisId="left" dataKey="Orders" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                    <Bar yAxisId="right" dataKey="Revenue" fill="#10b981" radius={[4, 4, 0, 0]} opacity={0.8} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Customers Tab */}
      {activeTab === T.tabs.customers && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: T.customers.total, value: formatNumber(customers.totalCustomers) },
              { label: T.customers.vip, value: formatNumber(customers.vipCustomers) },
              { label: T.customers.new, value: formatNumber(customers.newThisMonth) },
            ].map((c) => (
              <Card key={c.label} className="border-border/50">
                <CardContent className="p-5">
                  <p className="text-sm text-muted-foreground">{c.label}</p>
                  <p className="text-2xl font-bold mt-1">{c.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Top Customers */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle>{T.customers.topTitle}</CardTitle>
              <CardDescription>{T.customers.topDesc}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {customerLoading ? (
                <div className="p-6 animate-pulse space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-4 bg-muted rounded w-full" />
                  ))}
                </div>
              ) : (customers.topCustomers || []).length === 0 ? (
                <p className="p-6 text-muted-foreground text-sm">{T.customers.noData}</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-muted/30 text-xs text-muted-foreground uppercase">
                    <tr>
                      <th className="px-6 py-3 text-left">#</th>
                      <th className="px-6 py-3 text-left">{T.customers.tableCustomer}</th>
                      <th className="px-6 py-3 text-right">{T.customers.tableOrders}</th>
                      <th className="px-6 py-3 text-right">{T.customers.tableSpent}</th>
                      <th className="px-6 py-3 text-center">{T.customers.tableVIP}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {customers.topCustomers.map((c, i) => (
                      <tr key={c._id} className="hover:bg-muted/20">
                        <td className="px-6 py-3 text-muted-foreground">{i + 1}</td>
                        <td className="px-6 py-3">
                          <p className="font-medium">{c.name}</p>
                          <p className="text-xs text-muted-foreground">{c.phone}</p>
                        </td>
                        <td className="px-6 py-3 text-right">{formatNumber(c.totalOrders)}</td>
                        <td className="px-6 py-3 text-right font-semibold text-emerald-500">
                          {formatCurrency(c.totalSpent)}
                        </td>
                        <td className="px-6 py-3 text-center">
                          {c.isVIP ? <Badge className="bg-amber-500/20 text-amber-500 text-xs">VIP</Badge> : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Products Tab */}
      {activeTab === T.tabs.products && (
        <Card className="border-border/50">
          <CardHeader className="border-b border-border/50 pb-4">
            <CardTitle>{T.products.title}</CardTitle>
            <CardDescription>{T.products.desc}</CardDescription>
          </CardHeader>
          <CardContent className="p-0">
            {productLoading ? (
              <div className="p-6 animate-pulse space-y-3">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-4 bg-muted rounded w-full" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <p className="p-6 text-muted-foreground text-sm">{T.products.noData}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/30 text-xs text-muted-foreground uppercase">
                    <tr>
                      <th className="px-6 py-3 text-left">#</th>
                      <th className="px-6 py-3 text-left">{T.products.tableProduct}</th>
                      <th className="px-6 py-3 text-right">{T.products.tableSold}</th>
                      <th className="px-6 py-3 text-right">{T.products.tableRevenue}</th>
                      <th className="px-6 py-3 text-right">{T.products.tableCost}</th>
                      <th className="px-6 py-3 text-right">{T.products.tableProfit}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {products.map((p, i) => (
                      <tr key={p._id || i} className="hover:bg-muted/20">
                        <td className="px-6 py-3 text-muted-foreground">{i + 1}</td>
                        <td className="px-6 py-3 font-medium">{p.name || '—'}</td>
                        <td className="px-6 py-3 text-right">{formatNumber(p.totalSold)}</td>
                        <td className="px-6 py-3 text-right text-emerald-500 font-semibold">{formatCurrency(p.revenue)}</td>
                        <td className="px-6 py-3 text-right text-muted-foreground">{formatCurrency(p.cost)}</td>
                        <td className={`px-6 py-3 text-right font-semibold ${p.profit >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {formatCurrency(p.profit)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
