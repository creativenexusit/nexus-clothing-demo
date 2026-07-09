import { useState } from 'react'
import { Plus, Edit2, Trash2, Tag, CheckCircle2, XCircle } from 'lucide-react'
import {
  useGetCouponsQuery,
  useCreateCouponMutation,
  useUpdateCouponMutation,
  useDeleteCouponMutation,
} from '@/features/admin/coupons/adminCouponsApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import toast from 'react-hot-toast'
import { useLanguage } from '@/components/LanguageProvider'

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : '—'

const EMPTY_FORM = {
  code: '',
  description: '',
  discountType: 'percentage',
  discountValue: '',
  maxDiscount: '',
  minOrderAmount: '',
  maxUses: '',
  maxUsesPerUser: 1,
  expiresAt: '',
  isActive: true,
}

export default function AdminCoupons() {
  const { t, lang } = useLanguage()
  const { data, isLoading } = useGetCouponsQuery()
  const coupons = data?.data?.coupons || []

  const [createCoupon, { isLoading: isCreating }] = useCreateCouponMutation()
  const [updateCoupon, { isLoading: isUpdating }] = useUpdateCouponMutation()
  const [deleteCoupon]                             = useDeleteCouponMutation()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId]     = useState(null)
  const [form, setForm]               = useState(EMPTY_FORM)

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setIsModalOpen(true)
  }

  const openEdit = (coupon) => {
    setEditingId(coupon._id)
    setForm({
      code:             coupon.code,
      description:      coupon.description || '',
      discountType:     coupon.discountType,
      discountValue:    coupon.discountValue,
      maxDiscount:      coupon.maxDiscount || '',
      minOrderAmount:   coupon.minOrderAmount || '',
      maxUses:          coupon.maxUses || '',
      maxUsesPerUser:   coupon.maxUsesPerUser || 1,
      expiresAt:        coupon.expiresAt ? coupon.expiresAt.slice(0, 10) : '',
      isActive:         coupon.isActive,
    })
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const payload = {
      ...form,
      discountValue:  Number(form.discountValue),
      maxDiscount:    form.maxDiscount    ? Number(form.maxDiscount)    : null,
      minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : 0,
      maxUses:        form.maxUses        ? Number(form.maxUses)        : null,
      maxUsesPerUser: Number(form.maxUsesPerUser),
    }
    try {
      if (editingId) {
        await updateCoupon({ id: editingId, ...payload }).unwrap()
        toast.success(t.admin.coupons.toastUpdateSuccess)
      } else {
        await createCoupon(payload).unwrap()
        toast.success(t.admin.coupons.toastAddSuccess)
      }
      setIsModalOpen(false)
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'কুপন সংরক্ষণ ব্যর্থ হয়েছে' : 'Failed to save coupon'))
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm(t.admin.coupons.deleteDesc)) return
    try {
      await deleteCoupon(id).unwrap()
      toast.success(t.admin.coupons.toastDeleteSuccess)
    } catch (err) {
      toast.error(err?.data?.message || (lang === 'bn' ? 'মুছে ফেলতে ব্যর্থ হয়েছে' : 'Failed to delete'))
    }
  }

  const isExpired = (expiresAt) => expiresAt && new Date(expiresAt) < new Date()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.admin.coupons.title}</h1>
          <p className="text-muted-foreground mt-1">{t.admin.coupons.subtitle}</p>
        </div>
        <Button onClick={openCreate} size="sm" className="gap-2">
          <Plus size={16} /> {t.admin.coupons.addCoupon}
        </Button>
      </div>

      {/* Coupons Table */}
      <Card className="border-border/50">
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="animate-pulse h-4 bg-muted rounded w-full" />
              ))}
            </div>
          ) : coupons.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-16 text-muted-foreground">
              <Tag size={40} />
              <p className="text-sm">{t.admin.coupons.noCoupons}</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/30 text-xs text-muted-foreground uppercase border-b border-border/50">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">{t.admin.coupons.tableCode}</th>
                    <th className="px-6 py-4 text-left font-semibold">{t.admin.coupons.tableDiscount}</th>
                    <th className="px-6 py-4 text-right font-semibold">{t.admin.coupons.minOrder}</th>
                    <th className="px-6 py-4 text-center font-semibold">{t.admin.coupons.tableUsage}</th>
                    <th className="px-6 py-4 text-left font-semibold">{t.admin.coupons.tableExpiry}</th>
                    <th className="px-6 py-4 text-center font-semibold">{t.admin.coupons.tableStatus}</th>
                    <th className="px-6 py-4 text-right font-semibold">{t.admin.coupons.tableAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {coupons.map((coupon) => (
                    <tr key={coupon._id} className="hover:bg-muted/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Tag size={14} className="text-primary" />
                          <span className="font-mono font-bold text-primary">{coupon.code}</span>
                        </div>
                        {coupon.description && (
                          <p className="text-xs text-muted-foreground mt-0.5">{coupon.description}</p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <Badge variant="secondary" className="text-xs">
                          {coupon.discountType === 'percentage'
                            ? `${coupon.discountValue}%`
                            : formatCurrency(coupon.discountValue)}
                          {coupon.discountType === 'percentage' && coupon.maxDiscount
                            ? ` (max ${formatCurrency(coupon.maxDiscount)})`
                            : ''}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 text-right text-muted-foreground text-xs">
                        {coupon.minOrderAmount > 0 ? formatCurrency(coupon.minOrderAmount) : (lang === 'bn' ? 'নেই' : 'None')}
                      </td>
                      <td className="px-6 py-4 text-center text-xs text-muted-foreground">
                        {coupon.usedCount} / {coupon.maxUses ?? '∞'}
                      </td>
                      <td className="px-6 py-4 text-xs text-muted-foreground">
                        <span className={isExpired(coupon.expiresAt) ? 'text-rose-500' : ''}>
                          {formatDate(coupon.expiresAt)}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        {coupon.isActive && !isExpired(coupon.expiresAt) ? (
                          <span className="flex items-center justify-center gap-1 text-xs text-emerald-500">
                            <CheckCircle2 size={14} /> {lang === 'bn' ? 'সক্রিয়' : 'Active'}
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-1 text-xs text-muted-foreground">
                            <XCircle size={14} /> {isExpired(coupon.expiresAt) ? (lang === 'bn' ? 'মেয়াদ উত্তীর্ণ' : 'Expired') : (lang === 'bn' ? 'নিষ্ক্রিয়' : 'Inactive')}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => openEdit(coupon)}>
                            <Edit2 size={15} className="text-muted-foreground" />
                          </Button>
                          <Button
                            variant="ghost" size="icon"
                            onClick={() => handleDelete(coupon._id)}
                            className="hover:text-rose-500 hover:bg-rose-500/10"
                          >
                            <Trash2 size={15} />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Tag size={18} className="text-primary" />
              {editingId ? t.admin.coupons.editTitle : t.admin.coupons.addTitle}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">{t.admin.coupons.codeLabel} *</Label>
                <Input
                  required
                  placeholder={lang === 'bn' ? 'যেমন: SAVE20' : 'e.g. SAVE20'}
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                  className="uppercase font-mono"
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{t.admin.coupons.discountType} *</Label>
                <select
                  value={form.discountType}
                  onChange={(e) => setForm({ ...form, discountType: e.target.value })}
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="percentage">{lang === 'bn' ? 'শতাংশ (%)' : 'Percentage (%)'}</option>
                  <option value="fixed">{lang === 'bn' ? 'স্থির পরিমাণ (BDT)' : 'Fixed Amount (BDT)'}</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">
                  {form.discountType === 'percentage' ? (lang === 'bn' ? 'ডিসকাউন্ট %' : 'Discount %') : (lang === 'bn' ? 'ডিসকাউন্ট পরিমাণ' : 'Discount Amount')} *
                </Label>
                <Input
                  required type="number" min="1"
                  placeholder={form.discountType === 'percentage' ? '20' : '100'}
                  value={form.discountValue}
                  onChange={(e) => setForm({ ...form, discountValue: e.target.value })}
                />
              </div>
              {form.discountType === 'percentage' && (
                <div className="space-y-1.5">
                  <Label className="text-xs">{t.admin.coupons.maxDiscount}</Label>
                  <Input
                    type="number" min="0"
                    placeholder={lang === 'bn' ? 'যেমন: ৫০০' : 'e.g. 500'}
                    value={form.maxDiscount}
                    onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label className="text-xs">{t.admin.coupons.minOrder}</Label>
                <Input
                  type="number" min="0"
                  placeholder={lang === 'bn' ? 'যেমন: ৫০০' : 'e.g. 500'}
                  value={form.minOrderAmount}
                  onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs">{t.admin.coupons.usageLimit} ({lang === 'bn' ? 'খালি = অসীমিত' : 'empty = unlimited'})</Label>
                <Input
                  type="number" min="1"
                  placeholder={lang === 'bn' ? 'যেমন: ১০০' : 'e.g. 100'}
                  value={form.maxUses}
                  onChange={(e) => setForm({ ...form, maxUses: e.target.value })}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">{t.admin.coupons.expiryDate} *</Label>
              <Input
                type="date" required
                value={form.expiresAt}
                onChange={(e) => setForm({ ...form, expiresAt: e.target.value })}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">{lang === 'bn' ? 'বিবরণ (ঐচ্ছিক)' : 'Description (Optional)'}</Label>
              <Input
                placeholder={lang === 'bn' ? 'এই কুপন সম্পর্কে অভ্যন্তরীণ নোট' : 'Internal note about this coupon'}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
              />
            </div>

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isActive"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="isActive" className="text-xs cursor-pointer">{lang === 'bn' ? 'সক্রিয় (গ্রাহকদের কাছে দৃশ্যমান)' : 'Active (visible to customers)'}</Label>
            </div>

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                {t.admin.coupons.cancel}
              </Button>
              <Button type="submit" size="sm" disabled={isCreating || isUpdating}>
                {isCreating || isUpdating ? t.admin.coupons.saving : editingId ? t.admin.coupons.editTitle : t.admin.coupons.saveCoupon}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
