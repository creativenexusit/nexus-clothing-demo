import { useState } from 'react'
import {
  useGetStaffQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation
} from '@/features/admin/staff/adminStaffApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog"
import { Plus, Edit2, Trash2, Shield, UserCog } from 'lucide-react'
import toast from 'react-hot-toast'
import PageLoader from '@/components/shared/PageLoader'
import { useLanguage } from '@/components/LanguageProvider'

export default function AdminStaff() {
  const { t, lang } = useLanguage()
  const { data, isLoading } = useGetStaffQuery()
  const [createStaff, { isLoading: isCreating }] = useCreateStaffMutation()
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation()
  const [deleteStaff] = useDeleteStaffMutation()

  const staffList = data?.data?.staff || []

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    role: 'staff',
    password: ''
  })

  const openModal = (staff = null) => {
    if (staff) {
      setEditingId(staff._id)
      setFormData({
        name: staff.name,
        phone: staff.phone,
        email: staff.email || '',
        role: staff.role,
        password: '' // Don't populate password on edit unless they want to change it
      })
    } else {
      setEditingId(null)
      setFormData({
        name: '',
        phone: '',
        email: '',
        role: 'staff',
        password: ''
      })
    }
    setIsModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    try {
      if (editingId) {
        // Remove password from payload if it's empty (don't update it)
        const payload = { ...formData }
        if (!payload.password) delete payload.password
        
        await updateStaff({ id: editingId, ...payload }).unwrap()
        toast.success(t.admin.staff.toastUpdateSuccess)
      } else {
        await createStaff(formData).unwrap()
        toast.success(t.admin.staff.toastAddSuccess)
      }
      setIsModalOpen(false)
    } catch (err) {
      console.error('Staff creation error:', err);
      toast.error(err?.data?.message || err?.message || (lang === 'bn' ? 'স্টাফ সদস্য সংরক্ষণ ব্যর্থ হয়েছে' : 'Failed to save staff member'));
    }
  }

  const handleDelete = async (id) => {
    if (window.confirm(lang === 'bn' ? 'আপনি কি সত্যিই এই স্টাফ সদস্যকে মুছে ফেলতে চান? এটি আর পূরবাত করা যাবে না।' : 'Are you sure you want to delete this staff member? This cannot be undone.')) {
      try {
        await deleteStaff(id).unwrap()
        toast.success(lang === 'bn' ? 'স্টাফ সদস্য মুছে ফেলা হয়েছে' : 'Staff member deleted')
      } catch (err) {
          toast.error(err?.data?.message || (lang === 'bn' ? 'স্টাফ সদস্য মুছতে ব্যর্থ হয়েছে' : 'Failed to delete staff member'))
      }
    }
  }

  if (isLoading) return <PageLoader />

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.admin.staff.title}</h1>
          <p className="text-muted-foreground mt-1">{t.admin.staff.subtitle}</p>
        </div>
        <Button onClick={() => openModal()} className="gap-2">
          <Plus size={18} /> {t.admin.staff.addStaff}
        </Button>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-muted-foreground uppercase bg-muted/30 border-b border-border/50">
                <tr>
                  <th className="px-6 py-4 font-semibold">{t.admin.staff.nameLabel} ও {t.admin.staff.phoneLabel}</th>
                  <th className="px-6 py-4 font-semibold">{t.admin.staff.roleLabel}</th>
                  <th className="px-6 py-4 font-semibold text-center">{lang === 'bn' ? 'অনুমতি' : 'Permissions'}</th>
                  <th className="px-6 py-4 font-semibold text-right">{t.admin.staff.tableAction}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {staffList.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="px-6 py-8 text-center text-muted-foreground">
                      {lang === 'bn' ? 'কোনো স্টাফ সদস্য নেই। শুরু করতে একজন যোগ করুন।' : 'No staff members found. Add one to get started.'}
                    </td>
                  </tr>
                ) : (
                  staffList.map(staff => (
                    <tr key={staff._id} className="hover:bg-muted/10 transition-colors">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-foreground flex items-center gap-2">
                          {staff.name} 
                          {staff.role === 'owner' && <Shield size={14} className="text-yellow-500" />}
                        </div>
                        <div className="text-muted-foreground mt-0.5">{staff.phone}</div>
                        {staff.email && <div className="text-muted-foreground text-xs">{staff.email}</div>}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium uppercase tracking-wider ${
                          staff.role === 'owner' ? 'bg-yellow-500/10 text-yellow-600 dark:text-yellow-400' :
                          staff.role === 'admin' ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400' :
                          staff.role === 'manager' ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400' :
                          'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        }`}>
                          {staff.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-muted px-2 py-1 rounded-md text-xs font-medium">
                          {staff.permissions?.length || 0}{lang === 'bn' ? 'টি অ্যাকসেস সুবিধা' : ' Access Rights'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button variant="ghost" size="icon" onClick={() => openModal(staff)}>
                            <Edit2 size={16} className="text-muted-foreground" />
                          </Button>
                          {staff.role !== 'owner' && (
                            <Button variant="ghost" size="icon" onClick={() => handleDelete(staff._id)} className="hover:text-red-500 hover:bg-red-500/10">
                              <Trash2 size={16} />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCog size={20} className="text-primary" />
              {editingId ? t.admin.staff.editTitle : t.admin.staff.addTitle}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>{t.admin.staff.nameLabel} *</Label>
              <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder={lang === 'bn' ? 'যেমন: মোঃ রহিম' : 'e.g. John Doe'} />
            </div>
            
            <div className="space-y-2">
              <Label>{t.admin.staff.phoneLabel} *</Label>
              <Input 
                required 
                value={formData.phone} 
                onChange={e => setFormData({...formData, phone: e.target.value})} 
                placeholder={lang === 'bn' ? 'যেমন: 017XXXXXXXX' : 'e.g. 017XXXXXXXX'} 
                pattern="^(?:\+8801|01)[3-9]\d{8}$"
                title="বাংলাদেশের বৈধ ফোন নম্বর হতে হবে (যেমন: 01712345678)"
              />
            </div>

            <div className="space-y-2">
              <Label>{lang === 'bn' ? 'ইমেইল (ঐচ্ছিক)' : 'Email (Optional)'}</Label>
              <Input type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} placeholder="john@example.com" />
            </div>

            <div className="space-y-2">
              <Label>{t.admin.staff.roleLabel} *</Label>
              <select
                required
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                className="flex h-10 w-full items-center justify-between rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="staff">{lang === 'bn' ? 'স্টাফ (সীমিত অ্যাকসেস)' : 'Staff (Limited Access)'}</option>
                <option value="manager">{lang === 'bn' ? 'ম্যানেজার (ব্যাপক অ্যাকসেস)' : 'Manager (Broad Access)'}</option>
                <option value="admin">{lang === 'bn' ? 'অ্যাডমিন (সেটিংস ব্যতীত পূর্ণ অ্যাকসেস)' : 'Admin (Full Access except Settings)'}</option>
                <option value="owner">{lang === 'bn' ? 'মালিক (সর্বোচ্চ অধিকার)' : 'Owner (Highest Rights)'}</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label>{t.admin.staff.passwordLabel} {editingId ? (lang === 'bn' ? '(খালি রাখুন = বর্তমানটি রাখল)' : '(Leave blank to keep current)') : '*'}</Label>
              <Input 
                type="text" 
                required={!editingId} 
                value={formData.password} 
                onChange={e => setFormData({...formData, password: e.target.value})} 
                placeholder={editingId ? "••••••••" : (lang === 'bn' ? "ন্যূনতম ৮ অক্ষর" : "Min 8 chars")} 
                minLength={8}
              />
              {!editingId && <p className="text-xs text-muted-foreground mt-1">{lang === 'bn' ? 'পাসওয়ার্ডটি কপি করুন এবং স্টাফ সদস্যকে নিরাপদে শেয়ার করুন।' : 'Copy the password and share it safely with the staff member.'}</p>}
            </div>

            <DialogFooter className="pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>{t.admin.staff.cancel}</Button>
              <Button type="submit" disabled={isCreating || isUpdating}>
                {isCreating || isUpdating ? t.admin.staff.saving : t.admin.staff.saveStaff}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

    </div>
  )
}
