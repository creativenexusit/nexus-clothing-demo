import { useState, useRef } from 'react'
import {
  useGetAllBannersQuery,
  useCreateBannerMutation,
  useUpdateBannerMutation,
  useDeleteBannerMutation,
  useToggleBannerMutation,
} from '@/features/banners/bannerApi'
import { getImageUrl } from '@/utils/getImageUrl'
import {
  Plus, Pencil, Trash2, Eye, EyeOff, ImageIcon,
  ArrowUp, ArrowDown, X, Save, Loader2, Image as ImageLucide
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'

const EMPTY_FORM = {
  title: '', subtitle: '', btnText: '', btnLink: '',
  bgColor: '#1e1b4b', textColor: '#ffffff',
  position: 0, isActive: true,
}

function BannerForm({ banner, onClose, onSaved }) {
  const [form, setForm] = useState(banner ? {
    title:     banner.title     || '',
    subtitle:  banner.subtitle  || '',
    btnText:   banner.btnText   || '',
    btnLink:   banner.btnLink   || '',
    bgColor:   banner.bgColor   || '#1e1b4b',
    textColor: banner.textColor || '#ffffff',
    position:  banner.position  ?? 0,
    isActive:  banner.isActive  ?? true,
  } : EMPTY_FORM)

  const [preview, setPreview] = useState(banner?.image?.url ? getImageUrl(banner.image.url) : null)
  const [file, setFile]       = useState(null)
  const fileRef               = useRef()

  const [createBanner, { isLoading: creating }] = useCreateBannerMutation()
  const [updateBanner, { isLoading: updating }] = useUpdateBannerMutation()
  const isSaving = creating || updating
  const { t } = useLanguage()
  const T = t.admin.banners

  const handleFile = (e) => {
    const f = e.target.files[0]
    if (!f) return
    setFile(f)
    setPreview(URL.createObjectURL(f))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return toast.error('Title is required')

    const fd = new FormData()
    Object.entries(form).forEach(([k, v]) => fd.append(k, v))
    if (file) fd.append('image', file)

    try {
      if (banner) {
        await updateBanner({ id: banner._id, formData: fd }).unwrap()
        toast.success('Banner updated!')
      } else {
        await createBanner(fd).unwrap()
        toast.success('Banner created!')
      }
      onSaved()
    } catch (err) {
      toast.error(err?.data?.message || 'Failed')
    }
  }

  const inp = 'w-full px-3 py-2 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl bg-card rounded-2xl border border-border shadow-2xl overflow-hidden max-h-[95vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border/50 bg-background/60">
          <h2 className="text-lg font-bold text-foreground">
            {banner ? T.editBanner : T.newBanner}
          </h2>
          <button onClick={onClose} className="text-muted-foreground hover:text-foreground transition-colors">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Live Preview */}
          <div
            className="relative w-full h-40 rounded-xl overflow-hidden flex items-center justify-center"
            style={{ backgroundColor: form.bgColor }}
          >
            {preview ? (
              <img src={preview} alt="preview" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <ImageLucide size={40} className="text-white/20" />
            )}
            <div className="relative z-10 text-center px-6" style={{ color: form.textColor }}>
              <p className="text-xl font-bold">{form.title || 'Banner Title'}</p>
              {form.subtitle && <p className="text-sm mt-1 opacity-80">{form.subtitle}</p>}
              {form.btnText && (
                <div className="mt-3 inline-block px-4 py-1.5 rounded-lg bg-white/20 backdrop-blur-sm text-sm font-semibold">
                  {form.btnText}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.formTitle}</label>
              <input value={form.title} onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder={T.titlePlaceholder} className={inp} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.formSubtitle}</label>
              <input value={form.subtitle} onChange={e => setForm(p => ({ ...p, subtitle: e.target.value }))} placeholder={T.subtitlePlaceholder} className={inp} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.btnText}</label>
              <input value={form.btnText} onChange={e => setForm(p => ({ ...p, btnText: e.target.value }))} placeholder={T.btnTextPlaceholder} className={inp} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.btnLink}</label>
              <input value={form.btnLink} onChange={e => setForm(p => ({ ...p, btnLink: e.target.value }))} placeholder={T.btnLinkPlaceholder} className={inp} />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.bgColor}</label>
              <div className="flex gap-2">
                <input type="color" value={form.bgColor} onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))} className="h-9 w-12 rounded-lg border border-border cursor-pointer p-0.5" />
                <input value={form.bgColor} onChange={e => setForm(p => ({ ...p, bgColor: e.target.value }))} placeholder="#1e1b4b" className={`${inp} flex-1`} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.textColor}</label>
              <div className="flex gap-2">
                <input type="color" value={form.textColor} onChange={e => setForm(p => ({ ...p, textColor: e.target.value }))} className="h-9 w-12 rounded-lg border border-border cursor-pointer p-0.5" />
                <input value={form.textColor} onChange={e => setForm(p => ({ ...p, textColor: e.target.value }))} placeholder="#ffffff" className={`${inp} flex-1`} />
              </div>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.position}</label>
              <input type="number" value={form.position} onChange={e => setForm(p => ({ ...p, position: +e.target.value }))} className={inp} />
            </div>
            <div className="flex items-end gap-3">
              <label className="flex items-center gap-2 cursor-pointer select-none">
                <div
                  onClick={() => setForm(p => ({ ...p, isActive: !p.isActive }))}
                  className={`relative w-11 h-6 rounded-full transition-colors ${form.isActive ? 'bg-primary' : 'bg-muted-foreground/30'}`}
                >
                  <span className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${form.isActive ? 'translate-x-5' : ''}`} />
                </div>
                <span className="text-sm font-medium text-foreground">{T.active}</span>
              </label>
            </div>
          </div>

          {/* Image upload */}
          <div>
            <label className="text-xs font-medium text-muted-foreground mb-1 block">{T.bannerImage}</label>
            <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
            <button type="button" onClick={() => fileRef.current?.click()}
              className="flex items-center gap-2 px-4 py-2 rounded-lg border border-dashed border-border hover:border-primary/50 text-sm text-muted-foreground hover:text-primary transition-all"
            >
              <ImageIcon size={16} /> {file ? file.name : T.chooseImage}
            </button>
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-border/50">
            <Button type="button" variant="ghost" onClick={onClose}>{T.cancel}</Button>
            <Button type="submit" disabled={isSaving} className="gap-2 min-w-[120px]">
              {isSaving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
              {isSaving ? T.saving : banner ? T.update : T.create}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function AdminBanners() {
  const { data, isLoading } = useGetAllBannersQuery()
  const [toggleBanner]  = useToggleBannerMutation()
  const [deleteBanner]  = useDeleteBannerMutation()
  const { t } = useLanguage()

  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing]   = useState(null)

  const banners = data?.data?.banners || []

  const handleToggle = async (id) => {
    try { await toggleBanner(id).unwrap() }
    catch { toast.error('Failed') }
  }

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return
    try {
      await deleteBanner(id).unwrap()
      toast.success('Banner deleted')
    } catch {
      toast.error('Failed to delete')
    }
  }

  const openCreate = () => { setEditing(null); setShowForm(true) }
  const openEdit   = (b) => { setEditing(b); setShowForm(true) }
  const closeForm  = () => { setShowForm(false); setEditing(null) }

  const T = t.admin.banners

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{T.title}</h1>
          <p className="text-muted-foreground text-sm mt-1">{T.subtitle}</p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus size={16} /> {T.newBanner}
        </Button>
      </div>

      {/* Banner list */}
      {isLoading ? (
        <div className="grid gap-4">
          {[1,2,3].map(i => (
            <Card key={i} className="border-border/50">
              <CardContent className="p-4 animate-pulse">
                <div className="flex gap-4">
                  <div className="w-40 h-24 bg-muted rounded-xl shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="h-5 bg-muted rounded w-1/3" />
                    <div className="h-4 bg-muted rounded w-1/2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : banners.length === 0 ? (
        <Card className="border-border/50 border-dashed">
          <CardContent className="p-16 text-center">
            <ImageIcon size={48} className="mx-auto text-muted-foreground/20 mb-4" strokeWidth={1} />
            <p className="text-muted-foreground font-medium">{T.noBanners}</p>
            <p className="text-sm text-muted-foreground/60 mt-1">{T.noBannersDesc}</p>
            <Button onClick={openCreate} className="mt-6 gap-2">
              <Plus size={15} /> {T.create}
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {banners.map((b) => (
            <Card key={b._id} className={`border-border/50 transition-all hover:border-primary/30 hover:shadow-md ${!b.isActive ? 'opacity-60' : ''}`}>
              <CardContent className="p-4">
                <div className="flex items-center gap-4">
                  {/* Image preview */}
                  <div
                    className="w-44 h-24 rounded-xl overflow-hidden shrink-0 flex items-center justify-center relative"
                    style={{ backgroundColor: b.bgColor }}
                  >
                    {b.image?.url ? (
                      <img src={getImageUrl(b.image.url)} alt={b.title} className="w-full h-full object-cover" />
                    ) : (
                      <div className="text-center px-2" style={{ color: b.textColor }}>
                        <p className="text-xs font-bold truncate">{b.title}</p>
                        {b.subtitle && <p className="text-[10px] opacity-70 mt-0.5 truncate">{b.subtitle}</p>}
                      </div>
                    )}
                    {/* Position badge */}
                    <span className="absolute top-1.5 left-1.5 bg-black/60 text-white text-[10px] font-bold px-1.5 py-0.5 rounded">
                      #{b.position}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold text-foreground truncate">{b.title}</p>
                      <Badge variant={b.isActive ? 'default' : 'secondary'} className="text-[10px]">
                        {b.isActive ? T.active : T.hidden}
                      </Badge>
                    </div>
                    {b.subtitle && <p className="text-sm text-muted-foreground truncate">{b.subtitle}</p>}
                    <div className="flex items-center gap-3 mt-2">
                      {b.btnText && (
                        <span className="text-xs bg-muted px-2 py-0.5 rounded font-medium">{b.btnText} → {b.btnLink}</span>
                      )}
                      <div className="flex items-center gap-1">
                        <span className="w-4 h-4 rounded border border-border" style={{ backgroundColor: b.bgColor }} />
                        <span className="text-xs text-muted-foreground">{b.bgColor}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    <Button
                      variant="ghost" size="icon"
                      onClick={() => handleToggle(b._id)}
                      className={b.isActive ? 'text-emerald-500 hover:text-emerald-600' : 'text-muted-foreground'}
                      title={b.isActive ? 'Hide' : 'Show'}
                    >
                      {b.isActive ? <Eye size={16} /> : <EyeOff size={16} />}
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => openEdit(b)} className="text-primary hover:text-primary/80">
                      <Pencil size={16} />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={() => handleDelete(b._id, b.title)} className="text-rose-500 hover:text-rose-600">
                      <Trash2 size={16} />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Form Modal */}
      {showForm && (
        <BannerForm
          banner={editing}
          onClose={closeForm}
          onSaved={closeForm}
        />
      )}
    </div>
  )
}
