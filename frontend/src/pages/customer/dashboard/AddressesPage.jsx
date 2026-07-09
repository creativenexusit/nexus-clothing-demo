import { useState } from 'react'
import { MapPin, Plus, Pencil, Trash2, Check, Star, Loader2, X } from 'lucide-react'
import { useGetProfileQuery, useAddAddressMutation, useUpdateAddressMutation, useDeleteAddressMutation, useSetDefaultAddressMutation } from '@/features/users/usersApi'
import toast from 'react-hot-toast'

const BD_DISTRICTS = [
  'Dhaka', 'Chittagong', 'Sylhet', 'Rajshahi', 'Khulna', 'Barisal', 'Rangpur',
  'Mymensingh', 'Comilla', 'Gazipur', 'Narayanganj', "Cox's Bazar", 'Tangail',
  'Bogra', 'Jessore', 'Faridpur', 'Noakhali', 'Dinajpur', 'Pabna', 'Naogaon',
  'Sherpur', 'Jamalpur', 'Kishoreganj', 'Brahmanbaria', 'Chandpur', 'Lakshmipur',
  'Feni', 'Khagrachhari', 'Rangamati', 'Bandarban', 'Narsingdi', 'Munshiganj',
  'Manikganj', 'Gopalganj', 'Shariatpur', 'Madaripur', 'Rajbari', 'Sirajganj',
  'Natore', 'Chapainawabganj', 'Joypurhat', 'Kurigram', 'Lalmonirhat', 'Nilphamari',
  'Gaibandha', 'Thakurgaon', 'Panchagarh', 'Habiganj', 'Moulvibazar', 'Sunamganj',
  'Meherpur', 'Kushtia', 'Chuadanga', 'Magura', 'Narail', 'Satkhira', 'Bagerhat',
  'Pirojpur', 'Jhalokati', 'Patuakhali', 'Bhola', 'Barguna',
]

const EMPTY_FORM = { fullName: '', phone: '', district: 'Dhaka', city: '', addressLine1: '' }

