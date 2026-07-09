import { useState, useEffect } from 'react'
import { toast } from 'react-hot-toast'
import { 
  UploadCloud, X, Plus, Trash2, 
  Settings, Info, Image as ImageIcon, 
  BarChart3, Globe, Type, Video,
  LayoutGrid
} from 'lucide-react'
import { 
  useCreateProductMutation, 
  useUpdateProductMutation,
  useGetAdminBrandsQuery 
} from '@/features/admin/products/adminProductsApi'
import { useGetCategoriesQuery } from '@/features/categories/categoriesApi'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select"
import { cn } from '@/lib/utils'

const SIZES = ['XS','S','M','L','XL','XXL','XXXL','Free Size']

export default function ProductForm({ initialData, onSuccess }) {
  const [activeTab, setActiveTab] = useState('general')
  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation()
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation()
  const { data: catData } = useGetCategoriesQuery()
  const { data: brandData } = useGetAdminBrandsQuery()
  
  const categories = catData?.data?.categories || []
  const brandsList = brandData?.data?.brands || []
  const isLoading = isCreating || isUpdating

  // Enhanced Form State
  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    sku: '',
    description: '',
    shortDescription: '',
    basePrice: '',
    discountedPrice: '',
    category: '',
    subCategory: '',
    brand: '',
    gender: 'Unisex',
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    videoUrl: '',
    weight: 0.5,
    displayOrder: 0,
    metaTitle: '',
    metaDescription: '',
    tags: '',
  })

  // Variants State
  const [variants, setVariants] = useState([])
  const [imageFiles, setImageFiles] = useState([])
  const [existingImages, setExistingImages] = useState([])

  useEffect(() => {
    if (initialData) {
      setFormData({
        name: initialData.name || '',
        slug: initialData.slug || '',
        sku: initialData.sku || '',
        description: initialData.description || '',
        shortDescription: initialData.shortDescription || '',
        basePrice: initialData.basePrice || '',
        discountedPrice: initialData.discountedPrice || '',
        category: initialData.category?._id || initialData.category || '',
        subCategory: initialData.subCategory?._id || initialData.subCategory || '',
        brand: initialData.brand?._id || initialData.brand || '',
        gender: initialData.gender || 'Unisex',
        isActive: initialData.isActive ?? true,
        isFeatured: initialData.isFeatured || false,
        isNewArrival: initialData.isNewArrival || false,
        videoUrl: initialData.videoUrl || '',
        weight: initialData.weight || 0.5,
        displayOrder: initialData.displayOrder || 0,
        metaTitle: initialData.metaTitle || '',
        metaDescription: initialData.metaDescription || '',
        tags: initialData.tags?.join(', ') || '',
      })
      setVariants(initialData.variants || [])
      setExistingImages(initialData.images || [])
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  // --- Variant Handlers ---
  const addVariant = () => {
    setVariants([...variants, { size: 'M', color: 'Black', colorHex: '#000000', stock: 0, additionalPrice: 0 }])
  }

  const updateVariant = (index, field, value) => {
    const newVariants = [...variants]
    newVariants[index][field] = value
    setVariants(newVariants)
  }

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index))
  }

  // --- Image Handlers ---
  const handleFileChange = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      setImageFiles(prev => [...prev, ...files])
    }
  }

  const togglePrimaryImage = (idx, isExisting = true) => {
    if (isExisting) {
      setExistingImages(existingImages.map((img, i) => ({ ...img, isPrimary: i === idx })))
      setImageFiles(imageFiles.map(img => ({ ...img, isPrimary: false })))
    } else {
      setImageFiles(imageFiles.map((img, i) => ({ ...img, isPrimary: i === idx })))
      setExistingImages(existingImages.map(img => ({ ...img, isPrimary: false })))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.category || !formData.basePrice) {
      return toast.error("Required fields are missing")
    }

    const payload = new FormData()
    // Process tags array
    const tagsArray = formData.tags.split(',').map(tag => tag.trim()).filter(Boolean)
    
    Object.keys(formData).forEach(key => {
      if (key === 'tags') {
        tagsArray.forEach(tag => payload.append('tags', tag))
      } else {
        payload.append(key, formData[key])
      }
    })
    
    payload.append('variants', JSON.stringify(variants))
    payload.append('existingImages', JSON.stringify(existingImages))
    imageFiles.forEach(file => payload.append('images', file))

    try {
      if (initialData) {
        await updateProduct({ id: initialData._id, formData: payload }).unwrap()
        toast.success("Professional Catalog Updated")
      } else {
        await createProduct(payload).unwrap()
        toast.success("New Catalog Created Successfully")
      }
      onSuccess?.()
    } catch (err) {
      toast.error(err?.data?.message || "Operation Failed")
    }
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border overflow-hidden">
      <form onSubmit={handleSubmit}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <div className="px-6 pt-6 border-b bg-slate-50/50 dark:bg-slate-800/50">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold tracking-tight">Product Studio</h2>
                <p className="text-xs text-muted-foreground uppercase font-semibold">Craft your professional inventory item</p>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => onSuccess?.()}>Cancel</Button>
                <Button type="submit" size="sm" disabled={isLoading} className="shadow-lg shadow-primary/20">
                  {isLoading ? 'Processing...' : initialData ? 'Sync Changes' : 'Publish Product'}
                </Button>
              </div>
            </div>

            <TabsList className="bg-transparent h-auto p-0 gap-8">
              <TabsTrigger value="general" className="pb-3 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-bold text-xs uppercase tracking-widest">
                <Info className="w-4 h-4 mr-2" /> General
              </TabsTrigger>
              <TabsTrigger value="variants" className="pb-3 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-bold text-xs uppercase tracking-widest">
                <Settings className="w-4 h-4 mr-2" /> Variants
              </TabsTrigger>
              <TabsTrigger value="images" className="pb-3 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-bold text-xs uppercase tracking-widest">
                <ImageIcon className="w-4 h-4 mr-2" /> Media
              </TabsTrigger>
              <TabsTrigger value="seo" className="pb-3 rounded-none border-b-2 border-transparent data-[state=active]:border-primary data-[state=active]:bg-transparent font-bold text-xs uppercase tracking-widest">
                <Globe className="w-4 h-4 mr-2" /> SEO & Guide
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="p-8">
            {/* --- GENERAL TAB --- */}
            <TabsContent value="general" className="mt-0 space-y-8 animate-in fade-in-50">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider text-slate-500">Product Identity</Label>
                    <Input name="name" value={formData.name} onChange={handleChange} placeholder="Elegant Silk Dress" className="h-12 text-lg font-medium" />
                  </div>

                  {/* SKU only row */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">SKU Code</Label>
                    <Input name="sku" value={formData.sku} onChange={handleChange} placeholder="PRD-001" />
                  </div>

                  {/* Category + Brand — same style */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider">Category <span className="text-red-500">*</span></Label>
                      <Select value={formData.category} onValueChange={(val) => setFormData(p => ({ ...p, category: val }))}>
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select Category" />
                        </SelectTrigger>
                        <SelectContent>
                          {categories.map(cat => (
                            <SelectItem key={cat._id} value={cat._id}>
                              <div className="flex items-center gap-2">
                                {cat.image?.url && <img src={cat.image.url} className="w-4 h-4 rounded object-cover" />}
                                <span>{cat.name}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-xs font-bold uppercase tracking-wider">Brand</Label>
                      <Select
                        value={formData.brand || '__none__'}
                        onValueChange={(val) => setFormData(p => ({ ...p, brand: val === '__none__' ? '' : val }))}
                      >
                        <SelectTrigger className="h-10">
                          <SelectValue placeholder="Select Brand">
                            {formData.brand && brandsList.find(b => b._id === formData.brand) && (
                              <div className="flex items-center gap-2">
                                {brandsList.find(b => b._id === formData.brand)?.logo?.url
                                  ? <img src={brandsList.find(b => b._id === formData.brand).logo.url} className="w-4 h-4 rounded object-cover" />
                                  : <div className="w-4 h-4 rounded bg-primary/20 flex items-center justify-center text-[8px] font-bold text-primary">
                                      {brandsList.find(b => b._id === formData.brand)?.name?.[0]}
                                    </div>
                                }
                                <span>{brandsList.find(b => b._id === formData.brand)?.name}</span>
                              </div>
                            )}
                          </SelectValue>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="__none__">
                            <span className="text-muted-foreground italic">No Brand</span>
                          </SelectItem>
                          {brandsList.filter(b => b.isActive).map(b => (
                            <SelectItem key={b._id} value={b._id}>
                              <div className="flex items-center gap-2">
                                {b.logo?.url
                                  ? <img src={b.logo.url} alt={b.name} className="w-5 h-5 rounded object-cover border" />
                                  : <div className="w-5 h-5 rounded bg-primary/10 flex items-center justify-center text-[9px] font-bold text-primary border">
                                      {b.name?.[0]}
                                    </div>
                                }
                                <div className="flex flex-col">
                                  <span className="font-semibold text-sm leading-tight">{b.name}</span>
                                  <span className="text-[10px] text-muted-foreground">{b.country}</span>
                                </div>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  {/* Gender */}
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Target Gender</Label>
                    <Select value={formData.gender} onValueChange={(val) => setFormData(p => ({ ...p, gender: val }))}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {['Men', 'Women', 'Kids', 'Unisex'].map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2 p-4 border rounded-xl bg-slate-50/50">
                      <Label className="text-xs font-bold uppercase text-primary">Base Price</Label>
                      <Input type="number" name="basePrice" value={formData.basePrice} onChange={handleChange} className="border-none bg-transparent text-xl font-bold h-auto p-0 focus-visible:ring-0" placeholder="0.00" />
                    </div>
                    <div className="space-y-2 p-4 border rounded-xl bg-emerald-50/30">
                      <Label className="text-xs font-bold uppercase text-emerald-600">Sale Price</Label>
                      <Input type="number" name="discountedPrice" value={formData.discountedPrice} onChange={handleChange} className="border-none bg-transparent text-xl font-bold h-auto p-0 focus-visible:ring-0 text-emerald-600" placeholder="Optional" />
                    </div>
                  </div>

                  <div className="space-y-4 pt-4">
                    <div className="flex items-center justify-between p-4 border rounded-xl">
                      <div className="flex flex-col"><span className="text-sm font-bold">Featured Product</span><span className="text-xs text-muted-foreground">Highlight on homepage</span></div>
                      <Switch checked={formData.isFeatured} onCheckedChange={(val) => setFormData(p => ({ ...p, isFeatured: val }))} />
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-xl">
                      <div className="flex flex-col"><span className="text-sm font-bold">New Arrival</span><span className="text-xs text-muted-foreground">Display badge</span></div>
                      <Switch checked={formData.isNewArrival} onCheckedChange={(val) => setFormData(p => ({ ...p, isNewArrival: val }))} />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Short Story (Highlight points)</Label>
                <Input name="shortDescription" value={formData.shortDescription} onChange={handleChange} placeholder="Few words to grab attention..." />
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Detailed Description</Label>
                <Textarea name="description" value={formData.description} onChange={handleChange} className="min-h-[150px] leading-relaxed" />
              </div>
            </TabsContent>


            {/* --- VARIANTS TAB --- */}
            <TabsContent value="variants" className="mt-0 space-y-6 animate-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between">
                <div><h3 className="font-bold">Multi-Variant Management</h3><p className="text-xs text-muted-foreground">Define different sizes, colors and stock levels</p></div>
                <Button type="button" onClick={addVariant} size="sm" className="gap-2"><Plus size={16} /> Add Variant</Button>
              </div>

              <div className="border rounded-2xl overflow-hidden shadow-sm">
                <Table>
                  <TableHeader className="bg-slate-50 dark:bg-slate-800/50">
                    <TableRow>
                      <TableHead className="text-[10px] font-bold uppercase">Size</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase">Color / Hex</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase text-center">Stock Units</TableHead>
                      <TableHead className="text-[10px] font-bold uppercase text-center">Price Markup</TableHead>
                      <TableHead className="text-right"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {variants.length === 0 ? (
                      <TableRow><TableCell colSpan={5} className="h-32 text-center text-muted-foreground">No variants added. Click "Add Variant" to start.</TableCell></TableRow>
                    ) : variants.map((v, idx) => (
                      <TableRow key={idx} className="group">
                        <TableCell>
                          <select className="bg-transparent text-sm font-bold focus:outline-none" value={v.size} onChange={(e) => updateVariant(idx, 'size', e.target.value)}>
                            {SIZES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Input value={v.color} onChange={(e) => updateVariant(idx, 'color', e.target.value)} className="h-8 text-xs w-24" placeholder="Black" />
                            <input type="color" value={v.colorHex} onChange={(e) => updateVariant(idx, 'colorHex', e.target.value)} className="w-8 h-8 rounded-lg cursor-pointer border-none p-0" />
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <Input type="number" value={v.stock} onChange={(e) => updateVariant(idx, 'stock', parseInt(e.target.value))} className="h-8 text-xs w-20 mx-auto text-center font-bold" />
                        </TableCell>
                        <TableCell className="text-center">
                          <Input type="number" value={v.additionalPrice} onChange={(e) => updateVariant(idx, 'additionalPrice', parseInt(e.target.value))} className="h-8 text-xs w-20 mx-auto text-center" placeholder="+0" />
                        </TableCell>
                        <TableCell className="text-right">
                          <Button type="button" variant="ghost" size="icon" onClick={() => removeVariant(idx)} className="text-rose-500 opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* --- IMAGES TAB --- */}
            <TabsContent value="images" className="mt-0 space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <Label className="text-xs font-bold uppercase tracking-wider">Product Gallery (Max 6)</Label>
                  <div className="border-2 border-dashed rounded-3xl p-10 flex flex-col items-center justify-center bg-slate-50/50 hover:bg-slate-50 transition-all cursor-pointer group" onClick={() => document.getElementById('media-upload').click()}>
                    <div className="p-4 bg-white rounded-full shadow-sm group-hover:scale-110 transition-transform mb-4"><UploadCloud className="w-8 h-8 text-primary" /></div>
                    <span className="font-bold">Drop or Browse Images</span>
                    <span className="text-[10px] text-muted-foreground uppercase mt-2 tracking-widest">JPG, WEBP, PNG (MAX 2MB)</span>
                    <input id="media-upload" type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
                  </div>
                  
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider"><Video className="w-3 h-3 inline mr-1" /> Product Video URL</Label>
                    <Input name="videoUrl" value={formData.videoUrl} onChange={handleChange} placeholder="YouTube or Facebook link..." />
                  </div>
                </div>

                <div className="space-y-4">
                  <Label className="text-xs font-bold uppercase tracking-wider">Arrangement & Primary</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {existingImages.map((img, i) => (
                      <div key={i} className={cn("relative aspect-square rounded-xl border-2 overflow-hidden group transition-all", img.isPrimary ? "border-primary shadow-lg" : "border-transparent shadow-sm")}>
                        <img src={img.url} className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                          <Button type="button" size="icon" variant="secondary" className="h-7 w-7" onClick={() => togglePrimaryImage(i, true)}><LayoutGrid size={12} /></Button>
                          <Button type="button" size="icon" variant="destructive" className="h-7 w-7" onClick={() => setExistingImages(p => p.filter((_, idx) => idx !== i))}><Trash2 size={12} /></Button>
                        </div>
                        {img.isPrimary && <Badge className="absolute top-2 left-2 text-[8px] px-1 py-0 bg-primary">MAIN</Badge>}
                      </div>
                    ))}
                    {imageFiles.map((file, i) => (
                      <div key={`new-${i}`} className={cn("relative aspect-square rounded-xl border-2 overflow-hidden group animate-in zoom-in-75", file.isPrimary ? "border-primary" : "border-dashed border-slate-300")}>
                        <img src={URL.createObjectURL(file)} className="w-full h-full object-cover opacity-60" />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Button type="button" size="icon" variant="secondary" className="h-7 w-7" onClick={() => togglePrimaryImage(i, false)}><Plus size={12} /></Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* --- SEO TAB --- */}
            <TabsContent value="seo" className="mt-0 space-y-8 animate-in slide-in-from-right-4 duration-300">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div className="flex items-center gap-2 mb-2"><Globe className="w-4 h-4 text-primary" /><h3 className="font-bold uppercase text-xs tracking-widest">Search Engine Optimization</h3></div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase">Meta Title (Max 60 chars)</Label>
                    <Input name="metaTitle" value={formData.metaTitle} onChange={handleChange} maxLength={60} placeholder="Optimized title for Google" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase">Meta Description (Max 160 chars)</Label>
                    <Textarea name="metaDescription" value={formData.metaDescription} onChange={handleChange} maxLength={160} placeholder="Compelling summary for search results" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-[10px] font-bold uppercase">Keywords / Tags (Comma separated)</Label>
                    <Input name="tags" value={formData.tags} onChange={handleChange} placeholder="Summer, Cotton, Men, Sale" />
                  </div>
                </div>

                <div className="space-y-6 bg-slate-50 dark:bg-slate-800/40 p-6 rounded-2xl border">
                   <div className="flex items-center gap-2 mb-2"><BarChart3 className="w-4 h-4 text-primary" /><h3 className="font-bold uppercase text-xs tracking-widest">Shipping & Sort</h3></div>
                   <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase">Weight (KG)</Label>
                        <Input type="number" step="0.1" name="weight" value={formData.weight} onChange={handleChange} />
                      </div>
                      <div className="space-y-2">
                        <Label className="text-[10px] font-bold uppercase">Display Order</Label>
                        <Input type="number" name="displayOrder" value={formData.displayOrder} onChange={handleChange} />
                      </div>
                   </div>
                   <Separator className="my-4" />
                   <div className="p-4 bg-white dark:bg-slate-900 rounded-xl border border-dashed text-center">
                      <Type className="w-6 h-6 mx-auto mb-2 text-muted-foreground" />
                      <p className="text-xs font-bold uppercase">Interactive Size Guide</p>
                      <p className="text-[10px] text-muted-foreground mt-1">Coming soon in next module update.</p>
                   </div>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </form>
    </div>
  )
}

function Table({ children, className }) {
  return <div className={cn("w-full overflow-x-auto", className)}><table className="w-full text-sm text-left">{children}</table></div>
}
function TableHeader({ children, className }) {
  return <thead className={cn("bg-slate-50 dark:bg-slate-800/50", className)}>{children}</thead>
}
function TableRow({ children, className, onClick }) {
  return <tr onClick={onClick} className={cn("border-b hover:bg-muted/50 transition-colors", className)}>{children}</tr>
}
function TableHead({ children, className }) {
  return <th className={cn("px-4 py-3 font-medium text-muted-foreground", className)}>{children}</th>
}
function TableBody({ children }) {
  return <tbody>{children}</tbody>
}
function TableCell({ children, className, colSpan }) {
  return <td colSpan={colSpan} className={cn("px-4 py-3", className)}>{children}</td>
}
