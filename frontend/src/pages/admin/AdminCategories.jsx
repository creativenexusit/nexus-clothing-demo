import React, { useState, Fragment, useMemo } from 'react'
import { 
  Plus, PlusCircle, Pencil, Trash2, 
  Image as ImageIcon, ChevronRight, ChevronDown, 
  CornerDownRight, AlertTriangle, BarChart3,
  TrendingUp, PieChart as PieChartIcon, Layers
} from 'lucide-react'
import { 
  PieChart, Pie, Cell, ResponsiveContainer, 
  Tooltip as RechartsTooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Switch } from "@/components/ui/switch"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import toast from 'react-hot-toast'
import { useLanguage } from '@/components/LanguageProvider'

import {
  useGetAdminCategoryTreeQuery,
  useCreateCategoryMutation,
  useUpdateCategoryMutation,
  useDeleteCategoryMutation
} from '@/features/admin/categories/adminCategoriesApi'
import { useGetDistributionAnalyticsQuery } from '@/features/admin/analytics/adminAnalyticsApi'
import { cn } from '@/lib/utils'

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4']

// Helper to flatten tree for the select dropdown
const flattenTree = (nodes, level = 0) => {
  return nodes.reduce((acc, node) => {
    acc.push({ ...node, level })
    if (node.children && node.children.length > 0) {
      acc.push(...flattenTree(node.children, level + 1))
    }
    return acc
  }, [])
}

