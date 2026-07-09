import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { Edit, Trash2, ShieldAlert, Image as ImageIcon, Search, Filter, Eye, TrendingUp } from 'lucide-react'
import {
  useGetAdminProductsQuery,
  useToggleProductActiveMutation,
  useDeleteProductMutation,
  usePermanentDeleteProductMutation,
  useGetAdminCategoryCountsQuery,
  useUpdateDisplayOrderMutation
} from '@/features/admin/products/adminProductsApi'
import { useLanguage } from '@/components/LanguageProvider'

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { TableSkeleton } from '@/components/shared/Skeletons'

export default function ProductList({ onEdit }) {
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [debouncedSearch, setDebouncedSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all') // 'all', 'active', 'inactive'
  const [categoryFilter, setCategoryFilter] = useState('all')

  const { t } = useLanguage()
  const T = t.admin.productList
  
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500)
    return () => clearTimeout(timer)
  }, [search])

  const queryParams = { page, limit: 10 }
  if (debouncedSearch) queryParams.search = debouncedSearch
  if (filterStatus !== 'all') queryParams.isActive = filterStatus === 'active'
  if (categoryFilter !== 'all') queryParams.category = categoryFilter

  // Fetch products (adjust limit/page as needed)
  const { data, isLoading, isError, error } = useGetAdminProductsQuery(queryParams)
  const products = data?.data?.products || []
  
  // Fetch Category Counts
  const { data: catData } = useGetAdminCategoryCountsQuery()
  const categoryCounts = catData?.data?.counts || []
  
  const [toggleActive] = useToggleProductActiveMutation()
  const [softDelete] = useDeleteProductMutation()
  const [hardDelete] = usePermanentDeleteProductMutation()
  const [updateOrder] = useUpdateDisplayOrderMutation()

  const handleUpdateOrder = async (id, value) => {
    try {
      await updateOrder({ id, displayOrder: value }).unwrap()
      toast.success('Display order updated')
    } catch (err) {
      toast.error('Failed to update display order')
    }
  }

  const handleToggleActive = async (id) => {
    try {
      await toggleActive(id).unwrap()
      toast.success(T.toastStatus)
    } catch (err) {
      toast.error(T.toastStatusError)
    }
  }

  const handleSoftDelete = async (id) => {
    if (!window.confirm(T.confirmSoftDelete)) return
    try {
      await softDelete(id).unwrap()
      toast.success(T.toastSoftDelete)
    } catch (err) {
      toast.error(err?.data?.message || T.loadError)
    }
  }

  const handleHardDelete = async (id) => {
    if (!window.confirm(T.confirmHardDelete)) return
    try {
      await hardDelete(id).unwrap()
      toast.success(T.toastHardDelete)
    } catch (err) {
      toast.error(err?.data?.message || T.loadError)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <TableSkeleton rows={8} columns={7} />
      </div>
    )
  }
  if (isError) {
    const isAuthError = error?.status === 401 || error?.data?.message?.toLowerCase().includes('authentication')
    
    return (
      <div className="py-10 text-center flex flex-col items-center justify-center space-y-3">
        <div className="text-destructive font-semibold">
          {isAuthError ? T.authError : T.loadError}
        </div>
        <p className="text-sm text-muted-foreground">
          {isAuthError ? T.authErrorDesc : (error?.data?.message || T.loadError)}
        </p>
      </div>
    )
  }

  return (
    <Card className="border-border/50 shadow-sm bg-card/80 backdrop-blur-xl overflow-hidden">
      <CardHeader className="bg-muted/20 border-b pb-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <CardTitle className="text-xl font-bold">{T.title}</CardTitle>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input 
                placeholder={T.search} 
                className="pl-8 h-9 bg-background/50 border-border/50" 
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value)
                  setPage(1) // Reset to page 1 on search
                }}
              />
            </div>
            
            <select 
              className="h-9 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 max-w-[150px] truncate"
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value)
                setPage(1)
              }}
            >
              <option value="all">All Categories</option>
              {categoryCounts.map(c => (
                <option key={c.categoryId} value={c.categoryId}>
                  {c.name} ({c.count})
                </option>
              ))}
            </select>

            <select 
              className="h-9 px-3 rounded-md border border-input bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              value={filterStatus}
              onChange={(e) => {
                setFilterStatus(e.target.value)
                setPage(1)
              }}
            >
              <option value="all">All</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="w-[80px] pl-6">{T.tableImage}</TableHead>
              <TableHead>{T.tableProduct}</TableHead>
              <TableHead>{T.tableCategory}</TableHead>
              <TableHead>{T.tableInventory}</TableHead>
              <TableHead>{T.tablePricing}</TableHead>
              <TableHead className="text-center w-[80px]">Order</TableHead>
              <TableHead className="text-center">Performance</TableHead>
              <TableHead className="text-center">{T.tableStatus}</TableHead>
              <TableHead className="text-right pr-6">{T.tableActions}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {products.length === 0 ? (
              <TableRow>
                <TableCell colSpan={9} className="text-center py-16 text-muted-foreground">
                  <div className="flex flex-col items-center justify-center gap-3">
                    <ImageIcon size={48} className="text-muted/30" />
                    <p>{T.noProducts}</p>
                  </div>
                </TableCell>
              </TableRow>
            ) : (
              products.map((product) => {
                const price = product.discountedPrice || product.basePrice;
                const cost = product.purchaseCost || 0;
                const profit = price - cost;
                const margin = price > 0 ? ((profit / price) * 100).toFixed(1) : 0;
                const totalStock = product.variants?.reduce((sum, v) => sum + (v.stock || 0), 0) || 0;

                return (
                  <TableRow key={product._id} className={`transition-colors hover:bg-muted/10 ${!product.isActive ? "opacity-60 bg-muted/5" : ""}`}>
                    <TableCell className="pl-6">
                      {product.images?.[0]?.url ? (
                        <div className="w-14 h-14 rounded-lg overflow-hidden border border-border/50 bg-background shadow-sm group">
                          <img 
                            src={product.images[0].url} 
                            alt={product.name} 
                            className="w-full h-full object-cover transition-transform group-hover:scale-110"
                          />
                        </div>
                      ) : (
                        <div className="w-14 h-14 rounded-lg bg-muted/50 border border-border/50 flex items-center justify-center shadow-sm">
                          <ImageIcon size={24} className="text-muted-foreground/50" />
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="font-semibold text-foreground max-w-[250px] truncate" title={product.name}>
                        {product.name}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                          {typeof product.brand === 'object' ? product.brand?.name : (product.brand || T.noBrand)}
                        </span>
                        {product.isFeatured && (
                          <span className="text-[10px] font-bold text-amber-600 bg-amber-100 dark:bg-amber-900/30 px-1.5 py-0.5 rounded">
                            {T.featured}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-background/50 font-normal">
                        {product.category?.name || T.uncategorized}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1.5 items-start">
                        <div className={`text-sm font-bold flex items-center gap-1.5 ${totalStock === 0 ? 'text-destructive bg-destructive/10 px-2 py-0.5 rounded' : totalStock < 10 ? 'text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded' : 'text-green-600'}`}>
                          {totalStock} {T.inStock}
                          {totalStock < 10 && totalStock > 0 && <span className="text-[10px] uppercase font-bold text-amber-600 border border-amber-600/30 px-1 rounded-sm ml-1">Low</span>}
                          {totalStock === 0 && <span className="text-[10px] uppercase font-bold text-destructive border border-destructive/30 px-1 rounded-sm ml-1">Out</span>}
                        </div>
                        <div className="text-xs text-muted-foreground font-medium pl-1">
                          {product.variants?.length || 0} {T.variants}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-foreground">৳{price}</span>
                        {product.discountedPrice && (
                          <span className="text-xs text-muted-foreground line-through">৳{product.basePrice}</span>
                        )}
                      </div>
                      {cost > 0 && (
                        <div className="text-xs font-medium mt-1 text-emerald-600 dark:text-emerald-400">
                          {margin}% {T.margin}
                        </div>
                      )}
                    </TableCell>
                    <TableCell className="text-center">
                      <Input
                        type="number"
                        defaultValue={product.displayOrder || 0}
                        onBlur={(e) => {
                          const val = Number(e.target.value)
                          if (val !== product.displayOrder) {
                            handleUpdateOrder(product._id, val)
                          }
                        }}
                        className="w-16 h-8 text-center px-1 text-sm bg-background/50 border-border/50 mx-auto"
                      />
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex flex-col items-center gap-1">
                        <div className="text-xs font-semibold text-foreground bg-muted/50 border px-2 py-0.5 rounded-md flex items-center gap-1.5 whitespace-nowrap">
                          <TrendingUp size={12} className="text-emerald-500" /> 
                          {product.soldCount || 0} Sold
                        </div>
                        <div className="text-[10px] text-muted-foreground font-medium flex items-center gap-1.5">
                          <Eye size={12} className="text-blue-500" /> 
                          {product.viewCount || 0} Views
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-center">
                      <div className="flex justify-center">
                        <Switch 
                          checked={product.isActive} 
                          onCheckedChange={() => handleToggleActive(product._id)}
                          className="data-[state=checked]:bg-emerald-500"
                        />
                      </div>
                    </TableCell>
                    <TableCell className="text-right pr-6">
                      <div className="flex justify-end gap-2 opacity-70 hover:opacity-100 transition-opacity">
                        <Button variant="outline" size="icon" className="h-8 w-8 hover:bg-primary/10 hover:text-primary hover:border-primary/50" onClick={() => onEdit(product)} title="Edit">
                          <Edit size={14} />
                        </Button>
                        <Button variant="outline" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleSoftDelete(product._id)} title="Soft Delete">
                          <Trash2 size={14} />
                        </Button>
                        <Button variant="outline" size="icon" className="h-8 w-8 text-destructive border-destructive/30 hover:bg-destructive hover:text-white" onClick={() => handleHardDelete(product._id)} title="Permanent Delete">
                          <ShieldAlert size={14} />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
