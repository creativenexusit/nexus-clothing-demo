import { useState, useEffect } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, Plus, ChevronLeft, ChevronRight, Eye, RefreshCw, Printer, FileSpreadsheet, Loader2, ShoppingCart, Package, Banknote } from 'lucide-react'
import { useGetAllOrdersQuery, useUpdateBulkOrderStatusMutation } from '@/features/admin/orders/adminOrdersApi'
import toast from 'react-hot-toast'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { useLanguage } from '@/components/LanguageProvider'
import { exportToPathaoCSV } from '@/utils/pathaoExport'
import { printOrders } from '@/utils/printOrders'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import PrintSizeSelectorModal from '@/components/admin/PrintSizeSelectorModal'
import { TableSkeleton, StatCardSkeleton } from '@/components/shared/Skeletons'

const STATUS_COLORS = {
  pending:          'bg-orange-500/10 text-orange-500 border-orange-500/20',
  confirmed:        'bg-blue-500/10 text-blue-500 border-blue-500/20',
  processing:       'bg-violet-500/10 text-violet-500 border-violet-500/20',
  shipped:          'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
  delivered:        'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  cancelled:        'bg-rose-500/10 text-rose-500 border-rose-500/20',
  return_requested: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  returned:         'bg-slate-500/10 text-slate-500 border-slate-500/20',
}

const PAYMENT_COLORS = {
  pending: 'bg-orange-500/10 text-orange-500',
  paid:    'bg-emerald-500/10 text-emerald-500',
  failed:  'bg-rose-500/10 text-rose-500',
  refunded:'bg-muted text-muted-foreground',
}

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

const STATUSES = ['', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'return_requested', 'returned']
const PAYMENT_STATUSES = ['', 'pending', 'paid', 'failed', 'refunded']

const getInitials = (name) => {
  if (!name) return 'GU'
  return name.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase()
}

