import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { useGetReturnedOrdersQuery, useProcessReturnMutation } from '@/features/admin/orders/adminOrdersApi'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatCurrency } from '@/utils/currencyFormatter'
import { formatDate } from '@/utils/dateFormatter'
import { useLanguage } from '@/components/LanguageProvider'

export default function AdminReturns() {
  const { t, lang } = useLanguage()
  const [page, setPage] = useState(1)
  const { data, isLoading, refetch } = useGetReturnedOrdersQuery({ page, limit: 10 })
  const [processReturn, { isLoading: isProcessing }] = useProcessReturnMutation()

  const handleProcess = async (id, status) => {
    const statusText = status === 'completed' ? (lang === 'bn' ? 'অনুমোদিত' : 'Approved') : (lang === 'bn' ? 'প্রত্যাখ্যাত' : 'Rejected')
    if (!window.confirm(lang === 'bn' ? `আপনি কি সত্যিই এই রিটার্নটি ${statusText} হিসেবে চিহ্নিত করতে চান?` : `Are you sure you want to mark this return as ${statusText}?`)) return
    try {
      await processReturn({ id, status }).unwrap()
      toast.success(lang === 'bn' ? `রিটার্ন ${statusText} হয়েছে` : `Return marked as ${statusText}`)
      refetch()
    } catch (err) {
      toast.error(t.admin.returns.toastError)
    }
  }

  if (isLoading) return <div className="animate-pulse">{t.admin.returns.loading}</div>

  const orders = data?.data?.orders || []
  const pagination = data?.data?.pagination || { pages: 1 }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">{t.admin.returns.title}</h2>
        <p className="text-muted-foreground">{t.admin.returns.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t.admin.returns.cardTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted text-muted-foreground">
                <tr>
                  <th className="px-4 py-3 font-medium">{t.admin.returns.tableOrder}</th>
                  <th className="px-4 py-3 font-medium">{t.admin.returns.tableCustomer}</th>
                  <th className="px-4 py-3 font-medium">{t.admin.returns.tableAmount}</th>
                  <th className="px-4 py-3 font-medium">{t.admin.returns.tableDate}</th>
                  <th className="px-4 py-3 font-medium">{t.admin.returns.tableReason}</th>
                  <th className="px-4 py-3 font-medium text-center">{t.admin.returns.tableStatus}</th>
                  <th className="px-4 py-3 font-medium text-right">{t.admin.returns.tableAction}</th>
                </tr>
              </thead>
              <tbody>
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="text-center py-6 text-muted-foreground">
                      {t.admin.returns.noReturns}
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order._id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3 font-medium">#{order.orderNumber}</td>
                      <td className="px-4 py-3">{order.user?.name || (lang === 'bn' ? 'গেস্ট' : 'Guest')}</td>
                      <td className="px-4 py-3">{formatCurrency(order.totalAmount)}</td>
                      <td className="px-4 py-3">{formatDate(order.returnRequest?.requestedAt)}</td>
                      <td className="px-4 py-3 max-w-[200px] truncate" title={order.returnRequest?.reason}>
                        {order.returnRequest?.reason || t.admin.returns.noReason}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <Badge variant={
                          order.returnRequest?.status === 'completed' ? 'success' :
                          order.returnRequest?.status === 'rejected' ? 'destructive' : 'secondary'
                        }>
                          {order.returnRequest?.status?.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {order.returnRequest?.status === 'pending' && (
                          <div className="flex justify-end gap-2">
                            <Button size="sm" variant="outline" className="text-red-600 hover:text-red-700" onClick={() => handleProcess(order._id, 'rejected')} disabled={isProcessing}>
                              {t.admin.returns.btnReject || (lang === 'bn' ? 'প্রত্যাখ্যান করুন' : 'Reject')}
                            </Button>
                            <Button size="sm" onClick={() => handleProcess(order._id, 'completed')} disabled={isProcessing}>
                              {t.admin.returns.btnApprove}
                            </Button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          
          {pagination.pages > 1 && (
            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" disabled={page === 1} onClick={() => setPage(p => p - 1)}>{t.common.previous || 'আগেরটি'}</Button>
              <Button variant="outline" disabled={page === pagination.pages} onClick={() => setPage(p => p + 1)}>{t.common.next || 'পরেরটি'}</Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
