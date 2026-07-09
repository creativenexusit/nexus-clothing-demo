import { useState } from 'react'
import { Link } from 'react-router-dom'
import { DollarSign, Eye, CheckCircle, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { useGetCodOrdersQuery, useMarkCodCollectedMutation } from '@/features/admin/delivery/adminDeliveryApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import toast from 'react-hot-toast'
import { useLanguage } from '@/components/LanguageProvider'

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

export default function AdminCodManagement() {
  const { t, lang } = useLanguage()
  const [statusFilter, setStatusFilter] = useState('delivered')
  const [page, setPage]                 = useState(1)

  const STATUS_FILTERS = [
    { label: lang === 'bn' ? 'ডেলিভারি (COD বাকি)' : 'Delivered (Pending COD)', value: 'delivered' },
    { label: lang === 'bn' ? 'সব COD' : 'All COD', value: 'all' },
  ]

  const { data, isLoading, isFetching, refetch } = useGetCodOrdersQuery({
    status: statusFilter, page, limit: 20,
  })

  const orders       = data?.data?.orders       || []
  const pagination   = data?.data?.pagination   || {}
  const totalPending = data?.data?.totalPendingCod || 0

  const [markCollected, { isLoading: isMarking }] = useMarkCodCollectedMutation()

  const handleCollect = async (id, orderNum) => {
    if (!window.confirm(lang === 'bn' ? `অর্ডার #${orderNum}ের COD সংগ্রহ করা হয়েছে হিসেবে চিহ্নিত করবেন?` : `Mark order #${orderNum} COD as collected?`)) return
    try {
      await markCollected(id).unwrap()
      toast.success(t.admin.cod.toastCollectSuccess)
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'আপডেট ব্যর্থ হয়েছে' : 'Update failed'))
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.admin.cod.title}</h1>
          <p className="text-muted-foreground mt-1">{t.admin.cod.subtitle}</p>
        </div>
        <Button variant="outline" size="sm" onClick={refetch} disabled={isFetching}>
          <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
        </Button>
      </div>

      {/* Summary Card */}
      <Card className="border-border/50 border-orange-500/20 bg-orange-500/5">
        <CardContent className="p-5 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-500/10 flex items-center justify-center">
            <DollarSign size={24} className="text-orange-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">{lang === 'bn' ? 'সর্বমোট অসংগ্রহিত COD' : 'Total Uncollected COD'}</p>
            <p className="text-3xl font-bold text-orange-500">{formatCurrency(totalPending)}</p>
            <p className="text-xs text-muted-foreground mt-0.5">{lang === 'bn' ? 'ডেলিভারি হওয়া অর্ডার থেকে নগদ সংগ্রহের অপেক্ষায়' : 'Pending cash collection from delivered orders'}</p>
          </div>
        </CardContent>
      </Card>

      {/* Filter */}
      <Card className="border-border/50">
        <CardContent className="p-4 flex flex-wrap gap-2">
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              onClick={() => { setStatusFilter(f.value); setPage(1) }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition-colors border ${
                statusFilter === f.value
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border text-muted-foreground hover:text-foreground hover:border-foreground'
              }`}
            >
              {f.label}
            </button>
          ))}
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 text-xs text-muted-foreground uppercase border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 text-left font-semibold">{t.admin.cod.tableOrder}</th>
                  <th className="px-6 py-4 text-left font-semibold">{t.admin.users.tableUser || (lang === 'bn' ? 'গ্রাহক' : 'Customer')}</th>
                  <th className="px-6 py-4 text-left font-semibold">{lang === 'bn' ? 'ডেলিভারি তারিখ' : 'Delivery Date'}</th>
                  <th className="px-6 py-4 text-right font-semibold">{lang === 'bn' ? 'COD পরিমাণ' : 'COD Amount'}</th>
                  <th className="px-6 py-4 text-center font-semibold">{lang === 'bn' ? 'পেমেন্ট' : 'Payment'}</th>
                  <th className="px-6 py-4 text-left font-semibold">{lang === 'bn' ? 'স্টাফ' : 'Staff'}</th>
                  <th className="px-6 py-4 text-right font-semibold">{t.admin.cod.tableAction}</th>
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
                      <CheckCircle size={32} className="mx-auto text-emerald-500 mb-3" />
                      <p className="text-muted-foreground text-sm">{lang === 'bn' ? 'সব COD অর্ডার সংগ্রহ সম্পন্ন হয়েছে!' : 'All COD orders collected!'}</p>
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <span className="font-mono font-semibold text-primary text-xs">
                          #{order.orderNumber}
                        </span>
                        <p className="text-xs text-muted-foreground mt-0.5 capitalize">{order.status}</p>
                      </td>
                      <td className="px-6 py-4">
                        <p className="font-medium">{order.user?.name || '—'}</p>
                        <p className="text-xs text-muted-foreground">{order.user?.phone}</p>
                      </td>
                      <td className="px-6 py-4 text-xs text-muted-foreground">
                        {formatDate(order.deliveredAt || order.createdAt)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-orange-500">
                        {formatCurrency(order.totalAmount)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <Badge
                          variant="outline"
                          className={order.paymentStatus === 'paid'
                            ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20'
                            : 'bg-orange-500/10 text-orange-500 border-orange-500/20'}
                        >
                          {order.paymentStatus === 'paid' ? (lang === 'bn' ? 'সংগ্রহীত' : 'Collected') : (lang === 'bn' ? 'বাকি' : 'Pending')}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {order.assignedStaff?.name || '—'}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          {order.paymentStatus !== 'paid' && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/10 text-xs"
                              onClick={() => handleCollect(order._id, order.orderNumber)}
                              disabled={isMarking}
                            >
                              <CheckCircle size={13} className="mr-1" />
                              {t.admin.cod.markCollected || (lang === 'bn' ? 'সংগ্রহ হয়েছে' : 'Collected')}
                            </Button>
                          )}
                          <Link to={`/admin/orders/${order._id}`}>
                            <Button variant="ghost" size="icon">
                              <Eye size={15} className="text-muted-foreground" />
                            </Button>
                          </Link>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">{lang === 'bn' ? 'পৃষ্ঠা' : 'Page'} {pagination.page} / {pagination.pages}</p>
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
