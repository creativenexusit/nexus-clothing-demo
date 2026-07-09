import React, { useState, useMemo } from 'react'
import { 
  Package, Search, ChevronDown, ChevronUp, 
  Download, Filter, AlertTriangle, TrendingUp, 
  DollarSign, BarChart3, ArrowRight, History, 
  PlusCircle, MinusCircle, RefreshCcw, User
} from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import toast from 'react-hot-toast'
import { 
  useGetAdminProductsQuery, 
  useUpdateStockMutation,
  useGetStockLogsQuery
} from '@/features/admin/products/adminProductsApi'
import { cn } from '@/lib/utils'
import { formatDate } from '@/utils/dateFormatter'

export default function AdminInventory() {
  const [activeTab, setActiveTab] = useState('inventory')
  const [searchTerm, setSearchTerm] = useState('')
  const { data: productsData, isLoading, isFetching } = useGetAdminProductsQuery({ search: searchTerm, limit: 100 })
  const { data: logsData, isLoading: isLoadingLogs } = useGetStockLogsQuery({ limit: 50 }, { skip: activeTab !== 'history' })
  const [updateStock, { isLoading: isUpdating }] = useUpdateStockMutation()

  const [expandedRows, setExpandedRows] = useState({})
  const [stockInputs, setStockInputs] = useState({})
  const [stockReasons, setStockReasons] = useState({})

  const products = productsData?.data?.products || []
  const logs = logsData?.data?.logs || []

  const stats = useMemo(() => {
    let totalValue = 0
    let lowStockCount = 0
    let outOfStockCount = 0
    let totalItems = 0

    products.forEach(p => {
      const pStock = p.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0
      totalItems += pStock
      totalValue += pStock * (p.purchaseCost || 0)
      
      if (pStock === 0) outOfStockCount++
      else if (pStock < 10) lowStockCount++
    })

    return { totalValue, lowStockCount, outOfStockCount, totalItems }
  }, [products])

  const handleStockInputChange = (productId, variantId, value) => {
    setStockInputs(prev => ({ ...prev, [`${productId}-${variantId}`]: value }))
  }

  const handleReasonChange = (productId, variantId, value) => {
    setStockReasons(prev => ({ ...prev, [`${productId}-${variantId}`]: value }))
  }

  const handleSaveStock = async (productId, variantId, currentStock) => {
    const key = `${productId}-${variantId}`
    const inputValue = stockInputs[key]
    const reason = stockReasons[key] || 'manual_adjustment'
    
    if (inputValue === undefined || inputValue === '') return
    const newTotalStock = parseInt(inputValue, 10)
    if (isNaN(newTotalStock) || newTotalStock < 0) return toast.error("Invalid stock")

    const stockChange = newTotalStock - currentStock
    if (stockChange === 0) return

    try {
      await updateStock({ id: productId, variantId, stockChange, reason }).unwrap()
      toast.success("Stock updated & logged")
      setStockInputs(prev => {
        const next = { ...prev }; delete next[key]; return next
      })
    } catch (error) {
      toast.error("Update failed")
    }
  }

  const exportInventory = () => {
    const headers = ['Product', 'Brand', 'Variant', 'Cost', 'Stock', 'Value']
    const rows = products.flatMap(p => p.variants?.map(v => [p.name, p.brand?.name || 'No Brand', `${v.size}/${v.color}`, p.purchaseCost, v.stock, (v.stock * p.purchaseCost).toFixed(2)]) || [])
    const csv = [headers, ...rows].map(e => e.join(",")).join("\n")
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = `inventory-${new Date().toISOString().split('T')[0]}.csv`; a.click()
  }

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">ERP Inventory System</h1>
          <p className="text-muted-foreground mt-1">Professional stock management with audit trail.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" onClick={exportInventory} className="gap-2">
            <Download size={16} /> Export CSV
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-none shadow-sm bg-blue-50/50 dark:bg-blue-500/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-blue-500 rounded-xl text-white"><DollarSign size={20} /></div>
            <div><p className="text-[10px] text-muted-foreground font-bold uppercase">Asset Value</p><h3 className="text-xl font-bold">৳{stats.totalValue.toLocaleString()}</h3></div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-amber-50/50 dark:bg-amber-500/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-amber-500 rounded-xl text-white"><AlertTriangle size={20} /></div>
            <div><p className="text-[10px] text-muted-foreground font-bold uppercase">Low Stock</p><h3 className="text-xl font-bold text-amber-600">{stats.lowStockCount} Items</h3></div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-emerald-50/50 dark:bg-emerald-500/5">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-emerald-500 rounded-xl text-white"><BarChart3 size={20} /></div>
            <div><p className="text-[10px] text-muted-foreground font-bold uppercase">Total Units</p><h3 className="text-xl font-bold">{stats.totalItems}</h3></div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-slate-50 dark:bg-slate-800/50">
          <CardContent className="p-4 flex items-center gap-4">
            <div className="p-3 bg-slate-800 rounded-xl text-white"><History size={20} /></div>
            <div><p className="text-[10px] text-muted-foreground font-bold uppercase">Last Activity</p><h3 className="text-sm font-bold truncate">{logs[0]?.reason.replace('_', ' ') || 'No Logs'}</h3></div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="inventory" className="w-full" onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-2 mb-8 p-1 bg-muted/50 rounded-xl max-w-md">
          <TabsTrigger value="inventory" className="rounded-lg font-bold">Stock List</TabsTrigger>
          <TabsTrigger value="history" className="rounded-lg font-bold">Audit Trail (History)</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="space-y-6">
          <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
            <CardHeader>
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <CardTitle>Inventory Audit</CardTitle>
                <div className="relative w-full md:w-80">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="Search inventory..." className="pl-10 h-11 bg-white/50 dark:bg-slate-800/50" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="rounded-xl border overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                    <TableRow>
                      <TableHead className="w-10"></TableHead>
                      <TableHead>Product Asset</TableHead>
                      <TableHead className="text-center">Added</TableHead>
                      <TableHead className="text-center">Sold</TableHead>
                      <TableHead className="text-center">Stock</TableHead>
                      <TableHead className="text-center">Value</TableHead>
                      <TableHead className="text-center">Health</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {isLoading ? <TableRow><TableCell colSpan={7} className="h-32 text-center">Loading...</TableCell></TableRow> : products.map((product) => (
                      <React.Fragment key={product._id}>
                        <TableRow className={cn("cursor-pointer transition-colors", expandedRows[product._id] ? "bg-primary/5" : "hover:bg-muted/30")} onClick={() => setExpandedRows(prev => ({ ...prev, [product._id]: !prev[product._id] }))}>
                          <TableCell>{expandedRows[product._id] ? <ChevronUp size={16} className="text-primary" /> : <ChevronDown size={16} />}</TableCell>
                          <TableCell><div className="flex items-center gap-3"><img src={product.images?.[0]?.url || '/placeholder.jpg'} className="w-10 h-10 rounded-lg object-cover" /><div className="flex flex-col"><span className="font-bold text-sm">{product.name}</span><span className="text-[10px] uppercase text-muted-foreground">{product.brand?.name || 'No Brand'}</span></div></div></TableCell>
                          <TableCell className="text-center">{(product.variants?.reduce((s, v) => s + v.stock, 0) || 0) + (product.soldCount || 0)}</TableCell>
                          <TableCell className="text-center text-emerald-600 font-bold">{product.soldCount || 0}</TableCell>
                          <TableCell className="text-center"><Badge className={cn("font-bold px-2", (product.variants?.reduce((s, v) => s + v.stock, 0) || 0) < 10 ? "bg-amber-500" : "bg-slate-800")}>{product.variants?.reduce((s, v) => s + v.stock, 0) || 0}</Badge></TableCell>
                          <TableCell className="text-center font-bold">৳{((product.variants?.reduce((s, v) => s + v.stock, 0) || 0) * (product.purchaseCost || 0)).toLocaleString()}</TableCell>
                          <TableCell className="text-center w-32"><div className="px-4"><Progress value={((product.variants?.reduce((s, v) => s + v.stock, 0) || 0) / (((product.variants?.reduce((s, v) => s + v.stock, 0) || 0) + (product.soldCount || 0)) || 1)) * 100} className="h-1.5" /></div></TableCell>
                        </TableRow>
                        {expandedRows[product._id] && (
                          <TableRow className="bg-muted/10">
                            <TableCell colSpan={7} className="p-0 border-b">
                              <div className="py-6 pl-16 pr-8 space-y-4">
                                <Table className="bg-white dark:bg-slate-950 rounded-xl border overflow-hidden">
                                  <TableHeader><TableRow><TableHead className="text-[10px] font-bold">Variant</TableHead><TableHead className="text-[10px] font-bold text-center">Current</TableHead><TableHead className="text-[10px] font-bold text-right">Action</TableHead></TableRow></TableHeader>
                                  <TableBody>
                                    {product.variants?.map(v => {
                                      const key = `${product._id}-${v._id}`
                                      return (
                                        <TableRow key={v._id}>
                                          <TableCell className="text-xs font-bold">{v.size} / {v.color}</TableCell>
                                          <TableCell className="text-center font-black">{v.stock}</TableCell>
                                          <TableCell>
                                            <div className="flex items-center justify-end gap-2">
                                              <Select onValueChange={(val) => handleReasonChange(product._id, v._id, val)} defaultValue="manual_adjustment">
                                                <SelectTrigger className="w-32 h-8 text-[10px] font-bold">
                                                  <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                  <SelectItem value="restock">New Stock</SelectItem>
                                                  <SelectItem value="correction">Correction</SelectItem>
                                                  <SelectItem value="return">Return</SelectItem>
                                                  <SelectItem value="manual_adjustment">Manual Edit</SelectItem>
                                                </SelectContent>
                                              </Select>
                                              <Input type="number" className="w-16 h-8 text-xs font-bold text-center" placeholder={v.stock} value={stockInputs[key] || ''} onChange={(e) => handleStockInputChange(product._id, v._id, e.target.value)} />
                                              <Button size="sm" className="h-8 px-4 text-[10px] font-bold" onClick={() => handleSaveStock(product._id, v._id, v.stock)} disabled={isUpdating || !stockInputs[key]}>SAVE</Button>
                                            </div>
                                          </TableCell>
                                        </TableRow>
                                      )
                                    })}
                                  </TableBody>
                                </Table>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </React.Fragment>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history">
          <Card className="border-none shadow-xl bg-white/50 dark:bg-slate-900/50 backdrop-blur-md overflow-hidden">
            <CardHeader className="bg-slate-900 text-white border-none">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-lg">Stock Audit Trail</CardTitle>
                  <CardDescription className="text-slate-400">Complete history of inventory movements and updates.</CardDescription>
                </div>
                <Badge variant="outline" className="text-white border-white/20">Real-time Feed</Badge>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="text-[10px] font-bold uppercase pl-6">Date & Time</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase">Product / SKU</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-center">Action</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-center">Movement</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase text-center">Result</TableHead>
                    <TableHead className="text-[10px] font-bold uppercase pr-6">Performed By</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoadingLogs ? <TableRow><TableCell colSpan={6} className="h-32 text-center">Fetching logs...</TableCell></TableRow> : logs.map((log) => (
                    <TableRow key={log._id} className="hover:bg-muted/20 border-none group">
                      <TableCell className="pl-6 py-4">
                        <div className="flex flex-col"><span className="text-xs font-bold">{formatDate(log.createdAt)}</span><span className="text-[10px] text-muted-foreground uppercase">{new Date(log.createdAt).toLocaleTimeString()}</span></div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <img src={log.product?.images?.[0]?.url || '/placeholder.jpg'} className="w-8 h-8 rounded-md object-cover" />
                          <div className="flex flex-col"><span className="text-xs font-bold truncate max-w-[150px]">{log.product?.name}</span><span className="text-[9px] text-muted-foreground uppercase">ID: {log.variantId.slice(-6)}</span></div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge className={cn("text-[9px] font-bold uppercase px-2", log.reason === 'restock' ? "bg-emerald-500/10 text-emerald-600 border-emerald-500/20" : "bg-amber-500/10 text-amber-600 border-amber-500/20")} variant="outline">
                          {log.reason.replace('_', ' ')}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center gap-2">
                          <span className="text-xs font-bold text-muted-foreground line-through">{log.previousStock}</span>
                          <ArrowRight size={12} className="text-muted-foreground" />
                          <div className={cn("flex items-center gap-1 font-black text-sm", log.change > 0 ? "text-emerald-600" : "text-rose-600")}>
                            {log.change > 0 ? <PlusCircle size={14} /> : <MinusCircle size={14} />}
                            {Math.abs(log.change)}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center"><div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-black">{log.newStock}</div></TableCell>
                      <TableCell className="pr-6">
                        <div className="flex items-center gap-2"><div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary">{log.performedBy?.name.charAt(0)}</div><div className="flex flex-col"><span className="text-xs font-bold">{log.performedBy?.name}</span><span className="text-[9px] text-muted-foreground uppercase">{log.performedBy?.role}</span></div></div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