export default function AdminCategories() {
  const { t } = useLanguage()
  const { data: categoriesData, isLoading, isFetching } = useGetAdminCategoryTreeQuery()
  const { data: distributionData, isLoading: isDistLoading } = useGetDistributionAnalyticsQuery()
  const [createCategory, { isLoading: isCreating }] = useCreateCategoryMutation()
  const [updateCategory, { isLoading: isUpdating }] = useUpdateCategoryMutation()
  const [deleteCategory] = useDeleteCategoryMutation()

  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState(null)
  const [expandedRows, setExpandedRows] = useState({})
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [categoryToDelete, setCategoryToDelete] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  
  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    isActive: true,
    parentCategory: '',
  })
  const [imageFile, setImageFile] = useState(null)
  const [previewImage, setPreviewImage] = useState(null)

  const tree = categoriesData?.data?.tree || []
  const flatCategories = flattenTree(tree)
  const categoryStats = distributionData?.data?.categoryStats || []

  // Prepare chart data
  const pieData = useMemo(() => {
    return categoryStats.slice(0, 5).map(c => ({
      name: c.name,
      value: c.revenue
    }))
  }, [categoryStats])

  const barData = useMemo(() => {
    return categoryStats.slice(0, 7).map(c => ({
      name: c.name,
      revenue: c.revenue,
      sales: c.salesCount
    }))
  }, [categoryStats])

  const toggleRow = (id) => {
    setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }))
  }

  const handleOpenDialog = (category = null) => {
    if (category) {
      setEditingCategory(category)
      setFormData({
        name: category.name || '',
        description: category.description || '',
        isActive: category.isActive ?? true,
        parentCategory: category.parent || '',
      })
      setPreviewImage(category.image?.url || null)
    } else {
      setEditingCategory(null)
      setFormData({ name: '', description: '', isActive: true, parentCategory: '' })
      setPreviewImage(null)
    }
    setImageFile(null)
    setIsDialogOpen(true)
  }

  const handleImageChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setPreviewImage(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      return toast.error(t.admin.categories.toastNameRequired)
    }

    const payload = new FormData()
    payload.append('name', formData.name)
    payload.append('description', formData.description)
    payload.append('isActive', formData.isActive)
    if (formData.parentCategory) {
      payload.append('parent', formData.parentCategory)
    }
    if (imageFile) {
      payload.append('image', imageFile)
    }

    try {
      if (editingCategory) {
        await updateCategory({ id: editingCategory._id, formData: payload }).unwrap()
        toast.success(t.admin.categories.toastUpdateSuccess)
      } else {
        await createCategory(payload).unwrap()
        toast.success(t.admin.categories.toastAddSuccess)
      }
      setIsDialogOpen(false)
    } catch (error) {
      toast.error(error?.data?.message || t.admin.categories.toastError)
    }
  }

  const handleDeleteClick = (category) => {
    setCategoryToDelete(category)
    setIsDeleteDialogOpen(true)
  }

  const handleConfirmDelete = async () => {
    if (!categoryToDelete) return
    setIsDeleting(true)
    try {
      await deleteCategory(categoryToDelete._id).unwrap()
      toast.success(t.admin.categories.toastDeleteSuccess)
      setIsDeleteDialogOpen(false)
      setCategoryToDelete(null)
    } catch (error) {
      toast.error(error?.data?.message || t.admin.categories.toastDeleteError)
    } finally {
      setIsDeleting(false)
    }
  }

  const renderCategoryRow = (category, level = 0) => {
    const hasChildren = category.children && category.children.length > 0
    const isExpanded = !!expandedRows[category._id]

    return (
      <Fragment key={category._id}>
        <TableRow className={`hover:bg-muted/50 transition-colors ${level > 0 ? 'bg-muted/20' : ''}`}>
          <TableCell>
            <div className="flex items-center gap-2" style={{ paddingLeft: `${level * 32}px` }}>
              {level > 0 && (
                <CornerDownRight size={16} className="text-muted-foreground/50 shrink-0" />
              )}
              {hasChildren ? (
                <button 
                  onClick={() => toggleRow(category._id)}
                  className="w-5 h-5 flex items-center justify-center rounded hover:bg-muted text-foreground transition-colors"
                >
                  {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                </button>
              ) : (
                <div className="w-5 h-5" /> // Spacer for alignment
              )}
              {category.image?.url ? (
                <img src={category.image.url} alt={category.name} className="w-9 h-9 rounded-md object-cover border border-border" />
              ) : (
                <div className="w-9 h-9 rounded-md bg-secondary flex items-center justify-center border border-border">
                  <ImageIcon size={14} className="text-muted-foreground" />
                </div>
              )}
            </div>
          </TableCell>
          <TableCell className="font-medium">
            <div className="flex items-center gap-2">
              <span className={level > 0 ? "text-muted-foreground" : "text-foreground"}>
                {category.name}
              </span>
              {level > 0 && <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/10 text-primary font-semibold">{t.admin.categories.sub}</span>}
            </div>
          </TableCell>
          <TableCell className="text-muted-foreground text-sm">
            {hasChildren ? `${category.children.length} ${t.admin.categories.tableSubcategories}` : '—'}
          </TableCell>
          <TableCell>
            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider ${category.isActive ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'}`}>
              {category.isActive ? t.admin.categories.active : t.admin.categories.inactive}
            </span>
          </TableCell>
          <TableCell className="text-right">
            <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(category)} className="h-8 w-8 hover:bg-primary/10 hover:text-primary">
              <Pencil size={15} />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => handleDeleteClick(category)} className="h-8 w-8 hover:bg-destructive/10 hover:text-destructive">
              <Trash2 size={15} />
            </Button>
          </TableCell>
        </TableRow>
        {hasChildren && isExpanded && (
          category.children.map(child => renderCategoryRow(child, level + 1))
        )}
      </Fragment>
    )
  }

  return (
    <div className="p-4 lg:p-8 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t.admin.categories.title}</h2>
          <p className="text-muted-foreground">{t.admin.categories.subtitle}</p>
        </div>
        <Button onClick={() => handleOpenDialog()} className="gap-2 h-11 px-6 shadow-lg shadow-primary/20 bg-primary hover:bg-primary/90">
          <Plus size={16} />
          {t.admin.categories.addBtn || 'Add Category'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-8">
        <Card className="border-none shadow-sm bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-lg font-bold">Category Sales Share</CardTitle>
              <CardDescription>Revenue distribution across top departments</CardDescription>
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
              <CardTitle className="text-lg font-bold">Category Performance</CardTitle>
              <CardDescription>Revenue comparison by product group</CardDescription>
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
                  <Bar dataKey="revenue" fill="#10b981" radius={[6, 6, 0, 0]} barSize={30} />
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
        <CardHeader className="pb-3 border-b border-border/50 bg-white dark:bg-slate-950">
          <CardTitle>{t.admin.categories.allCategories}</CardTitle>
          <CardDescription>{t.admin.categories.allCategoriesDesc}</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 text-[10px] font-bold uppercase tracking-widest border-b">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-64 pl-12">{t.admin.categories.tableImage}</TableHead>
                <TableHead>{t.admin.categories.tableName}</TableHead>
                <TableHead>{t.admin.categories.tableSubcategories}</TableHead>
                <TableHead>{t.admin.categories.tableStatus}</TableHead>
                <TableHead className="text-right pr-6">{t.admin.categories.tableActions}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading || isFetching ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">{t.admin.categories.loading}</TableCell>
                </TableRow>
              ) : tree.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground">{t.admin.categories.noCategories}</TableCell>
                </TableRow>
              ) : (
                tree.map(category => renderCategoryRow(category, 0))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Add / Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[450px]">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle className="text-2xl font-black">{editingCategory ? t.admin.categories.editTitle : t.admin.categories.addTitle}</DialogTitle>
              <DialogDescription>
                {editingCategory ? t.admin.categories.editDesc : t.admin.categories.addDesc}
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              {/* Image Upload */}
              <div className="flex flex-col items-center gap-3">
                <div 
                  className="w-24 h-24 rounded-2xl border-2 border-dashed border-border/80 flex items-center justify-center overflow-hidden cursor-pointer hover:border-primary/50 bg-muted/20 transition-all shadow-inner"
                  onClick={() => document.getElementById('category-image').click()}
                >
                  {previewImage ? (
                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="text-muted-foreground/60" size={24} />
                  )}
                </div>
                <Label htmlFor="category-image" className="cursor-pointer text-xs font-bold uppercase text-primary hover:text-primary/80 transition-colors">
                  {previewImage ? t.admin.categories.changeImage : t.admin.categories.uploadImage}
                </Label>
                <input 
                  type="file" 
                  id="category-image" 
                  className="hidden" 
                  accept="image/*"
                  onChange={handleImageChange}
                />
              </div>

              {/* Name */}
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.admin.categories.nameLabel} <span className="text-destructive">*</span></Label>
                <Input 
                  id="name" 
                  value={formData.name} 
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                  placeholder={t.admin.categories.namePlaceholder} 
                  required 
                  className="h-11 font-semibold"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label htmlFor="description" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.admin.categories.descLabel}</Label>
                <Input 
                  id="description" 
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                  placeholder={t.admin.categories.descPlaceholder} 
                  className="h-11"
                />
              </div>

              {/* Parent Category (Optional) */}
              <div className="space-y-1.5">
                <Label htmlFor="parentCategory" className="text-xs font-bold uppercase tracking-wider text-muted-foreground">{t.admin.categories.parentLabel}</Label>
                <select
                  id="parentCategory"
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 font-medium"
                  value={formData.parentCategory}
                  onChange={(e) => setFormData({ ...formData, parentCategory: e.target.value })}
                >
                  <option value="">{t.admin.categories.parentNone}</option>
                  {flatCategories
                    .filter(c => !editingCategory || c._id !== editingCategory._id) // Cannot be parent of itself
                    .map(c => (
                    <option key={c._id} value={c._id}>
                      {'\u00A0'.repeat(c.level * 4)}{c.level > 0 ? '↳ ' : ''}{c.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Active Toggle */}
              <div className="flex items-center justify-between mt-2 p-4 border border-border/50 bg-slate-50/50 dark:bg-slate-800/30 rounded-xl">
                <div className="space-y-0.5">
                  <Label className="text-sm font-bold">{t.admin.categories.activeLabel}</Label>
                  <p className="text-[11px] text-muted-foreground">{t.admin.categories.activeDesc}</p>
                </div>
                <Switch 
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>
            </div>

            <DialogFooter className="gap-2">
              <Button type="button" variant="ghost" onClick={() => setIsDialogOpen(false)} className="h-11">
                {t.admin.categories.cancel}
              </Button>
              <Button type="submit" disabled={isCreating || isUpdating} className="h-11 min-w-[140px] shadow-lg shadow-primary/20">
                {isCreating || isUpdating ? t.admin.categories.saving : t.admin.categories.saveCategory}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={isDeleteDialogOpen}
        onOpenChange={(open) => {
          if (!isDeleting) {
            setIsDeleteDialogOpen(open)
            if (!open) setCategoryToDelete(null)
          }
        }}
      >
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <div className="flex flex-col items-center gap-3 pt-2 pb-1">
              <div className="w-16 h-16 rounded-full bg-rose-50 border border-rose-100 flex items-center justify-center">
                <AlertTriangle size={32} className="text-rose-500" />
              </div>
              <DialogTitle className="text-2xl font-black text-center">{t.admin.categories.deleteTitle}</DialogTitle>
            </div>
            <DialogDescription className="text-center text-sm leading-relaxed px-2">
              {t.admin.categories.deleteDesc1}{' '}
              <span className="font-black text-slate-900 dark:text-white">"{categoryToDelete?.name}"</span>.
              {categoryToDelete?.children?.length > 0 && (
                <span className="flex items-center gap-1.5 justify-center mt-4 px-4 py-3 rounded-xl bg-amber-50 border border-amber-100 text-amber-700 text-[11px] font-bold uppercase tracking-wider">
                  <AlertTriangle size={14} />
                  {t.admin.categories.deleteDesc2}
                </span>
              )}
              <span className="block mt-4 text-muted-foreground text-[10px] uppercase font-bold tracking-widest">{t.admin.categories.deleteDesc3}</span>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 pt-4">
            <Button
              variant="outline"
              className="flex-1 h-11"
              onClick={() => { setIsDeleteDialogOpen(false); setCategoryToDelete(null) }}
              disabled={isDeleting}
            >
              {t.admin.categories.cancel}
            </Button>
            <Button
              variant="destructive"
              className="flex-1 h-11 shadow-lg shadow-rose-200"
              onClick={handleConfirmDelete}
              disabled={isDeleting}
            >
              {isDeleting ? t.admin.categories.deleting : t.admin.categories.confirmDelete}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
