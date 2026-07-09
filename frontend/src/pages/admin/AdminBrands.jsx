import { useState, useMemo } from 'react'
import { 
  Plus, Search, Download, Trash2, Edit2, 
  Globe, Image as ImageIcon, CheckCircle2, XCircle,
  Package, Layers, RefreshCcw, MoreVertical,
  Flag, UploadCloud, TrendingUp, DollarSign,
  BarChart3, PieChart as PieChartIcon
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import { toast } from 'react-hot-toast'
import { 
  useGetAdminBrandsQuery, 
  useCreateBrandMutation, 
  useUpdateBrandMutation, 
  useDeleteBrandMutation 
} from '@/features/admin/products/adminProductsApi'
import { useGetDistributionAnalyticsQuery } from '@/features/admin/analytics/adminAnalyticsApi'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { 
  Dialog, DialogContent, DialogDescription, 
  DialogFooter, DialogHeader, DialogTitle, DialogTrigger 
} from "@/components/ui/dialog"
import { Label } from "@/components/ui/label"
import { cn } from '@/lib/utils'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4']

export default function AdminBrands() {
  const [searchTerm, setSearchTerm] = useState('')
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBrand, setEditingBrand] = useState(null)
  const [formData, setFormData] = useState({ name: '', country: 'Bangladesh' })
  const [logoFile, setLogoFile] = useState(null)
  const [logoPreview, setLogoPreview] = useState(null)

  const { data, isLoading, refetch, isFetching } = useGetAdminBrandsQuery()
  const { data: distributionData, isLoading: isDistLoading } = useGetDistributionAnalyticsQuery()
  const [createBrand, { isLoading: isCreating }] = useCreateBrandMutation()
  const [updateBrand, { isLoading: isUpdating }] = useUpdateBrandMutation()
  const [deleteBrand] = useDeleteBrandMutation()

  const brands = data?.data?.brands || []
  const brandStats = distributionData?.data?.brandStats || []
  const filteredBrands = brands.filter(b => b.name.toLowerCase().includes(searchTerm.toLowerCase()))

  // Prepare chart data
  const pieData = useMemo(() => {
    return brandStats.slice(0, 5).map(b => ({
      name: b.name,
      value: b.revenue
    }))
  }, [brandStats])

  const barData = useMemo(() => {
    return brandStats.slice(0, 7).map(b => ({
      name: b.name,
      revenue: b.revenue,
      sales: b.salesCount
    }))
  }, [brandStats])

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setLogoFile(file)
      setLogoPreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.name) return toast.error("Brand name is required")

    const payload = new FormData()
    payload.append('name', formData.name)
    payload.append('country', formData.country)
    if (logoFile) payload.append('logo', logoFile)

    try {
      if (editingBrand) {
        await updateBrand({ id: editingBrand._id, formData: payload }).unwrap()
        toast.success("Brand updated successfully")
      } else {
        await createBrand(payload).unwrap()
        toast.success("Brand created successfully")
      }
      closeModal()
    } catch (err) {
      toast.error(err.data?.message || "Operation failed")
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure? This will fail if products are linked to this brand.")) return
    try {
      await deleteBrand(id).unwrap()
      toast.success("Brand deleted")
    } catch (err) {
      toast.error(err.data?.message || "Delete failed")
    }
  }

  const openModal = (brand = null) => {
    if (brand) {
      setEditingBrand(brand)
      setFormData({ name: brand.name, country: brand.country || 'Bangladesh' })
      setLogoPreview(brand.logo?.url)
    } else {
      setEditingBrand(null)
      setFormData({ name: '', country: 'Bangladesh' })
      setLogoPreview(null)
    }
    setLogoFile(null)
    setIsModalOpen(true)
  }

  const closeModal = () => {
    setIsModalOpen(false)
    setEditingBrand(null)
    setFormData({ name: '', country: 'Bangladesh' })
    setLogoFile(null)
    setLogoPreview(null)
  }

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Brand Studio</h1>
          <p className="text-muted-foreground mt-1">Manage manufacturer profiles and global sourcing.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button onClick={() => openModal()} className="gap-2 h-11 px-6 shadow-lg shadow-indigo-200 bg-indigo-600 hover:bg-indigo-700">
            <Plus size={18} /> Add New Brand
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="border-none shadow-sm bg-indigo-50/50 dark:bg-indigo-500/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-indigo-500 rounded-2xl text-white shadow-lg shadow-indigo-200"><Layers size={24} /></div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Total Brands</p>
              <h3 className="text-2xl font-black text-indigo-600">{isLoading ? '...' : brands.length}</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-emerald-50/50 dark:bg-emerald-500/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-emerald-500 rounded-2xl text-white shadow-lg shadow-emerald-200"><Flag size={24} /></div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Countries</p>
              <h3 className="text-2xl font-black text-emerald-600">{[...new Set(brands.map(b => b.country))].length} Active</h3>
            </div>
          </CardContent>
        </Card>
        <Card className="border-none shadow-sm bg-amber-50/50 dark:bg-amber-500/5">
          <CardContent className="p-6 flex items-center gap-4">
            <div className="p-3 bg-amber-500 rounded-2xl text-white shadow-lg shadow-amber-200"><RefreshCcw size={24} /></div>
            <div>
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Sync Status</p>
              <h3 className="text-2xl font-black text-amber-600">Real-time</h3>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold">Sales Distribution</CardTitle>
              <CardDescription>Revenue share by top brands</CardDescription>
            </div>
            <PieChartIcon className="text-slate-400" size={20} />
          </CardHeader>
          <CardContent className="h-[300px]">
            {isDistLoading ? (
              <div className="w-full h-full flex items-center justify-center">Analyzing sales...</div>
            ) : pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <RechartsTooltip 
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                    formatter={(value) => [`৳${value.toLocaleString()}`, 'Revenue']}
                  />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center opacity-40">
                <BarChart3 size={40} />
                <p className="text-xs font-bold mt-2">No Sales Data Yet</p>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="border-none shadow-sm bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold">Revenue Insights</CardTitle>
              <CardDescription>Comparison across manufacturers</CardDescription>
            </div>
            <TrendingUp className="text-slate-400" size={20} />
          </CardHeader>
          <CardContent className="h-[300px]">
            {isDistLoading ? (
              <div className="w-full h-full flex items-center justify-center">Loading insights...</div>
            ) : barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} strokeOpacity={0.1} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 'bold' }} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 10 }} />
                  <RechartsTooltip 
                    cursor={{ fill: 'rgba(99, 102, 241, 0.05)' }}
                    contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar dataKey="revenue" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center opacity-40">
                <BarChart3 size={40} />
                <p className="text-xs font-bold mt-2">No Performance Data</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card className="border-none shadow-xl shadow-slate-200/50 dark:shadow-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-md overflow-hidden">
        <CardHeader className="bg-white dark:bg-slate-950 border-b">
           <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <CardTitle className="text-lg font-bold">Manufacturer Registry</CardTitle>
                <CardDescription>Official brand profiles with origin tracking.</CardDescription>
              </div>
              <div className="relative w-full md:w-72">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input 
                  placeholder="Find a brand..." 
                  className="pl-10 h-10 bg-slate-50 dark:bg-slate-800"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
           </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b">
                <TableRow>
                  <TableHead className="px-6 py-4">Brand Identity</TableHead>
                  <TableHead className="px-6 py-4">Origin Country</TableHead>
                  <TableHead className="px-6 py-4 text-center">Product Count</TableHead>
                  <TableHead className="px-6 py-4 text-center">Status</TableHead>
                  <TableHead className="px-6 py-4 text-right pr-10">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading || isFetching ? (
                  <TableRow><TableCell colSpan={5} className="h-32 text-center">Loading registry...</TableCell></TableRow>
                ) : filteredBrands.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="py-20 text-center">
                       <div className="flex flex-col items-center gap-2 opacity-40">
                          <Package size={40} />
                          <p className="font-bold uppercase text-xs">No Brands Found</p>
                       </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredBrands.map((brand) => (
                    <TableRow key={brand._id} className="hover:bg-muted/30 transition-colors group border-none">
                      <TableCell className="px-6 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 border overflow-hidden flex items-center justify-center">
                            {brand.logo?.url ? (
                              <img src={brand.logo.url} className="w-full h-full object-contain p-1" alt={brand.name} />
                            ) : (
                              <ImageIcon size={20} className="text-slate-400" />
                            )}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-sm text-slate-800 dark:text-slate-100 uppercase">{brand.name}</span>
                            <span className="text-[9px] text-muted-foreground uppercase font-bold tracking-widest">ID: {brand._id.slice(-6)}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-5">
                        <div className="flex items-center gap-2">
                           <Globe size={14} className="text-slate-400" />
                           <span className="text-sm font-semibold">{brand.country || 'N/A'}</span>
                        </div>
                      </TableCell>
                      <TableCell className="px-6 py-5 text-center">
                        <Badge variant="secondary" className="bg-slate-100 dark:bg-slate-800 text-slate-600 font-bold">
                          {brand.productCount || 0} Items
                        </Badge>
                      </TableCell>
                      <TableCell className="px-6 py-5 text-center">
                        {brand.isActive ? (
                          <div className="flex items-center justify-center gap-1.5 text-emerald-600">
                             <CheckCircle2 size={14} />
                             <span className="text-[10px] font-bold uppercase">Active</span>
                          </div>
                        ) : (
                          <div className="flex items-center justify-center gap-1.5 text-slate-400">
                             <XCircle size={14} />
                             <span className="text-[10px] font-bold uppercase">Disabled</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="px-6 py-5 text-right pr-10">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-9 w-9" 
                            onClick={() => openModal(brand)}
                          >
                            <Edit2 size={14} />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="icon" 
                            className="h-9 w-9 text-rose-500 hover:bg-rose-50 hover:text-rose-600 border-rose-100" 
                            onClick={() => handleDelete(brand._id)}
                          >
                            <Trash2 size={14} />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">{editingBrand ? 'Update Brand' : 'Register New Brand'}</DialogTitle>
              <DialogDescription>
                Provide manufacturer details and official branding.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-6 py-6">
              <div className="flex flex-col items-center gap-4">
                 <div className="relative group w-32 h-32 rounded-3xl border-2 border-dashed border-slate-200 flex items-center justify-center overflow-hidden bg-slate-50">
                    {logoPreview ? (
                      <img src={logoPreview} className="w-full h-full object-contain p-2" />
                    ) : (
                      <div className="flex flex-col items-center gap-1 text-slate-400">
                         <UploadCloud size={30} />
                         <span className="text-[8px] font-bold uppercase">Upload Logo</span>
                      </div>
                    )}
                    <input 
                      type="file" 
                      className="absolute inset-0 opacity-0 cursor-pointer" 
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                 </div>
                 <p className="text-[10px] text-muted-foreground uppercase font-bold">Square aspect ratio recommended</p>
              </div>

              <div className="grid gap-2">
                <Label htmlFor="name" className="text-xs font-bold uppercase text-slate-500">Brand Name</Label>
                <Input 
                  id="name" 
                  placeholder="e.g. Adidas, Zara..." 
                  className="h-11 font-semibold"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="country" className="text-xs font-bold uppercase text-slate-500">Origin Country</Label>
                <Input 
                  id="country" 
                  placeholder="e.g. Bangladesh, Italy..." 
                  className="h-11 font-semibold"
                  value={formData.country}
                  onChange={(e) => setFormData({...formData, country: e.target.value})}
                />
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={closeModal} className="h-11">Cancel</Button>
              <Button type="submit" className="h-11 px-8 bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200" disabled={isCreating || isUpdating}>
                {editingBrand ? 'Save Changes' : 'Create Brand'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