export default function AdminOrders() {
  const { t, lang } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const [updateBulkStatus, { isLoading: isBulkUpdating }] = useUpdateBulkOrderStatusMutation()
  
  const initialStatus = searchParams.get('status') || ''
  const initialPaymentStatus = searchParams.get('paymentStatus') || ''
  const initialStartDate = searchParams.get('startDate') || ''
  const initialEndDate = searchParams.get('endDate') || ''
  const initialLimit = searchParams.get('limit') || '20'
  const initialSearch = searchParams.get('search') || ''

  const [search, setSearch]               = useState(initialSearch)
  const [searchInput, setSearchInput]     = useState(initialSearch)
  const [status, setStatus]               = useState(initialStatus)
  const [paymentStatus, setPaymentStatus] = useState(initialPaymentStatus)
  const [startDate, setStartDate]         = useState(initialStartDate)
  const [endDate, setEndDate]             = useState(initialEndDate)
  const [limit, setLimit]                 = useState(initialLimit)
  const [page, setPage]                   = useState(1)

  const [selectedOrders, setSelectedOrders] = useState([])
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)

  const { data: settingsData } = useGetSettingsQuery()
  const settings = settingsData?.data?.settings || {}

  // Sync state when URL params change
  useEffect(() => {
    setStatus(searchParams.get('status') || '')
    setPaymentStatus(searchParams.get('paymentStatus') || '')
    setStartDate(searchParams.get('startDate') || '')
    setEndDate(searchParams.get('endDate') || '')
    setLimit(searchParams.get('limit') || '20')
    const urlSearch = searchParams.get('search') || ''
    setSearch(urlSearch)
    setSearchInput(urlSearch)
  }, [searchParams])

  // Helper to update state and URL
  const updateFilter = (key, value) => {
    if (key === 'status') setStatus(value)
    if (key === 'paymentStatus') setPaymentStatus(value)
    if (key === 'startDate') setStartDate(value)
    if (key === 'endDate') setEndDate(value)
    if (key === 'limit') setLimit(value)
    if (key === 'search') {
      setSearch(value)
      setSearchInput(value)
    }
    setPage(1)
    
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev)
      if (value) newParams.set(key, value)
      else newParams.delete(key)
      return newParams
    })
  }

  const { data, isLoading, isFetching, refetch } = useGetAllOrdersQuery({
    search, status, paymentStatus, page, limit, startDate, endDate
  })

  const orders     = data?.data?.orders     || []
  const pagination = data?.data?.pagination || {}
  const stats      = data?.data?.stats      || { totalRevenue: 0, totalItems: 0 }

  const handleSearch = (e) => {
    e.preventDefault()
    updateFilter('search', searchInput)
  }

  // Checkbox Logic
  const handleSelectAll = (e) => {
    if (e.target.checked) {
      setSelectedOrders(orders.map(o => o._id))
    } else {
      setSelectedOrders([])
    }
  }

  const handleSelectRow = (id) => {
    setSelectedOrders(prev => 
      prev.includes(id) ? prev.filter(oId => oId !== id) : [...prev, id]
    )
  }

  // Action Logic
  const handleExportSelected = () => {
    const selectedData = orders.filter(o => selectedOrders.includes(o._id))
    exportToPathaoCSV(selectedData, settings)
  }

  const handlePrintSelected = (size) => {
    const selectedData = orders.filter(o => selectedOrders.includes(o._id))
    printOrders(selectedData, size, settings)
    setIsPrintModalOpen(false)
  }

  const handleBulkStatusChange = async (e) => {
    const newStatus = e.target.value
    if (!newStatus) return
    
    if (!confirm(`Are you sure you want to change ${selectedOrders.length} orders to '${newStatus}'?`)) {
      e.target.value = '' // reset
      return
    }

    try {
      await updateBulkStatus({ orderIds: selectedOrders, status: newStatus }).unwrap()
      toast.success(lang === 'bn' ? 'স্ট্যাটাস আপডেট হয়েছে' : 'Status updated successfully')
      setSelectedOrders([])
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status')
    }
  }

  // Derive allowed statuses for bulk action based on current tab
  const getAllowedStatuses = () => {
    if (status === 'pending') return ['confirmed', 'cancelled']
    if (status === 'confirmed') return ['processing', 'cancelled']
    if (status === 'processing') return ['shipped', 'cancelled']
    if (status === 'shipped') return ['delivered', 'cancelled']
    if (status === 'delivered') return ['return_requested', 'returned']
    return STATUSES.filter(s => s)
  }

  // Dynamic page title based on status
  const currentStatus = searchParams.get('status')
  const pageTitle = currentStatus 
    ? `${currentStatus.charAt(0).toUpperCase() + currentStatus.slice(1)} ${lang === 'bn' ? 'অর্ডার' : 'Orders'}`
    : t.admin.orders.title

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{pageTitle}</h1>
          <p className="text-muted-foreground mt-1">
            {pagination.total ? `${lang === 'bn' ? 'সর্বমোট' : 'Total'} ${pagination.total} ${lang === 'bn' ? 'টি অর্ডার' : 'orders'}` : t.admin.orders.subtitle}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={refetch} disabled={isFetching}>
            <RefreshCw size={14} className={isFetching ? 'animate-spin' : ''} />
          </Button>
          <Link to="/admin/orders/add">
            <Button size="sm" className="gap-2">
              <Plus size={16} /> {lang === 'bn' ? 'ম্যানুয়াল অর্ডার' : 'Manual Order'}
            </Button>
          </Link>
        </div>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {isLoading ? (
          <>
            <StatCardSkeleton />
            <StatCardSkeleton />
            <StatCardSkeleton />
          </>
        ) : (
          <>
            <Card className="border-border/40 bg-gradient-to-br from-primary/10 via-primary/5 to-transparent hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center shrink-0 shadow-inner">
                  <ShoppingCart size={20} className="text-primary drop-shadow-sm" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{lang === 'bn' ? 'মোট অর্ডার' : 'Total Orders'}</p>
                  <h3 className="text-2xl font-bold text-foreground mt-0.5">{pagination.total || 0}</h3>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-gradient-to-br from-indigo-500/10 via-indigo-500/5 to-transparent hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-indigo-500/20 flex items-center justify-center shrink-0 shadow-inner">
                  <Package size={20} className="text-indigo-600 drop-shadow-sm" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{lang === 'bn' ? 'বিক্রিত পণ্য' : 'Items Sold'}</p>
                  <h3 className="text-2xl font-bold text-foreground mt-0.5">{stats.totalItems || 0}</h3>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/40 bg-gradient-to-br from-emerald-500/10 via-emerald-500/5 to-transparent hover:shadow-md hover:-translate-y-0.5 transition-all duration-300">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0 shadow-inner">
                  <Banknote size={20} className="text-emerald-600 drop-shadow-sm" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{lang === 'bn' ? 'মোট রেভিনিউ' : 'Total Revenue'}</p>
                  <h3 className="text-2xl font-bold text-foreground mt-0.5">{formatCurrency(stats.totalRevenue || 0)}</h3>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-background border border-border/50 rounded-xl p-3 shadow-sm flex flex-col sm:flex-row flex-wrap gap-3 items-center justify-between">
        <form onSubmit={handleSearch} className="flex gap-2 w-full sm:w-auto flex-1 max-w-sm">
          <div className="relative flex-1">
            <Search size={15} className="absolute left-3 top-2.5 text-muted-foreground" />
            <Input
              placeholder={t.admin.orders.searchOrder}
              className="pl-9 h-9 bg-muted/20 border-border/50 focus-visible:ring-1"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <Button type="submit" size="sm" variant="secondary" className="h-9 px-4">{t.common.search || (lang === 'bn' ? 'খুঁজুন' : 'Search')}</Button>
        </form>

        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          <div className="flex items-center gap-2 bg-muted/20 border border-border/50 rounded-md p-0.5">
            <select
              value={status}
              onChange={(e) => updateFilter('status', e.target.value)}
              className="h-8 px-3 rounded text-sm bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer min-w-[130px]"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s} className="bg-background text-foreground">{s ? (t.admin.orders[s] || s) : (lang === 'bn' ? 'সব ধরনের' : 'All Statuses')}</option>
              ))}
            </select>
            <div className="w-px h-4 bg-border/50"></div>
            <select
              value={paymentStatus}
              onChange={(e) => updateFilter('paymentStatus', e.target.value)}
              className="h-8 px-3 rounded text-sm bg-transparent border-none focus:outline-none focus:ring-0 cursor-pointer min-w-[130px]"
            >
              {PAYMENT_STATUSES.map((s) => (
                <option key={s} value={s} className="bg-background text-foreground">{s ? (t.common[s] || s) : (lang === 'bn' ? 'সব পেমেন্ট' : 'All Payments')}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-muted/20 border border-border/50 rounded-md px-2 py-0.5">
            <input 
              type="date" 
              value={startDate} 
              onChange={(e) => updateFilter('startDate', e.target.value)}
              className="h-8 px-1 bg-transparent border-none text-xs text-muted-foreground focus:outline-none focus:ring-0 cursor-pointer"
            />
            <span className="text-muted-foreground/50 text-xs">-</span>
            <input 
              type="date" 
              value={endDate} 
              onChange={(e) => updateFilter('endDate', e.target.value)}
              className="h-8 px-1 bg-transparent border-none text-xs text-muted-foreground focus:outline-none focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2 ml-auto sm:ml-0">
            <span className="text-xs font-medium text-muted-foreground">{lang === 'bn' ? 'দেখান:' : 'Show:'}</span>
            <select
              value={limit}
              onChange={(e) => updateFilter('limit', e.target.value)}
              className="h-8 px-2 rounded-md border border-border/50 bg-background text-xs focus:outline-none focus:ring-1 focus:ring-primary cursor-pointer"
            >
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
              <option value="200">200</option>
            </select>
          </div>
        </div>
      </div>

      {/* Floating Bulk Action Bar */}
      {selectedOrders.length > 0 && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 bg-background/80 backdrop-blur-md border shadow-2xl rounded-full px-5 py-2.5 flex items-center gap-4 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="text-sm font-semibold text-primary whitespace-nowrap bg-primary/10 px-3 py-1 rounded-full border border-primary/20">
            {selectedOrders.length} {lang === 'bn' ? 'টি অর্ডার নির্বাচিত' : 'Selected'}
          </div>
          <div className="w-px h-6 bg-border"></div>
          <div className="flex items-center gap-2">
            <select
              onChange={handleBulkStatusChange}
              disabled={isBulkUpdating}
              className="h-9 px-3 rounded-full border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary w-[150px] font-medium shadow-sm hover:border-primary/50 transition-colors"
            >
              <option value="">{lang === 'bn' ? 'স্ট্যাটাস পরিবর্তন...' : 'Change Status...'}</option>
              {getAllowedStatuses().map((s) => (
                <option key={s} value={s}>{t.admin.orders[s] || s}</option>
              ))}
            </select>

            <Button variant="outline" size="sm" onClick={handleExportSelected} className="gap-2 rounded-full h-9 bg-background hover:bg-primary/5 hover:text-primary border-input shadow-sm transition-all">
              <FileSpreadsheet size={15} /> <span className="hidden sm:inline">{lang === 'bn' ? 'এক্সপোর্ট' : 'Export'}</span>
            </Button>
            <Button size="sm" onClick={() => setIsPrintModalOpen(true)} className="gap-2 rounded-full h-9 shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">
              {isBulkUpdating ? <Loader2 size={15} className="animate-spin" /> : <Printer size={15} />} 
              <span className="hidden sm:inline">{lang === 'bn' ? 'প্রিন্ট' : 'Print'}</span>
            </Button>
          </div>
        </div>
      )}

      {/* Orders Table */}
      <Card className="border-border/50 shadow-sm overflow-hidden">
        <Table>
          <TableHeader className="bg-muted/30 text-xs text-muted-foreground uppercase">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[50px] px-6">
                <input 
                  type="checkbox" 
                  className="rounded border-input text-primary focus:ring-primary w-4 h-4 cursor-pointer"
                  checked={orders.length > 0 && selectedOrders.length === orders.length}
                  onChange={handleSelectAll}
                />
              </TableHead>
              <TableHead className="font-semibold">{t.admin.orders.tableOrderId}</TableHead>
              <TableHead className="font-semibold">{t.admin.orders.tableCustomer}</TableHead>
              <TableHead className="font-semibold">{t.admin.orders.tableDate}</TableHead>
              <TableHead className="font-semibold text-right">{t.admin.orders.tableTotal}</TableHead>
              <TableHead className="font-semibold text-center">{t.admin.orders.tableStatus}</TableHead>
              <TableHead className="font-semibold text-center">{t.admin.orders.tablePayment}</TableHead>
              <TableHead className="font-semibold text-right">{t.admin.orders.tableAction}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={8} className="px-0 py-0">
                  <TableSkeleton rows={8} columns={8} />
                </TableCell>
              </TableRow>
            ) : orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="h-32 text-center text-muted-foreground">
                  {t.admin.orders.noOrders}
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order._id} data-state={selectedOrders.includes(order._id) ? "selected" : undefined} className="group">
                  <TableCell className="px-6">
                    <input 
                      type="checkbox"
                      className="rounded border-input text-primary focus:ring-primary w-4 h-4 cursor-pointer transition-transform group-hover:scale-110"
                      checked={selectedOrders.includes(order._id)}
                      onChange={() => handleSelectRow(order._id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div className="font-mono font-semibold text-primary/90 text-sm">#{order.orderNumber}</div>
                    <div className="text-[11px] text-muted-foreground mt-0.5 font-medium">{order.items?.length} {lang === 'bn' ? 'টি পণ্য' : 'items'}</div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs font-bold tracking-wider shadow-sm">
                        {getInitials(order.user?.name)}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-medium text-sm leading-tight">{order.user?.name || (lang === 'bn' ? 'গেস্ট' : 'Guest')}</span>
                        <span className="text-xs text-muted-foreground">{order.user?.phone}</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground text-xs font-medium">
                    {formatDate(order.createdAt)}
                  </TableCell>
                  <TableCell className="text-right font-semibold text-foreground/90">
                    {formatCurrency(order.totalAmount)}
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide border uppercase ${STATUS_COLORS[order.status] || ''}`}>
                      {order.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-semibold tracking-wide uppercase ${PAYMENT_COLORS[order.paymentStatus] || ''}`}>
                      {order.paymentStatus}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Link to={`/admin/orders/${order._id}`}>
                      <Button variant="ghost" size="icon" className="hover:bg-primary/10 hover:text-primary transition-colors" title={t.admin.orders.viewDetails}>
                        <Eye size={18} />
                      </Button>
                    </Link>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 border-t border-border/50">
              <p className="text-sm text-muted-foreground">
                {lang === 'bn' ? 'পৃষ্ঠা' : 'Page'} {pagination.page} / {pagination.pages}
              </p>
              <div className="flex gap-2">
                <Button
                  variant="outline" size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page <= 1}
                >
                  <ChevronLeft size={16} />
                </Button>
                <Button
                  variant="outline" size="sm"
                  onClick={() => setPage(p => p + 1)}
                  disabled={page >= pagination.pages}
                >
                  <ChevronRight size={16} />
                </Button>
              </div>
            </div>
          )}
      </Card>

      <PrintSizeSelectorModal 
        isOpen={isPrintModalOpen} 
        onClose={() => setIsPrintModalOpen(false)} 
        onConfirm={handlePrintSelected} 
      />
    </div>
  )
}
