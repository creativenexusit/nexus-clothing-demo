import { useState, useMemo } from 'react'
import { toast } from 'react-hot-toast'
import { 
  AlertOctagon, Package, 
  Trash2, TrendingDown, Calendar,
  BarChart2, RefreshCcw, Info,
  ArrowRight, ShieldAlert, DollarSign
} from 'lucide-react'
import { useGetDeadStockQuery, useRemoveDeadStockMutation } from '@/features/admin/products/adminProductsApi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { formatDate } from '@/utils/dateFormatter'
import { useLanguage } from '@/components/LanguageProvider'
import { Progress } from "@/components/ui/progress"
import { cn } from '@/lib/utils'

export default function AdminDeadStock() {
  const { t } = useLanguage()
  const [page, setPage] = useState(1)
  const { data, isLoading, refetch, isFetching } = useGetDeadStockQuery({ page, limit: 10 })
  const [removeStock, { isLoading: isRemoving }] = useRemoveDeadStockMutation()

  const products = data?.data?.products || []
  const pagination = data?.data?.pagination || { pages: 1 }

  // Financial Metrics
  const metrics = useMemo(() => {
    let totalValue = 0;
    let totalItems = 0;
    
    products.forEach(p => {
      const stock = p.variants?.reduce((s, v) => s + (v.stock || 0), 0) || 0;
      totalValue += (stock * (p.purchaseCost || p.basePrice || 0));
      totalItems += stock;
    });

    return { totalValue, totalItems };
  }, [products]);

  const handleRemove = async (id) => {
    if (!window.confirm("Move this product to inactive status? It will be hidden from the store.")) return
    try {
      await removeStock(id).unwrap()
      toast.success("Inventory deactivated")
      refetch()
    } catch (err) {
      toast.error("Process failed")
    }
  }

  if (isLoading) return (
    <div className="p-8 space-y-6">
      <div className="flex justify-between items-center">
        <div className="h-10 w-64 bg-slate-200 animate-pulse rounded-lg" />
        <div className="h-10 w-32 bg-slate-200 animate-pulse rounded-lg" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[1, 2, 3].map(i => <div key={i} className="h-32 bg-slate-100 animate-pulse rounded-2xl" />)}
      </div>
      <div className="h-[400px] w-full bg-slate-50 animate-pulse rounded-2xl" />
    </div>
  )

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-rose-500 bg-rose-50 dark:bg-rose-500/10 w-fit px-3 py-1 rounded-full border border-rose-100 dark:border-rose-500/20">
            <ShieldAlert size={14} />
            <span className="text-[10px] font-black uppercase tracking-widest">Inventory Liquidity Report</span>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Dead Stock Audit</h1>
          <p className="text-muted-foreground font-medium max-w-md">Optimize capital efficiency by identifying products with zero movement in 30+ days.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button 
            onClick={() => refetch()} 
            variant="outline" 
            className="gap-2 h-12 px-5 font-bold border-2 hover:bg-slate-50 transition-all active:scale-95"
          >
            <RefreshCcw size={18} className={cn(isFetching && "animate-spin")} />
            Refresh Data
          </Button>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="relative overflow-hidden border-none shadow-premium bg-gradient-to-br from-rose-500 to-rose-600 text-white">
          <div className="absolute top-0 right-0 p-4 opacity-10"><DollarSign size={80} /></div>
          <CardContent className="p-8">
            <p className="text-xs font-bold uppercase tracking-widest opacity-80 mb-1">Blocked Capital</p>
            <h3 className="text-4xl font-black">৳{metrics.totalValue.toLocaleString()}</h3>
            <div className="mt-4 flex items-center gap-2 text-[10px] font-bold bg-white/20 w-fit px-2 py-1 rounded-md">
              <TrendingDown size={12} />
              POTENTIAL LIQUIDITY GAIN
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-premium bg-white dark:bg-slate-900 border-l-4 border-l-amber-500">
          <CardContent className="p-8 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Non-Moving Units</p>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white">{metrics.totalItems}</h3>
              <p className="text-[10px] font-bold text-amber-600 mt-2">REQUIRES IMMEDIATE CLEARANCE</p>
            </div>
            <div className="h-16 w-16 bg-amber-50 dark:bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-500">
              <Package size={32} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-premium bg-white dark:bg-slate-900 border-l-4 border-l-indigo-500">
          <CardContent className="p-8 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Risk Threshold</p>
              <h3 className="text-4xl font-black text-slate-900 dark:text-white">30 Days</h3>
              <p className="text-[10px] font-bold text-indigo-600 mt-2">NO SALES IN AUDIT WINDOW</p>
            </div>
            <div className="h-16 w-16 bg-indigo-50 dark:bg-indigo-500/10 rounded-2xl flex items-center justify-center text-indigo-500">
              <Calendar size={32} />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Inventory Table */}
      <Card className="border-none shadow-2xl shadow-slate-200/50 dark:shadow-none bg-white dark:bg-slate-900/50 backdrop-blur-md overflow-hidden">
        <CardHeader className="p-8 border-b border-slate-100 dark:border-slate-800">
           <div className="flex items-center justify-between">
              <div className="space-y-1">
                <CardTitle className="text-xl font-black">Identified Dead Stock</CardTitle>
                <CardDescription className="font-medium">Inventory items with 0% turnover rate</CardDescription>
              </div>
              <Badge variant="destructive" className="px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest">High Risk</Badge>
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/30 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Asset Details</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Category</th>
                  <th className="px-8 py-5 text-center text-[10px] font-black text-slate-500 uppercase tracking-widest">Age</th>
                  <th className="px-8 py-5 text-left text-[10px] font-black text-slate-500 uppercase tracking-widest">Stock Concentration</th>
                  <th className="px-8 py-5 text-right text-[10px] font-black text-slate-500 uppercase tracking-widest pr-12">Control</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800">
                {products.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="py-24 text-center">
                       <div className="flex flex-col items-center gap-4 opacity-30">
                          <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center">
                            <ShieldAlert size={40} className="text-slate-400" />
                          </div>
                          <div className="space-y-1">
                            <p className="font-black uppercase text-sm tracking-widest text-slate-900 dark:text-white">Clean Inventory</p>
                            <p className="text-xs font-medium">No dead stock detected in the current window.</p>
                          </div>
                       </div>
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const totalStock = product.variants?.reduce((s, v) => s + (v.stock || 0), 0) || 0
                    const stockPercentage = Math.min(100, (totalStock / 50) * 100) // Scale against 50 units for visualization
                    
                    return (
                      <tr key={product._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-all group">
                        <td className="px-8 py-6">
                          <div className="flex items-center gap-5">
                            <div className="relative shrink-0">
                              <img 
                                src={product.images?.[0]?.url || '/placeholder.jpg'} 
                                className="w-14 h-14 object-cover rounded-2xl shadow-md border-2 border-white dark:border-slate-800 group-hover:scale-105 transition-transform"
                              />
                              <div className="absolute -top-1 -right-1 w-4 h-4 bg-rose-500 rounded-full border-[3px] border-white dark:border-slate-900 shadow-sm" />
                            </div>
                            <div className="space-y-1">
                              <p className="font-black text-slate-900 dark:text-white group-hover:text-rose-500 transition-colors">{product.name}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 tracking-tighter">SKU: {product.sku || 'N/A'}</span>
                                <span className="text-[10px] font-bold text-rose-500 uppercase">৳{(product.purchaseCost || 0).toLocaleString()} cost</span>
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <Badge variant="outline" className="px-3 py-1 font-black text-[10px] uppercase border-slate-200 bg-white shadow-sm">
                            {product.category?.name || 'General'}
                          </Badge>
                        </td>
                        <td className="px-8 py-6 text-center">
                          <div className="space-y-1">
                             <p className="text-xs font-black text-slate-900 dark:text-white">{formatDate(product.createdAt)}</p>
                             <p className="text-[9px] text-rose-500 font-black uppercase tracking-tighter bg-rose-50 px-2 py-0.5 rounded w-fit mx-auto">Critical Window</p>
                          </div>
                        </td>
                        <td className="px-8 py-6">
                          <div className="w-32 space-y-2">
                             <div className="flex justify-between items-center text-[10px] font-bold uppercase">
                               <span className="text-rose-600">{totalStock} Units</span>
                               <span className="text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">Locked</span>
                             </div>
                             <Progress value={stockPercentage} className="h-1.5 bg-slate-100" indicatorClassName="bg-rose-500" />
                          </div>
                        </td>
                        <td className="px-8 py-6 text-right pr-10">
                           <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-10 w-10 rounded-xl hover:bg-rose-50 hover:text-rose-600 transition-colors border-2 border-transparent hover:border-rose-100"
                            disabled={isRemoving}
                            onClick={() => handleRemove(product._id)}
                          >
                            <Trash2 size={18} />
                          </Button>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
          
          {pagination.pages > 1 && (
            <div className="flex items-center justify-between p-8 bg-slate-50/30 dark:bg-slate-800/20 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs font-black text-slate-400 uppercase tracking-widest">
                Data Slice {page} of {pagination.pages}
              </span>
              <div className="flex gap-3">
                <Button 
                  variant="outline" 
                  className="h-10 px-6 text-xs font-black uppercase tracking-widest border-2 shadow-sm" 
                  disabled={page === 1} 
                  onClick={() => setPage(p => p - 1)}
                >
                  Prev
                </Button>
                <Button 
                  variant="outline" 
                  className="h-10 px-6 text-xs font-black uppercase tracking-widest border-2 shadow-sm" 
                  disabled={page === pagination.pages} 
                  onClick={() => setPage(p => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Advisory Footer */}
      <div className="bg-amber-50 dark:bg-amber-500/5 border-2 border-amber-100 dark:border-amber-500/20 rounded-2xl p-6 flex items-start gap-4">
        <div className="p-2 bg-amber-500 rounded-lg text-white shrink-0 shadow-lg shadow-amber-200">
          <Info size={20} />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-black text-amber-900 dark:text-amber-400 uppercase tracking-wider">Inventory Liquidity Strategy</h4>
          <p className="text-xs text-amber-800/80 dark:text-amber-400/80 leading-relaxed font-medium">
            Removing dead stock from the store front helps improve your overall site SEO and conversion rates by reducing choice paralysis. Consider liquidating these items via flash sales or bundling before total deactivation.
          </p>
        </div>
      </div>
    </div>
  )
}
