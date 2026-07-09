import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search, Download, TrendingUp, TrendingDown, DollarSign, BarChart2, RefreshCw, Package, FileText, ArrowUpRight, ArrowDownRight, Plus, Truck, History } from 'lucide-react'
import {
  useGetPLReportQuery,
  useGetExpensesQuery,
  useAddExpenseMutation,
  useGetBatchHistoryQuery,
  useAddBatchMutation,
  useGetProductFinancialsQuery,
} from '@/features/admin/accounting/adminAccountingApi'
import {
  useGetAdminProductsQuery,
} from '@/features/admin/products/adminProductsApi'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import toast from 'react-hot-toast'
import { useLanguage } from '@/components/LanguageProvider'

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

const EXPENSE_TYPES = ['salary', 'rent', 'utilities', 'marketing', 'packaging', 'logistics', 'other']

const getTabs = (lang, t) => [
  t.admin.accounting.tabs.pl,
  t.admin.accounting.tabs.expenses,
  t.admin.accounting.tabs.batches,
  t.admin.accounting.tabs.financials
]

function PLCard({ label, value, positive, trend, icon: Icon }) {
  const isPos = positive !== undefined ? positive : value >= 0
  return (
    <Card className="border-border/50 hover:shadow-md transition-all duration-300 group overflow-hidden relative">
      <div className={`absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 rounded-full opacity-[0.03] group-hover:opacity-[0.05] transition-opacity ${isPos ? 'bg-emerald-500' : 'bg-rose-500'}`} />
      <CardContent className="p-5">
        <div className="flex justify-between items-start mb-4">
          <div className={`p-2 rounded-lg ${isPos ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
            {Icon ? <Icon size={18} /> : <DollarSign size={18} />}
          </div>
          {trend && (
            <Badge variant="outline" className={`text-[10px] gap-1 py-0 px-1.5 border-transparent font-bold ${trend > 0 ? 'bg-emerald-500/10 text-emerald-600' : 'bg-rose-500/10 text-rose-600'}`}>
              {trend > 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
              {Math.abs(trend)}%
            </Badge>
          )}
        </div>
        <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">{label}</p>
        <p className={`text-2xl font-black mt-1 tracking-tight ${
          positive === undefined ? '' : isPos ? 'text-emerald-500' : 'text-rose-500'
        }`}>
          {formatCurrency(value)}
        </p>
      </CardContent>
    </Card>
  )
}

const getTabMap = (lang, t) => ({
  expenses: t.admin.accounting.tabs.expenses,
  batches: t.admin.accounting.tabs.batches,
  financials: t.admin.accounting.tabs.financials,
})

export default function AdminAccounting() {
  const { t, lang } = useLanguage()
  const TABS = getTabs(lang, t)
  const TAB_MAP = getTabMap(lang, t)
  const defaultTab = t.admin.accounting.tabs.pl

  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(TAB_MAP[tabParam] || defaultTab)
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate]     = useState('')

  // Sync tab from URL params when the component mounts or URL changes
  useEffect(() => {
    if (tabParam && TAB_MAP[tabParam]) {
      setActiveTab(TAB_MAP[tabParam])
    } else if (!tabParam) {
      setActiveTab(defaultTab)
    }
  }, [tabParam, TAB_MAP, defaultTab])

  const handleTabChange = (tab) => {
    setActiveTab(tab)
    const reverseMap = Object.fromEntries(Object.entries(TAB_MAP).map(([k, v]) => [v, k]))
    const paramKey = reverseMap[tab]
    if (paramKey) {
      setSearchParams({ tab: paramKey })
    } else {
      setSearchParams({})
    }
  }

  const { data: plData, isLoading: plLoading, refetch: refetchPL } = useGetPLReportQuery(
    startDate && endDate ? { startDate, endDate } : {}
  )
  const { data: expensesData, isLoading: expLoading } = useGetExpensesQuery()
  const { data: batchData, isLoading: batchLoading }   = useGetBatchHistoryQuery({})
  const { data: financialsData, isLoading: finLoading } = useGetProductFinancialsQuery()
  const { data: productsData } = useGetAdminProductsQuery({ limit: 1000 })

  const pl        = plData?.data || {}
  const expenses  = expensesData?.data?.expenses || []
  const batches   = batchData?.data?.batches || []
  const financials = financialsData?.data?.products || []
  const productsList = productsData?.data?.products || []

  // Add Expense Form
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [expForm, setExpForm] = useState({ type: 'salary', title: '', amount: '', description: '', date: '' })
  const [addExpense, { isLoading: addingExp }] = useAddExpenseMutation()

  // Add Batch Form
  const [showBatchForm, setShowBatchForm] = useState(false)
  const [batchForm, setBatchForm] = useState({ 
    product: '', supplier: '', purchasedQty: '', costPerUnit: '', 
    purchaseDate: new Date().toISOString().split('T')[0], notes: '', invoiceRef: '' 
  })
  const [addBatch, { isLoading: addingBatch }] = useAddBatchMutation()

  const handleAddBatch = async (e) => {
    e.preventDefault()
    if (!batchForm.product) return toast.error('Please select a product')
    try {
      await addBatch(batchForm).unwrap()
      toast.success(t.admin.accounting.toastBatchSuccess)
      setBatchForm({ 
        product: '', supplier: '', purchasedQty: '', costPerUnit: '', 
        purchaseDate: new Date().toISOString().split('T')[0], notes: '', invoiceRef: '' 
      })
      setShowBatchForm(false)
    } catch (err) {
      toast.error(err?.data?.message || t.admin.accounting.toastBatchError)
    }
  }

  const handleAddExpense = async (e) => {
    e.preventDefault()
    try {
      await addExpense(expForm).unwrap()
      toast.success(t.admin.accounting.toastExpenseSuccess)
      setExpForm({ type: 'salary', title: '', amount: '', description: '', date: '' })
      setShowExpenseForm(false)
    } catch (err) {
      toast.error(err?.data?.message || t.admin.accounting.toastExpenseError)
    }
  }

  const [finSearch, setFinSearch] = useState('')

  const handleExportCSV = (type) => {
    let headers = []
    let rows = []
    let filename = ''

    if (type === 'expenses') {
      headers = ['Type', 'Title', 'Amount', 'Date', 'Description', 'Recorded By']
      rows = expenses.map(e => [e.type, e.title, e.amount, formatDate(e.date), e.description, e.createdBy?.name])
      filename = `Expenses_Report_${new Date().toISOString().split('T')[0]}.csv`
    } else if (type === 'financials') {
      headers = ['Product', 'Sold Qty', 'Revenue', 'COGS', 'Profit', 'Current Stock']
      rows = financials.map(f => [f.productName, f.soldQty, f.revenue, f.cogs, f.profit, f.currentStock])
      filename = `Product_Financials_${new Date().toISOString().split('T')[0]}.csv`
    }

    const csvContent = [headers.join(','), ...rows.map(r => r.map(c => `"${String(c || '').replace(/"/g, '""')}"`).join(','))].join('\n')
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
  }

  const CHART_COLORS = ['#4f46e5', '#10b981', '#f59e0b', '#ef4444', '#06b6d4', '#8b5cf6', '#ec4899']

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">{t.admin.accounting.title}</h1>
        <p className="text-muted-foreground mt-1">{t.admin.accounting.subtitle}</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border/50 overflow-x-auto">
        {TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => handleTabChange(tab)}
            className={`px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
              activeTab === tab
                ? 'border-primary text-foreground'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* P&L Report */}
      {activeTab === t.admin.accounting.tabs.pl && (
        <div className="space-y-6">
          {/* Date Filter */}
          <Card className="border-border/50 bg-muted/5">
            <CardContent className="p-4 flex flex-wrap gap-3 items-end">
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-muted-foreground uppercase">{t.admin.accounting.startDate}</Label>
                <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="w-40 h-9 bg-background" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-bold text-muted-foreground uppercase">{t.admin.accounting.endDate}</Label>
                <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="w-40 h-9 bg-background" />
              </div>
              <Button onClick={refetchPL} variant="secondary" size="sm" className="gap-2 h-9">
                <RefreshCw size={14} className={plLoading ? 'animate-spin' : ''} /> {t.admin.accounting.apply}
              </Button>
              {(startDate || endDate) && (
                <Button onClick={() => { setStartDate(''); setEndDate('') }} variant="ghost" size="sm" className="h-9">
                {t.admin.accounting.clear}
                </Button>
              )}
              <div className="ml-auto">
                <Button onClick={() => handleExportCSV('expenses')} variant="outline" size="sm" className="gap-2 h-9">
                  <Download size={14} /> Report
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* KPI Cards */}
          {plLoading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i} className="border-border/50">
                  <CardContent className="p-5">
                    <div className="animate-pulse space-y-2">
                      <div className="h-3 bg-muted rounded w-1/2" />
                      <div className="h-7 bg-muted rounded w-3/4" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              <PLCard label={t.admin.accounting.plCards.revenue} value={pl.revenue} positive icon={TrendingUp} trend={12} />
              <PLCard label={t.admin.accounting.plCards.delivery} value={pl.deliveryIncome} positive icon={Truck} trend={5} />
              <PLCard label={t.admin.accounting.plCards.discounts} value={pl.discounts} icon={DollarSign} />
              <PLCard label={t.admin.accounting.plCards.cogs} value={pl.cogs} icon={Package} />
              <PLCard label={t.admin.accounting.plCards.gross} value={pl.grossProfit} positive={pl.grossProfit >= 0} icon={BarChart2} trend={pl.grossProfit > 0 ? 8 : -3} />
              <PLCard label={t.admin.accounting.plCards.net} value={pl.netProfit} positive={pl.netProfit >= 0} icon={DollarSign} trend={pl.netProfit > 0 ? 15 : -5} />
            </div>
          )}

          {/* Charts Row */}
          {!plLoading && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2 border-border/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <BarChart2 size={16} /> Financial Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Revenue', value: pl.revenue },
                      { name: 'Gross Profit', value: pl.grossProfit },
                      { name: 'Net Profit', value: pl.netProfit },
                      { name: 'Expenses', value: pl.totalExpenses },
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        formatter={(value) => formatCurrency(value)}
                      />
                      <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                        { [0,1,2,3].map((_, i) => <Cell key={i} fill={CHART_COLORS[i]} />) }
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-border/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingDown size={16} className="text-rose-500" /> Expense Allocation
                  </CardTitle>
                </CardHeader>
                <CardContent className="h-[300px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={Object.entries(pl.expenses || {}).map(([name, value]) => ({ name, value }))}
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {Object.entries(pl.expenses || {}).map((_, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        formatter={(value) => formatCurrency(value)}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Expense Breakdown */}
          {!plLoading && pl.expenses && Object.keys(pl.expenses).length > 0 && (
            <Card className="border-border/50">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingDown size={16} className="text-rose-500" /> {t.admin.accounting.expenseBreakdown}
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <div className="space-y-2">
                  {Object.entries(pl.expenses).map(([type, amount]) => (
                    <div key={type} className="flex justify-between items-center py-2 border-b border-border/50 last:border-0">
                      <span className="capitalize text-sm font-medium">{type}</span>
                      <span className="text-sm text-rose-500 font-semibold">{formatCurrency(amount)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-2 font-bold">
                    <span>{t.admin.accounting.totalExpenses}</span>
                    <span className="text-rose-500">{formatCurrency(pl.totalExpenses)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Expenses Tab */}
      {activeTab === t.admin.accounting.tabs.expenses && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <FileText size={18} className="text-primary" /> Detailed Expenses
            </h2>
            <div className="flex gap-2">
              <Button onClick={() => handleExportCSV('expenses')} variant="outline" size="sm" className="gap-2">
                <Download size={14} /> Export CSV
              </Button>
              <Button onClick={() => setShowExpenseForm(!showExpenseForm)} size="sm" className="gap-2">
                <Plus size={16} /> {t.admin.accounting.addExpense}
              </Button>
            </div>
          </div>

          {showExpenseForm && (
            <Card className="border-border/50 border-primary/30">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-base">{t.admin.accounting.newExpense}</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <form onSubmit={handleAddExpense} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t.admin.accounting.type}</Label>
                    <select
                      value={expForm.type}
                      onChange={(e) => setExpForm({ ...expForm, type: e.target.value })}
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring capitalize"
                    >
                      {EXPENSE_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t.admin.accounting.expenseTitle}</Label>
                    <Input
                      required
                      placeholder={t.admin.accounting.expenseTitlePh}
                      value={expForm.title}
                      onChange={(e) => setExpForm({ ...expForm, title: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t.admin.accounting.amount}</Label>
                    <Input
                      type="number" required min="1"
                      value={expForm.amount}
                      onChange={(e) => setExpForm({ ...expForm, amount: e.target.value })}
                      placeholder={t.admin.accounting.amountPh}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t.admin.accounting.date}</Label>
                    <Input
                      type="date" required
                      value={expForm.date}
                      onChange={(e) => setExpForm({ ...expForm, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">{t.admin.accounting.description}</Label>
                    <Input
                      value={expForm.description}
                      onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                      placeholder={t.admin.accounting.descriptionPh}
                    />
                  </div>
                  <div className="sm:col-span-2 flex gap-2 justify-end">
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowExpenseForm(false)}>{t.admin.accounting.cancel}</Button>
                    <Button type="submit" size="sm" disabled={addingExp}>
                      {addingExp ? t.admin.accounting.saving : t.admin.accounting.saveExpense}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/50">
            <CardContent className="p-0">
              {expLoading ? (
                <div className="p-6 animate-pulse space-y-3">
                  {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-4 bg-muted rounded w-full" />)}
                </div>
              ) : expenses.length === 0 ? (
                <p className="p-6 text-muted-foreground text-sm">{t.admin.accounting.noExpenses}</p>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-muted/30 text-xs text-muted-foreground uppercase">
                    <tr>
                      <th className="px-6 py-3 text-left">{t.admin.accounting.tableType}</th>
                      <th className="px-6 py-3 text-left">{t.admin.accounting.tableDesc}</th>
                      <th className="px-6 py-3 text-left">{t.admin.accounting.tableDate}</th>
                      <th className="px-6 py-3 text-right">{t.admin.accounting.tableAmount}</th>
                      <th className="px-6 py-3 text-left">{t.admin.accounting.tableRecordedBy}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {expenses.map((exp) => (
                      <tr key={exp._id} className="hover:bg-muted/20">
                        <td className="px-6 py-3">
                          <Badge variant="secondary" className="capitalize">{exp.type}</Badge>
                        </td>
                        <td className="px-6 py-3 text-muted-foreground">{exp.description || '—'}</td>
                        <td className="px-6 py-3 text-muted-foreground">{formatDate(exp.date)}</td>
                        <td className="px-6 py-3 text-right font-semibold text-rose-500">{formatCurrency(exp.amount)}</td>
                        <td className="px-6 py-3 text-muted-foreground">{exp.createdBy?.name || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Batch History Tab */}
      {activeTab === t.admin.accounting.tabs.batches && (
        <div className="space-y-6">
          <div className="flex justify-end">
            <Button onClick={() => setShowBatchForm(!showBatchForm)} size="sm" className="gap-2">
              <Plus size={16} /> {t.admin.accounting.addBatch}
            </Button>
          </div>

          {showBatchForm && (
            <Card className="border-border/50 border-primary/30">
              <CardHeader className="border-b border-border/50 pb-4">
                <CardTitle className="text-base">{t.admin.accounting.batchFormTitle}</CardTitle>
              </CardHeader>
              <CardContent className="p-4">
                <form onSubmit={handleAddBatch} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.productLabel}</Label>
                    <select
                      required
                      value={batchForm.product}
                      onChange={(e) => setBatchForm({ ...batchForm, product: e.target.value })}
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    >
                      <option value="">Choose product...</option>
                      {productsList.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.supplierLabel}</Label>
                    <Input
                      value={batchForm.supplier}
                      onChange={(e) => setBatchForm({ ...batchForm, supplier: e.target.value })}
                      placeholder="e.g. Supplier Name"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.qtyLabel}</Label>
                    <Input
                      type="number" required min="1"
                      value={batchForm.purchasedQty}
                      onChange={(e) => setBatchForm({ ...batchForm, purchasedQty: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.costLabel}</Label>
                    <Input
                      type="number" required min="0"
                      value={batchForm.costPerUnit}
                      onChange={(e) => setBatchForm({ ...batchForm, costPerUnit: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.dateLabel}</Label>
                    <Input
                      type="date" required
                      value={batchForm.purchaseDate}
                      onChange={(e) => setBatchForm({ ...batchForm, purchaseDate: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.invoiceLabel}</Label>
                    <Input
                      value={batchForm.invoiceRef}
                      onChange={(e) => setBatchForm({ ...batchForm, invoiceRef: e.target.value })}
                      placeholder="e.g. INV-12345"
                      className="h-9"
                    />
                  </div>
                  <div className="space-y-1.5 lg:col-span-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{t.admin.accounting.notesLabel}</Label>
                    <Input
                      value={batchForm.notes}
                      onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })}
                      className="h-9"
                    />
                  </div>
                  <div className="lg:col-span-3 flex gap-2 justify-end pt-2">
                    <Button type="button" variant="outline" size="sm" onClick={() => setShowBatchForm(false)}>{t.admin.accounting.cancel}</Button>
                    <Button type="submit" size="sm" disabled={addingBatch}>
                      {addingBatch ? t.admin.accounting.savingBatch : t.admin.accounting.saveBatch}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}

          <Card className="border-border/50 overflow-hidden">
            <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
              <CardTitle className="text-base flex items-center gap-2">
                <History size={18} className="text-primary" /> {t.admin.accounting.batchTitle}
              </CardTitle>
              <CardDescription>{t.admin.accounting.batchDesc}</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
            {batchLoading ? (
              <div className="p-6 animate-pulse space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-4 bg-muted rounded w-full" />)}
              </div>
            ) : batches.length === 0 ? (
              <p className="p-6 text-muted-foreground text-sm">{t.admin.accounting.noBatches}</p>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-muted/30 text-xs text-muted-foreground uppercase">
                  <tr>
                    <th className="px-6 py-3 text-left">{t.admin.accounting.tableProduct}</th>
                    <th className="px-6 py-3 text-right">{t.admin.accounting.tableQty}</th>
                    <th className="px-6 py-3 text-right">{t.admin.accounting.tableCost}</th>
                    <th className="px-6 py-3 text-right">{t.admin.accounting.tableTotalCost}</th>
                    <th className="px-6 py-3 text-left">{t.admin.accounting.tablePurchaseDate}</th>
                    <th className="px-6 py-3 text-left">{t.admin.accounting.tableRecordedBy}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {batches.map((b) => (
                    <tr key={b._id} className="hover:bg-muted/20">
                      <td className="px-6 py-3 font-medium">{b.product?.name || '—'}</td>
                      <td className="px-6 py-3 text-right">{b.quantity}</td>
                      <td className="px-6 py-3 text-right">{formatCurrency(b.costPerUnit)}</td>
                      <td className="px-6 py-3 text-right font-semibold">{formatCurrency((b.quantity || 0) * (b.costPerUnit || 0))}</td>
                      <td className="px-6 py-3 text-muted-foreground">{formatDate(b.purchaseDate)}</td>
                      <td className="px-6 py-3 text-muted-foreground">{b.createdBy?.name || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>
      </div>
    )}

      {/* Product Financials Tab */}
      {activeTab === t.admin.accounting.tabs.financials && (
        <Card className="border-border/50">
          <CardHeader className="border-b border-border/50 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <BarChart2 size={18} className="text-primary" /> {t.admin.accounting.finTitle}
              </CardTitle>
              <CardDescription>{t.admin.accounting.finDesc}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-full md:w-64">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-9 h-9"
                  value={finSearch}
                  onChange={(e) => setFinSearch(e.target.value)}
                />
              </div>
              <Button onClick={() => handleExportCSV('financials')} variant="outline" size="sm" className="gap-2 h-9">
                <Download size={14} /> Export
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            {finLoading ? (
              <div className="p-6 animate-pulse space-y-3">
                {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-4 bg-muted rounded w-full" />)}
              </div>
            ) : financials.length === 0 ? (
              <p className="p-6 text-muted-foreground text-sm">{t.admin.accounting.noFin}</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/30 text-xs text-muted-foreground uppercase">
                    <tr>
                      <th className="px-6 py-3 text-left">{t.admin.accounting.tableProduct}</th>
                      <th className="px-6 py-3 text-right">{t.admin.accounting.tableSold}</th>
                      <th className="px-6 py-3 text-right">{t.admin.accounting.tableRevenue}</th>
                      <th className="px-6 py-3 text-right">{t.admin.accounting.tableCogs}</th>
                      <th className="px-6 py-3 text-right">{t.admin.accounting.tableProfit}</th>
                      <th className="px-6 py-3 text-right">{t.admin.accounting.tableStock}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/50">
                    {financials
                      .filter(p => p.productName?.toLowerCase().includes(finSearch.toLowerCase()))
                      .map((p, i) => (
                      <tr key={p._id || i} className="hover:bg-muted/20">
                        <td className="px-6 py-3 font-medium">{p.productName || '—'}</td>
                        <td className="px-6 py-3 text-right">{p.soldQty || 0}</td>
                        <td className="px-6 py-3 text-right text-emerald-500 font-semibold">{formatCurrency(p.revenue)}</td>
                        <td className="px-6 py-3 text-right text-muted-foreground">{formatCurrency(p.cogs)}</td>
                        <td className={`px-6 py-3 text-right font-semibold ${(p.profit || 0) >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                          {formatCurrency(p.profit)}
                        </td>
                        <td className="px-6 py-3 text-right">
                          <Badge variant={p.currentStock <= 5 ? 'destructive' : 'secondary'}>
                            {p.currentStock || 0}
                          </Badge>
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