export default function AddressesPage() {
  const { data, isLoading } = useGetProfileQuery()
  const [addAddress, { isLoading: adding }] = useAddAddressMutation()
  const [updateAddress, { isLoading: updating }] = useUpdateAddressMutation()
  const [deleteAddress, { isLoading: deleting }] = useDeleteAddressMutation()
  const [setDefault, { isLoading: settingDefault }] = useSetDefaultAddressMutation()

  const addresses = data?.data?.user?.addresses || []
  const [showForm, setShowForm] = useState(false)
  const [editId, setEditId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)

  const set = (key, val) => setForm(p => ({ ...p, [key]: val }))

  const openAdd  = () => { setForm(EMPTY_FORM); setEditId(null); setShowForm(true) }
  const openEdit = (addr) => {
    setForm({
      fullName:     addr.fullName     || '',
      phone:        addr.phone        || '',
      district:     addr.district     || 'Dhaka',
      city:         addr.city         || '',
      addressLine1: addr.addressLine1 || '',
    })
    setEditId(addr._id)
    setShowForm(true)
  }

  const handleSave = async () => {
    if (!form.fullName.trim())     return toast.error('Name is required')
    if (!form.phone.trim())        return toast.error('Phone is required')
    if (!form.city.trim())         return toast.error('City/Thana is required')
    if (!form.addressLine1.trim()) return toast.error('Address is required')

    try {
      if (editId) {
        await updateAddress({ id: editId, ...form }).unwrap()
        toast.success('Address updated!')
      } else {
        await addAddress({ ...form }).unwrap()
        toast.success('Address added!')
      }
      setShowForm(false); setEditId(null)
    } catch {
      toast.error('Failed to save address')
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this address?')) return
    try   { await deleteAddress(id).unwrap(); toast.success('Deleted') }
    catch { toast.error('Failed to delete') }
  }

  const handleSetDefault = async (id) => {
    try   { await setDefault(id).unwrap(); toast.success('Set as default') }
    catch { toast.error('Failed') }
  }

  const isBusy = adding || updating

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-foreground flex items-center gap-2">
          <MapPin size={18} className="text-primary" /> Saved Addresses
        </h1>
        {!showForm && (
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            <Plus size={15} /> Add New
          </button>
        )}
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="space-y-3">
          {[1, 2].map(i => <div key={i} className="h-24 bg-muted/50 rounded-2xl animate-pulse" />)}
        </div>
      )}

      {/* Empty state */}
      {!isLoading && addresses.length === 0 && !showForm && (
        <div className="text-center py-16 bg-card rounded-2xl border border-border/50">
          <MapPin size={44} className="mx-auto text-muted-foreground/25 mb-4" strokeWidth={1.5} />
          <p className="font-semibold text-foreground mb-1">No addresses saved</p>
          <p className="text-sm text-muted-foreground mb-5">Add a delivery address to speed up checkout</p>
          <button onClick={openAdd} className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-medium">
            Add Address
          </button>
        </div>
      )}

      {/* Address Cards */}
      {!isLoading && addresses.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map(addr => (
            <div
              key={addr._id}
              className={`relative bg-card rounded-2xl border-2 p-5 transition-all ${
                addr.isDefault ? 'border-primary' : 'border-border/50'
              }`}
            >
              {/* Default badge */}
              {addr.isDefault && (
                <span className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-primary text-primary-foreground">
                  <Star size={8} fill="currentColor" /> Default
                </span>
              )}

              {/* Info */}
              <p className="font-semibold text-sm text-foreground">{addr.fullName}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{addr.phone}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {addr.addressLine1}{addr.city ? `, ${addr.city}` : ''}{addr.district ? `, ${addr.district}` : ''}
              </p>

              {/* Actions */}
              <div className="flex items-center gap-2 mt-4 flex-wrap">
                {!addr.isDefault && (
                  <button
                    onClick={() => handleSetDefault(addr._id)}
                    disabled={settingDefault}
                    className="flex items-center gap-1 text-xs text-muted-foreground border border-border px-2.5 py-1.5 rounded-lg hover:border-primary/50 hover:text-primary transition-colors"
                  >
                    <Check size={11} /> Set Default
                  </button>
                )}
                <button
                  onClick={() => openEdit(addr)}
                  className="flex items-center gap-1 text-xs text-foreground border border-border px-2.5 py-1.5 rounded-lg hover:border-primary/50 hover:text-primary transition-colors"
                >
                  <Pencil size={11} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(addr._id)}
                  disabled={deleting}
                  className="flex items-center gap-1 text-xs text-rose-500 border border-rose-200 px-2.5 py-1.5 rounded-lg hover:bg-rose-50 transition-colors disabled:opacity-50"
                >
                  <Trash2 size={11} /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ── Add / Edit Form ── */}
      {showForm && (
        <div className="bg-card rounded-2xl border border-border/50 p-5">
          {/* Form header */}
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-foreground">{editId ? 'Edit Address' : 'Add New Address'}</h2>
            <button
              onClick={() => { setShowForm(false); setEditId(null) }}
              className="p-1 text-muted-foreground hover:text-foreground transition-colors"
            >
              <X size={18} />
            </button>
          </div>

          <div className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Full Name *</label>
              <input
                type="text"
                value={form.fullName}
                onChange={e => set('fullName', e.target.value)}
                placeholder="e.g. Nazmul Hasan"
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Phone *</label>
              <input
                type="tel"
                value={form.phone}
                onChange={e => set('phone', e.target.value)}
                placeholder="e.g. 01700000000"
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>

            {/* District */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">District *</label>
              <select
                value={form.district}
                onChange={e => set('district', e.target.value)}
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all appearance-none cursor-pointer"
              >
                {BD_DISTRICTS.map(d => <option key={d} value={d}>{d}</option>)}
              </select>
            </div>

            {/* City / Thana */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">City / Thana / Area *</label>
              <input
                type="text"
                value={form.city}
                onChange={e => set('city', e.target.value)}
                placeholder="e.g. Dhanmondi, Mirpur..."
                className="w-full h-11 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
              />
            </div>

            {/* Address */}
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">Address *</label>
              <textarea
                value={form.addressLine1}
                onChange={e => set('addressLine1', e.target.value)}
                placeholder="House/Flat No, Road, Area, Landmark..."
                rows={3}
                className="w-full px-3 py-2.5 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all resize-none"
              />
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-1">
              <button
                onClick={handleSave}
                disabled={isBusy}
                className="flex-1 h-11 rounded-xl bg-primary text-primary-foreground font-semibold text-sm flex items-center justify-center gap-2 hover:bg-primary/90 transition-colors disabled:opacity-60"
              >
                {isBusy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />}
                {editId ? 'Update Address' : 'Save Address'}
              </button>
              <button
                onClick={() => { setShowForm(false); setEditId(null) }}
                className="px-5 h-11 rounded-xl border border-border text-sm hover:bg-muted/50 transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
