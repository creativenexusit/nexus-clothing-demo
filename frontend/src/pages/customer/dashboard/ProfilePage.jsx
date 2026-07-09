import { useState, useEffect } from 'react'
import { User, Phone, Mail, Camera, Loader2, Check, Lock, Eye, EyeOff, Crown } from 'lucide-react'
import { useGetProfileQuery, useUpdateProfileMutation } from '@/features/users/usersApi'
import { useSelector } from 'react-redux'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { data, isLoading } = useGetProfileQuery()
  const [updateProfile, { isLoading: saving }] = useUpdateProfileMutation()
  const profile = data?.data?.user

  const [form, setForm] = useState({ name: '', email: '' })
  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [showPw, setShowPw] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (profile) setForm({ name: profile.name || '', email: profile.email || '' })
  }, [profile])

  const handleSave = async () => {
    try {
      await updateProfile(form).unwrap()
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
      toast.success('Profile updated!')
    } catch {
      toast.error('Update failed')
    }
  }

  const handlePwChange = async () => {
    if (pwForm.newPassword !== pwForm.confirmPassword) return toast.error('Passwords do not match')
    if (pwForm.newPassword.length < 8) return toast.error('Password must be at least 8 characters')
    try {
      await updateProfile({ password: pwForm.newPassword, currentPassword: pwForm.currentPassword }).unwrap()
      setPwForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
      toast.success('Password changed!')
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to change password')
    }
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 bg-muted/50 rounded-2xl animate-pulse" />
        <div className="h-48 bg-muted/50 rounded-2xl animate-pulse" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-bold text-foreground">My Profile</h1>

      {/* Avatar & basic info */}
      <div className="bg-card rounded-2xl border border-border/50 p-6">
        <div className="flex items-center gap-5 mb-6">
          <div className="relative">
            <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center text-3xl font-bold text-primary uppercase shrink-0">
              {(profile?.name || profile?.phone || 'U').charAt(0)}
            </div>
            <button className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors shadow-md">
              <Camera size={13} />
            </button>
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{profile?.name || 'Customer'}</h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-1"><Phone size={13} /> {profile?.phone}</p>
            {profile?.isVIP && (
              <span className="inline-flex items-center gap-1 mt-1.5 text-xs font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600">
              <Crown size={10} fill="currentColor" /> VIP Member
            </span>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block flex items-center gap-1.5"><User size={12} /> Full Name</label>
            <input
              type="text"
              value={form.name}
              onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="Your name"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block flex items-center gap-1.5"><Mail size={12} /> Email Address</label>
            <input
              type="email"
              value={form.email}
              onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
              className="w-full h-10 px-3 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1.5 block flex items-center gap-1.5"><Phone size={12} /> Phone (read-only)</label>
            <input
              type="text"
              value={profile?.phone || ''}
              disabled
              className="w-full h-10 px-3 rounded-xl border border-border bg-muted/50 text-sm text-muted-foreground cursor-not-allowed"
            />
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className={`mt-5 px-6 py-2.5 rounded-xl text-sm font-semibold flex items-center gap-2 transition-all ${saved ? 'bg-emerald-500 text-white' : 'bg-primary text-primary-foreground hover:bg-primary/90'} disabled:opacity-60`}
        >
          {saving ? <Loader2 size={15} className="animate-spin" /> : saved ? <Check size={15} /> : null}
          {saved ? 'Saved!' : 'Save Changes'}
        </button>
      </div>

      {/* Change Password */}
      <div className="bg-card rounded-2xl border border-border/50 p-6">
        <h2 className="font-bold text-foreground mb-5 flex items-center gap-2"><Lock size={16} className="text-primary" /> Change Password</h2>
        <div className="space-y-4">
          {[
            { key: 'currentPassword', label: 'Current Password' },
            { key: 'newPassword', label: 'New Password' },
            { key: 'confirmPassword', label: 'Confirm New Password' },
          ].map(({ key, label }) => (
            <div key={key} className="relative">
              <label className="text-xs font-medium text-muted-foreground mb-1.5 block">{label}</label>
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm[key]}
                onChange={e => setPwForm(p => ({ ...p, [key]: e.target.value }))}
                className="w-full h-10 px-3 pr-10 rounded-xl border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="••••••••"
              />
              <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-7 text-muted-foreground hover:text-foreground transition-colors">
                {showPw ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          ))}
          <button
            onClick={handlePwChange}
            disabled={!pwForm.currentPassword || !pwForm.newPassword}
            className="px-6 py-2.5 rounded-xl bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors disabled:opacity-50"
          >
            Change Password
          </button>
        </div>
      </div>

      {/* Account Stats */}
      <div className="bg-card rounded-2xl border border-border/50 p-6">
        <h2 className="font-bold text-foreground mb-4">Account Stats</h2>
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Orders', value: profile?.totalOrders || 0 },
            { label: 'Total Spent', value: `৳${new Intl.NumberFormat('en-BD').format(profile?.totalSpent || 0)}` },
            { label: 'Cancelled', value: profile?.totalCancelledOrders || 0 },
          ].map(({ label, value }) => (
            <div key={label} className="text-center p-3 rounded-xl bg-muted/30">
              <p className="text-lg font-bold text-foreground">{value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
