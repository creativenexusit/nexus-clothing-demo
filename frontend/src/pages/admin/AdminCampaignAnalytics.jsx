import { useGetCampaignAnalyticsQuery } from '@/features/admin/analytics/adminAnalyticsApi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { BarChart, Activity, ShoppingBag, MessageSquare } from 'lucide-react'
import { formatCurrency } from '@/utils/currencyFormatter'
import { useLanguage } from '@/components/LanguageProvider'
import { Link } from 'react-router-dom'
import { Button } from "@/components/ui/button"

export default function AdminCampaignAnalytics() {
  const { data, isLoading } = useGetCampaignAnalyticsQuery()
  const { t } = useLanguage()
  const T = t.admin.campaignAnalytics

  if (isLoading) return <div className="animate-pulse">Loading campaign data...</div>

  const stats = data?.data || { message: T.noCampaign, totalOrders: 0, revenue: 0, reviewsCount: 0 }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
          {T.title}
        </h2>
        <p className="text-muted-foreground">{T.subtitle}</p>
      </div>

      <Card className="border-border/50 shadow-md">
        <CardHeader>
          <CardTitle>{T.currentCampaign} {stats.campaignName || T.none}</CardTitle>
          <CardDescription>{stats.message || T.realTimeStats}</CardDescription>
        </CardHeader>
        <CardContent>
          {stats.campaignName ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 border rounded-xl bg-primary/5 flex items-center gap-4">
                <div className="p-3 bg-primary/10 rounded-full text-primary">
                  <BarChart size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{T.revenue}</p>
                  <h3 className="text-2xl font-bold">{formatCurrency(stats.revenue)}</h3>
                </div>
              </div>
              <div className="p-6 border rounded-xl bg-blue-500/5 flex items-center gap-4">
                <div className="p-3 bg-blue-500/10 rounded-full text-blue-600">
                  <ShoppingBag size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{T.totalOrders}</p>
                  <h3 className="text-2xl font-bold">{stats.totalOrders}</h3>
                </div>
              </div>
              <div className="p-6 border rounded-xl bg-purple-500/5 flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-full text-purple-600">
                  <MessageSquare size={28} />
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">{T.reviews}</p>
                  <h3 className="text-2xl font-bold">{stats.reviewsCount}</h3>
                </div>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-muted-foreground flex flex-col items-center">
              <Activity className="w-16 h-16 mb-4 text-slate-300" />
              <p className="text-lg font-medium mb-1">{T.noCampaign}</p>
              <p className="text-sm mb-6">{T.noCampaignDesc}</p>
              <Link to="/admin/settings/campaign">
                <Button>Setup New Campaign</Button>
              </Link>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
