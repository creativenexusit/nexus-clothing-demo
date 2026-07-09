import { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, UploadCloud, X, Plus, Package } from 'lucide-react'
import { toast } from 'react-hot-toast'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { useLanguage } from '@/components/LanguageProvider'

import { useCreateProductMutation, useUpdateProductMutation, useGetAdminProductByIdQuery, useGetAdminBrandsQuery } from '@/features/admin/products/adminProductsApi'
import { useGetAdminCategoryTreeQuery } from '@/features/admin/categories/adminCategoriesApi'

// Flatten tree for select dropdown
const flattenTree = (nodes, level = 0) => {
  return nodes.reduce((acc, node) => {
    acc.push({ ...node, level })
    if (node.children && node.children.length > 0) {
      acc.push(...flattenTree(node.children, level + 1))
    }
    return acc
  }, [])
}

export default function AdminAddProduct() {
  const { t, lang } = useLanguage()
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = !!id

  const [createProduct, { isLoading: isCreating }] = useCreateProductMutation()
  const [updateProduct, { isLoading: isUpdating }] = useUpdateProductMutation()
  const { data: catData, isLoading: isLoadingCategories } = useGetAdminCategoryTreeQuery()
  const { data: brandData, isLoading: isLoadingBrands } = useGetAdminBrandsQuery()
  
  const tree = catData?.data?.tree || []
  const categories = flattenTree(tree)
  const brandsList = brandData?.data?.brands || []
  const isLoading = isCreating || isUpdating

  // Form State
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    brand: '',
    basePrice: '',
    discountPrice: '',
    purchaseCost: '',
    weight: '0.5',
    category: '',
    videoUrl: '',
    isActive: true,
    isFeatured: false,
    isNewArrival: false,
    tags: '',
    metaTitle: '',
    metaDescription: ''
  })

  // Profit Margin Calculation
  const sellingPrice = Number(formData.discountPrice) > 0 ? Number(formData.discountPrice) : Number(formData.basePrice)
  const costPrice = Number(formData.purchaseCost) || 0
  const profitMargin = sellingPrice > 0 && costPrice > 0 
    ? ((sellingPrice - costPrice) / sellingPrice * 100).toFixed(1)
    : 0

  // Grouped Variants State
  const [groupedVariants, setGroupedVariants] = useState([
    { size: 'M', colors: [{ color: '', stock: 0 }] }
  ])

  // File Upload State
  const [imageFiles, setImageFiles] = useState([])
  const [existingImages, setExistingImages] = useState([])
  const [selectedPreviewIndex, setSelectedPreviewIndex] = useState(0)

  // Fetch product for editing
  const { data: productData, isLoading: isLoadingProduct, error: productError } = useGetAdminProductByIdQuery(id, { skip: !isEditing })

  // Error handling for fetching
  useEffect(() => {
    if (productError) {
      console.error('Product Fetch Error:', productError)
      toast.error(lang === 'bn' ? 'প্রোডাক্ট ডাটা লোড করতে ব্যর্থ হয়েছে' : 'Failed to load product data')
    }
  }, [productError, lang])

  useEffect(() => {
    if (isEditing && productData?.data?.product) {
      const p = productData.data.product
      console.log('Populating Form with:', p.name)
      setFormData({
        name: p.name || '',
        description: p.description || '',
        brand: (p.brand?._id || p.brand || '').toString(),
        basePrice: p.basePrice || '',
        discountPrice: p.discountedPrice || '', 
        purchaseCost: p.purchaseCost || '',
        weight: p.weight || '0.5',
        category: (p.category?._id || p.category || '').toString(),
        videoUrl: p.videoUrl || '',
        isActive: p.isActive !== false,
        isFeatured: !!p.isFeatured,
        isNewArrival: !!p.isNewArrival,
        tags: Array.isArray(p.tags) ? p.tags.join(', ') : (p.tags || ''),
        metaTitle: p.metaTitle || '',
        metaDescription: p.metaDescription || '',
      })
      
      if (p.variants && Array.isArray(p.variants)) {
        const grouped = []
        p.variants.forEach(v => {
          let group = grouped.find(g => g.size === v.size)
          if (!group) {
            group = { size: v.size, colors: [] }
            grouped.push(group)
          }
          group.colors.push({ color: v.color, stock: v.stock })
        })
        setGroupedVariants(grouped.length > 0 ? grouped : [{ size: 'M', colors: [{ color: '', stock: 0 }] }])
      }
      
      if (p.images && p.images.length > 0) {
        setExistingImages(p.images)
      }
    }
  }, [productData, isEditing])

  // Combined images for preview
  const allPreviews = [
    ...existingImages.map((img, idx) => ({ type: 'existing', url: img.url, originalIndex: idx })),
    ...imageFiles.map((file, idx) => ({ type: 'new', url: URL.createObjectURL(file), originalIndex: idx }))
  ]

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const addSizeGroup = () => {
    setGroupedVariants([...groupedVariants, { size: 'M', colors: [{ color: '', stock: 0 }] }])
  }

  const removeSizeGroup = (groupIndex) => {
    if (groupedVariants.length === 1) return toast.error(lang === 'bn' ? 'অন্তত একটি সাইজ থাকতে হবে' : 'At least one size is required')
    setGroupedVariants(groupedVariants.filter((_, i) => i !== groupIndex))
  }

  const handleSizeChange = (groupIndex, newSize) => {
    const newGroups = [...groupedVariants]
    newGroups[groupIndex] = { ...newGroups[groupIndex], size: newSize }
    setGroupedVariants(newGroups)
  }

  const addColorToGroup = (groupIndex) => {
    const newGroups = [...groupedVariants]
    newGroups[groupIndex] = { 
      ...newGroups[groupIndex], 
      colors: [...newGroups[groupIndex].colors, { color: '', stock: 0 }] 
    }
    setGroupedVariants(newGroups)
  }

  const removeColorFromGroup = (groupIndex, colorIndex) => {
    const newGroups = [...groupedVariants]
    if (newGroups[groupIndex].colors.length === 1) {
      return toast.error(lang === 'bn' ? 'এই সাইজে অন্তত একটি কালার থাকতে হবে' : 'At least one color is required for this size')
    }
    newGroups[groupIndex] = {
      ...newGroups[groupIndex],
      colors: newGroups[groupIndex].colors.filter((_, i) => i !== colorIndex)
    }
    setGroupedVariants(newGroups)
  }

  const handleColorChange = (groupIndex, colorIndex, field, value) => {
    const newGroups = [...groupedVariants]
    const newColors = [...newGroups[groupIndex].colors]
    newColors[colorIndex] = { ...newColors[colorIndex], [field]: value }
    newGroups[groupIndex] = { ...newGroups[groupIndex], colors: newColors }
    setGroupedVariants(newGroups)
  }

  const handleFileChange = (e) => {
    if (e.target.files) {
      const files = Array.from(e.target.files)
      if (files.length + existingImages.length + imageFiles.length > 6) {
        return toast.error("সর্বোচ্চ ৬টি ছবি আপলোড করা যাবে")
      }
      setImageFiles(prev => [...prev, ...files])
    }
  }

  const removeNewFile = (idx) => {
    setImageFiles(prev => prev.filter((_, i) => i !== idx))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name || !formData.category || !formData.basePrice) {
      return toast.error(lang === 'bn' ? 'নাম, ক্যাটাগরি এবং মূল মূল্য আবশ্যক' : 'Name, category and base price are required')
    }

    const flatVariants = []
    groupedVariants.forEach(group => {
      group.colors.forEach(c => {
        if (group.size && c.color) {
          flatVariants.push({ size: group.size, color: c.color, stock: Number(c.stock) || 0 })
        }
      })
    })

    if (flatVariants.length === 0) {
      return toast.error(lang === 'bn' ? 'দয়া করে অন্তত একটি ভেরিয়েন্ট যোগ করুন' : 'Please add at least one product variant')
    }

    const payload = new FormData()
    payload.append('name', formData.name)
    payload.append('description', formData.description)
    payload.append('brand', formData.brand)
    payload.append('basePrice', formData.basePrice)
    if (formData.discountPrice) payload.append('discountedPrice', formData.discountPrice)
    if (formData.purchaseCost) payload.append('purchaseCost', formData.purchaseCost)
    if (formData.weight) payload.append('weight', formData.weight)
    if (formData.videoUrl) payload.append('videoUrl', formData.videoUrl)
    payload.append('category', formData.category)
    payload.append('isActive', formData.isActive)
    payload.append('isFeatured', formData.isFeatured)
    payload.append('isNewArrival', formData.isNewArrival)
    if (formData.tags) payload.append('tags', formData.tags)
    if (formData.metaTitle) payload.append('metaTitle', formData.metaTitle)
    if (formData.metaDescription) payload.append('metaDescription', formData.metaDescription)
    
    // Add variants as a JSON string
    payload.append('variants', JSON.stringify(flatVariants))

    // Append new images
    imageFiles.forEach(file => {
      payload.append('images', file)
    })
    
    // Send existing images as JSON string (so backend knows which ones to keep)
    if (existingImages.length > 0) {
      payload.append('existingImages', JSON.stringify(existingImages))
    }

    try {
      if (isEditing) {
        await updateProduct({ id, formData: payload }).unwrap()
        toast.success(t.admin.addProduct.toastSuccess)
      } else {
        await createProduct(payload).unwrap()
        toast.success(t.admin.addProduct.toastSuccess)
      }
      navigate('/admin/products')
    } catch (err) {
      toast.error(err?.data?.message || t.admin.addProduct.toastError)
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto pb-10">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="rounded-full shrink-0">
          <ArrowLeft size={18} />
        </Button>
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{isEditing ? t.admin.addProduct.editTitle : t.admin.addProduct.title}</h2>
          <p className="text-muted-foreground">
            {isEditing ? t.admin.addProduct.editSubtitle : t.admin.addProduct.subtitle}
          </p>
        </div>
      </div>

      {(isEditing && isLoadingProduct) ? (
        <div className="py-20 flex flex-col items-center justify-center text-muted-foreground">
          <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mb-4" />
          <p>{lang === 'bn' ? 'প্রোডাক্ট ডাটা লোড হচ্ছে...' : 'Loading product data...'}</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          
          {/* Left Column - Main Details */}
        <div className="xl:col-span-2 space-y-8">
          
          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{t.admin.addProduct.generalInfo}</CardTitle>
              <CardDescription>{t.admin.addProduct.generalInfoDesc}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">{t.admin.addProduct.nameLabel}</Label>
                <Input id="name" name="name" value={formData.name} onChange={handleChange} placeholder={t.admin.addProduct.namePlaceholder} required className="h-12" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">{t.admin.addProduct.descLabel}</Label>
                <div className="bg-background rounded-md border">
                  <ReactQuill 
                    theme="snow"
                    value={formData.description}
                    onChange={(content) => setFormData(prev => ({ ...prev, description: content }))}
                    placeholder={lang === 'bn' ? 'আপনার পণ্যটি সুন্দরভাবে বর্ণনা করুন...' : 'Describe your product beautifully...'}
                    className="h-48 mb-12"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="brand">{t.admin.addProduct.brandLabel}</Label>
                <Select 
                  value={formData.brand || "__none__"} 
                  onValueChange={(val) => setFormData(prev => ({ ...prev, brand: val === "__none__" ? "" : val }))}
                >
                  <SelectTrigger className="h-12">
                    <SelectValue>
                      {formData.brand && brandsList.find(b => b._id === formData.brand) ? (
                        <div className="flex items-center gap-2">
                          {brandsList.find(b => b._id === formData.brand)?.logo?.url && (
                            <img src={brandsList.find(b => b._id === formData.brand).logo.url} className="w-5 h-5 rounded object-cover" alt="" />
                          )}
                          <span className="font-medium">{brandsList.find(b => b._id === formData.brand)?.name}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">{lang === 'bn' ? 'ব্র্যান্ড নির্বাচন করুন' : 'Select Brand'}</span>
                      )}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">
                      <span className="text-muted-foreground italic">{lang === 'bn' ? 'কোনো ব্র্যান্ড নেই' : 'No Brand'}</span>
                    </SelectItem>
                    {brandsList.map(b => (
                      <SelectItem key={b._id} value={b._id}>
                        <div className="flex items-center gap-2">
                          {b.logo?.url ? (
                            <img src={b.logo.url} className="w-6 h-6 rounded object-cover border" alt={b.name} />
                          ) : (
                            <div className="w-6 h-6 rounded bg-primary/10 flex items-center justify-center text-[10px] font-bold text-primary border">
                              {b.name?.[0]}
                            </div>
                          )}
                          <div className="flex flex-col">
                            <span className="font-medium text-sm leading-tight">{b.name}</span>
                            <span className="text-[10px] text-muted-foreground">{b.country}</span>
                          </div>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm">
            <CardHeader>
              <CardTitle>{t.admin.addProduct.mediaInfo}</CardTitle>
              <CardDescription>{t.admin.addProduct.mediaInfoDesc}</CardDescription>
            </CardHeader>
            <CardContent>
              {/* 5-Slot Image Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {[0, 1, 2, 3, 4].map((i) => {
                  const preview = allPreviews[i];
                  const isMain = i === 0;
                  
                  if (preview) {
                    // Filled Slot
                    return (
                      <div 
                        key={`filled-${i}`} 
                        className={`relative rounded-xl overflow-hidden border group bg-background shadow-sm ${isMain ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'}`}
                      >
                        <img 
                          src={preview.url} 
                          className="w-full h-full object-cover transition-transform group-hover:scale-105" 
                          alt={`Product Image ${i + 1}`} 
                        />
                        {isMain && (
                          <div className="absolute top-3 left-3">
                            <Badge className="bg-primary/90 text-primary-foreground backdrop-blur-sm">{lang === 'bn' ? 'প্রধান কভার' : 'Primary Cover'}</Badge>
                          </div>
                        )}
                        <button 
                          type="button" 
                          onClick={(e) => {
                            e.stopPropagation();
                            if (preview.type === 'existing') {
                              setExistingImages(prev => prev.filter((_, idx) => idx !== preview.originalIndex))
                            } else {
                              removeNewFile(preview.originalIndex)
                            }
                          }} 
                          className="absolute top-2 right-2 bg-black/60 hover:bg-destructive text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-all shadow-md"
                          title="Remove Image"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    );
                  } else {
                    // Empty Slot
                    return (
                      <div 
                        key={`empty-${i}`} 
                        onClick={() => document.getElementById('image-upload').click()} 
                        className={`relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-border hover:border-primary/50 cursor-pointer bg-muted/10 hover:bg-muted/30 transition-all ${isMain ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'}`}
                      >
                        <div className={`rounded-full flex items-center justify-center mb-2 ${isMain ? 'w-12 h-12 bg-primary/10' : 'w-8 h-8 bg-muted'}`}>
                          <UploadCloud className={`${isMain ? 'w-6 h-6 text-primary' : 'w-4 h-4 text-muted-foreground'}`} />
                        </div>
                        <span className={`font-medium text-muted-foreground ${isMain ? 'text-sm' : 'text-[10px] uppercase tracking-wider'}`}>
                          {isMain ? t.admin.addProduct.addCover : t.admin.addProduct.addImage}
                        </span>
                      </div>
                    );
                  }
                })}
              </div>

              <input id="image-upload" type="file" multiple accept="image/*" className="hidden" onChange={handleFileChange} />
            </CardContent>

            <div className="h-px bg-border w-full my-4"></div>

            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="videoUrl">{t.admin.addProduct.videoLabel}</Label>
                <div className="relative">
                  <Input 
                    id="videoUrl" 
                    name="videoUrl" 
                    value={formData.videoUrl} 
                    onChange={handleChange} 
                    className="h-12 pl-10" 
                    placeholder={lang === 'bn' ? 'যেমন: https://youtube.com/watch?v=... অথবা ফেসবুক ভিডিও লিংক' : 'e.g. https://youtube.com/watch?v=...'} 
                  />
                  <div className="absolute left-3 top-3 text-muted-foreground">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="23 7 16 12 23 17 23 7"></polygon><rect x="1" y="5" width="15" height="14" rx="2" ry="2"></rect></svg>
                  </div>
                </div>
                <p className="text-xs text-muted-foreground">{t.admin.addProduct.videoDesc}</p>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 border-b pb-4">
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>{t.admin.addProduct.variantsInfo}</CardTitle>
                  <CardDescription>{t.admin.addProduct.variantsInfoDesc}</CardDescription>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={addSizeGroup} className="gap-2">
                  <Plus size={16} /> {lang === 'bn' ? 'নতুন সাইজ যোগ করুন' : 'Add Size'}
                </Button>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y border-b">
                {groupedVariants.map((group, groupIndex) => (
                  <div key={groupIndex} className="p-4 sm:p-6 bg-background space-y-4">
                    {/* Size Header */}
                    <div className="flex items-center justify-between gap-3 pb-3 border-b border-border/40">
                      <div className="flex items-center gap-3 flex-1">
                        <Label className="text-sm font-semibold text-foreground whitespace-nowrap">{t.admin.addProduct.sizeLabel}</Label>
                        <select 
                          value={group.size} 
                          onChange={(e) => handleSizeChange(groupIndex, e.target.value)}
                          className="flex h-9 w-24 sm:w-40 rounded-md border border-input bg-background px-3 py-1 text-sm font-medium ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'XXXL', 'Free Size'].map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                      <Button type="button" variant="ghost" size="sm" className="h-9 px-2 sm:px-3 text-destructive hover:bg-destructive/10 shrink-0" onClick={() => removeSizeGroup(groupIndex)}>
                        <X size={16} className="sm:mr-1" /> <span className="hidden sm:inline">{lang === 'bn' ? 'সাইজ মুছুন' : 'Remove Size'}</span>
                      </Button>
                    </div>

                    {/* Colors & Stock List */}
                    <div className="pl-1 sm:pl-4 border-l-2 border-primary/20 space-y-3">
                      {group.colors.map((colorItem, colorIndex) => (
                        <div key={colorIndex} className="flex items-end gap-2 sm:gap-4">
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <Label className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">{t.admin.addProduct.colorLabel}</Label>
                            <Input 
                              value={colorItem.color} 
                              onChange={(e) => handleColorChange(groupIndex, colorIndex, 'color', e.target.value)} 
                              placeholder={lang === 'bn' ? 'Black, Red...' : 'Black, Red...'} 
                              className="h-9 text-sm"
                            />
                          </div>
                          <div className="w-20 sm:w-32 shrink-0 space-y-1.5">
                            <Label className="text-[10px] sm:text-xs text-muted-foreground uppercase tracking-wider">{t.admin.addProduct.stockLabel}</Label>
                            <Input 
                              type="number" 
                              min="0" 
                              value={colorItem.stock} 
                              onChange={(e) => handleColorChange(groupIndex, colorIndex, 'stock', parseInt(e.target.value) || 0)} 
                              className="h-9 text-sm px-2 sm:px-3"
                            />
                          </div>
                          <Button 
                            type="button" 
                            variant="ghost" 
                            size="icon"
                            className="h-9 w-9 shrink-0 text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                            onClick={() => removeColorFromGroup(groupIndex, colorIndex)}
                          >
                            <X size={16} />
                          </Button>
                        </div>
                      ))}
                      
                      <Button type="button" variant="secondary" size="sm" onClick={() => addColorToGroup(groupIndex)} className="text-xs h-8 mt-1">
                        <Plus size={14} className="mr-1" /> {lang === 'bn' ? 'কালার যোগ করুন' : 'Add Color'}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              
              {/* Summary Footer */}
              <div className="p-4 bg-muted/10 flex items-center justify-between text-sm">
                <div className="text-muted-foreground">
                  {lang === 'bn' ? 'সর্বমোট সাইজ: ' : 'Total Sizes: '} 
                  <span className="font-semibold text-foreground">{groupedVariants.length}</span>
                </div>
                <div className="text-muted-foreground">
                  {lang === 'bn' ? 'সর্বমোট স্টক: ' : 'Total Stock: '} 
                  <span className="font-semibold text-foreground">
                    {groupedVariants.reduce((sum, group) => sum + group.colors.reduce((s, c) => s + (Number(c.stock) || 0), 0), 0)}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Search Engine Optimization (SEO) */}
          <Card className="border-border/50 shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 border-b pb-4">
              <CardTitle>{lang === 'bn' ? 'সার্চ ইঞ্জিন অপ্টিমাইজেশন (SEO)' : 'Search Engine Optimization (SEO)'}</CardTitle>
              <CardDescription>{lang === 'bn' ? 'গুগল বা অন্যান্য সার্চ ইঞ্জিনে আপনার প্রোডাক্ট কীভাবে দেখাবে তা সেট করুন।' : 'Set how your product will appear on Google or other search engines.'}</CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-6">
              
              {/* Google Search Preview */}
              <div className="bg-muted/30 border border-border/50 p-4 rounded-lg font-sans">
                <p className="text-sm font-semibold mb-3 text-muted-foreground uppercase tracking-wider">{lang === 'bn' ? 'গুগল সার্চ প্রিভিউ' : 'Google Search Preview'}</p>
                <div className="bg-background border p-4 rounded-md shadow-sm">
                  <div className="text-[14px] text-[#202124] dark:text-[#dadce0] truncate mb-1">
                    {window.location.origin}/product/{formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}
                  </div>
                  <div className="text-[20px] text-[#1a0dab] dark:text-[#8ab4f8] hover:underline cursor-pointer truncate mb-1">
                    {formData.metaTitle || formData.name || (lang === 'bn' ? 'আপনার প্রোডাক্টের নাম' : 'Your Product Name')}
                  </div>
                  <div className="text-[14px] text-[#4d5156] dark:text-[#bdc1c6] line-clamp-2 leading-[1.58]">
                    {formData.metaDescription || formData.description.replace(/<[^>]*>?/gm, '').substring(0, 160) || (lang === 'bn' ? 'প্রোডাক্টের একটি সুন্দর ডেসক্রিপশন এখানে দেখাবে...' : 'A beautiful description of your product will appear here...')}
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="metaTitle">{lang === 'bn' ? 'SEO টাইটেল' : 'SEO Title'}</Label>
                  <Input 
                    id="metaTitle" 
                    name="metaTitle" 
                    value={formData.metaTitle} 
                    onChange={handleChange} 
                    placeholder={formData.name || (lang === 'bn' ? 'এসইও টাইটেল দিন' : 'Enter SEO Title')} 
                  />
                  <p className="text-xs text-muted-foreground text-right">{formData.metaTitle.length}/60</p>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="metaDescription">{lang === 'bn' ? 'SEO ডেসক্রিপশন' : 'SEO Description'}</Label>
                  <textarea 
                    id="metaDescription" 
                    name="metaDescription" 
                    value={formData.metaDescription} 
                    onChange={handleChange} 
                    className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    placeholder={formData.description.replace(/<[^>]*>?/gm, '').substring(0, 160) || (lang === 'bn' ? 'এসইও ডেসক্রিপশন দিন' : 'Enter SEO Description')}
                  />
                  <p className="text-xs text-muted-foreground text-right">{formData.metaDescription.length}/160</p>
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="tags">{lang === 'bn' ? 'সার্চ ট্যাগ (কমা দিয়ে আলাদা করুন)' : 'Search Tags (Comma separated)'}</Label>
                  <Input 
                    id="tags" 
                    name="tags" 
                    value={formData.tags} 
                    onChange={handleChange} 
                    placeholder={lang === 'bn' ? 'যেমন: summer shirt, cotton, casual' : 'e.g. summer shirt, cotton, casual'} 
                  />
                </div>
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Column - Organization & Pricing */}
        <div className="space-y-8">
          <Card className="border-border/50 shadow-sm sticky top-6">
            <CardHeader>
              <CardTitle>{t.admin.addProduct.pricingInfo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="basePrice">{t.admin.addProduct.basePrice}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-muted-foreground">৳</span>
                  <Input id="basePrice" name="basePrice" type="number" min="0" value={formData.basePrice} onChange={handleChange} required className="pl-8 h-12 text-lg" />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="discountPrice">{t.admin.addProduct.discountPrice}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-muted-foreground">৳</span>
                  <Input id="discountPrice" name="discountPrice" type="number" min="0" value={formData.discountPrice} onChange={handleChange} className="pl-8 h-12 text-lg" placeholder={t.admin.addProduct.optional} />
                </div>
                {formData.discountPrice > 0 && formData.basePrice > formData.discountPrice && (
                  <p className="text-xs text-green-600 dark:text-green-400 font-medium mt-1">
                    {lang === 'bn' ? `গ্রাহক সাশ্রয় করবেন ৳${formData.basePrice - formData.discountPrice}` : `Customer saves ৳${formData.basePrice - formData.discountPrice}`}
                  </p>
                )}
              </div>
            </CardContent>
            
            <div className="h-px bg-border w-full my-2"></div>

            <CardHeader>
              <CardTitle>{t.admin.addProduct.analyticsInfo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="purchaseCost">{t.admin.addProduct.purchaseCost}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-3 text-muted-foreground">৳</span>
                  <Input id="purchaseCost" name="purchaseCost" type="number" min="0" value={formData.purchaseCost} onChange={handleChange} className="pl-8 h-12 text-lg" placeholder="e.g. 500" />
                </div>
                {profitMargin > 0 && (
                  <p className="text-xs text-blue-600 dark:text-blue-400 font-medium mt-1">
                    {lang === 'bn' ? `আনুমানিক লাভের মার্জিন: ${profitMargin}%` : `Estimated Profit Margin: ${profitMargin}%`}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="weight">{t.admin.addProduct.weightLabel}</Label>
                <Input id="weight" name="weight" type="number" step="0.1" min="0" value={formData.weight} onChange={handleChange} className="h-12" placeholder={lang === 'bn' ? 'যেমন: ০.৫' : 'e.g. 0.5'} />
                <p className="text-xs text-muted-foreground">{t.admin.addProduct.weightDesc}</p>
              </div>
            </CardContent>

            <div className="h-px bg-border w-full my-2"></div>

            <CardHeader>
              <CardTitle>{t.admin.addProduct.organizationInfo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="category">{t.admin.addProduct.categoryLabel}</Label>
                {isLoadingCategories ? (
                  <div className="h-10 bg-muted animate-pulse rounded-md" />
                ) : (
                  <select 
                    id="category" 
                    name="category" 
                    value={formData.category} 
                    onChange={handleChange}
                    required
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                  >
                    <option value="">{lang === 'bn' ? 'ক্যাটাগরি নির্বাচন করুন' : 'Select Category'}</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>
                        {cat.level > 0 ? '\u00A0'.repeat(cat.level * 4) + '↳ ' : ''}{cat.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                <div className="space-y-0.5">
                  <Label>{t.admin.addProduct.activeStatus}</Label>
                  <p className="text-xs text-muted-foreground">{t.admin.addProduct.activeStatusDesc}</p>
                </div>
                <Switch 
                  checked={formData.isActive}
                  onCheckedChange={(checked) => setFormData({ ...formData, isActive: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                <div className="space-y-0.5">
                  <Label>{t.admin.addProduct.featuredStatus}</Label>
                  <p className="text-xs text-muted-foreground">{t.admin.addProduct.featuredStatusDesc}</p>
                </div>
                <Switch 
                  checked={formData.isFeatured}
                  onCheckedChange={(checked) => setFormData({ ...formData, isFeatured: checked })}
                />
              </div>

              <div className="flex items-center justify-between p-4 border rounded-lg bg-muted/20">
                <div className="space-y-0.5">
                  <Label>{t.admin.addProduct.newArrivalStatus}</Label>
                  <p className="text-xs text-muted-foreground">{t.admin.addProduct.newArrivalStatusDesc}</p>
                </div>
                <Switch 
                  checked={formData.isNewArrival}
                  onCheckedChange={(checked) => setFormData({ ...formData, isNewArrival: checked })}
                />
              </div>

              <Button type="submit" disabled={isLoading} className="w-full h-12 text-md font-semibold mt-4 shadow-md">
                {isLoading ? t.admin.addProduct.saving : (
                  <div className="flex items-center gap-2">
                    <Package size={18} />
                    {isEditing ? t.admin.addProduct.updateProduct : t.admin.addProduct.saveProduct}
                  </div>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>

      </form>
      )}
    </div>
  )
}
