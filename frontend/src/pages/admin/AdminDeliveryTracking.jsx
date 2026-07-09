import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Package, RefreshCw, Eye, ChevronLeft, ChevronRight } from 'lucide-react'
import { useGetTrackingOrdersQuery } from '@/features/admin/delivery/adminDeliveryApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

const COURIER_COLORS = {
  pathao:    'bg-rose-500/10 text-rose-500',
  redx:      'bg-orange-500/10 text-orange-500',
  steadfast: 'bg-blue-500/10 text-blue-500',
  manual:    'bg-emerald-500/10 text-emerald-500',
}

export default function AdminDeliveryTracking() {
  const [courier, setCourier] = useState('')
  const [page, setPage]       = useState(1)

  const { data, isLoading, isFetching, refetch } = useGetTrackingOrdersQuery({ courier, page, limit: 20 })
  const orders     = data?.data?.orders     || []
  const pagination = data?.data?.pagination || {}

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Delivery Tracking</h1>
          <p className="text-muted-foreground mt-1">
            {pagination.total ? `${pagination.total} orders in transit` : 'Orders currently shipped and en route'}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={refetch} disabled={isFetching}>
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
        </Button>
      </div>

      {/* Filter */}
      <Card className="border-border/50">
        <CardContent className="p-4 flex flex-wrap gap-3 items-center">
          <select
            value={courier}
            onChange={(e) => { setCourier(e.target.value); setPage(1) }}
            className="h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          >
            <option value="">All Couriers</option>
            <option value="pathao">Pathao</option>
            <option value="redx">RedX</option>
            <option value="steadfast">Steadfast</option>
            <option value="manual">Manual</option>
          </select>
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-xs text-muted-foreground uppercase border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">Order</th>
                  <th className="px-6 py-4 text-left font-semibold">Customer</th>
                  <th className="px-6 py-4 text-left font-semibold">Courier</th>
                  <th className="px-6 py-4 text-left font-semibold">Tracking ID</th>
                  <th className="px-6 py-4 text-left font-semibold">Shipped At</th>
                  <th className="px-6 py-4 text-left font-semibold">Assigned Staff</th>
                  <th className="px-6 py-4 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {isLoading ? (
                  Array.from({ length: 8 }).map((_, i) => (
                    <tr key={i}>
                      <td colSpan={7} className="px-6 py-4">
                        <div className="animate-pulse h-4 bg-muted rounded w-full" />
                      </td>
                    </tr>
                  ))
                ) : orders.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-16 text-center">
                      <Package size={32} className="mx-auto text-muted-foreground mb-3" />
                      <p className="text-muted-foreground text-sm">No orders currently in transit.</p>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-primary text-xs">
                          #{order.orderNumber}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{order.user?.name || '—'}</p>
                        <p className="text-xs text-muted-foreground">{order.user?.phone}</p>
                      </td>
                      <td className="px-6 py-4">
                        {order.courierPartner ? (
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium capitalize ${COURIER_COLORS[order.courierPartner] || 'bg-muted text-muted-foreground'}`}>
                            {order.courierPartner}
                          </span>
                        ) : '—'}
                      </td>
                      <td className="px-6 py-4">
                        {order.trackingId ? (
                          <span className="font-mono text-xs bg-muted px-2 py-1 rounded">{order.trackingId}</span>
                        ) : (
                          <span className="text-muted-foreground text-xs italic">Not set</span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-xs text-muted-foreground">
                        {formatDate(order.shippedAt)}
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {order.assignedStaff?.name || '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link to={`/admin/orders/${order._id}`}>
                          <Button variant="ghost" size="icon" title="View Order">
                            <Eye size={16} className="text-muted-foreground" />
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                Page {pagination.page} of {pagination.pages}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
                  <ChevronLeft size={16} />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setPage(p => p + 1)} disabled={page >= pagination.pages}>
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
