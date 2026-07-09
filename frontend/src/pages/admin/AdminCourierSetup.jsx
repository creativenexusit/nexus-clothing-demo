import { useState, useEffect } from 'react'
import { Truck, CheckCircle2, XCircle, Save, ExternalLink, ShieldCheck, Globe, CreditCard, Info } from 'lucide-react'
import { useGetCourierConfigQuery, useUpdateCourierConfigMutation } from '@/features/admin/delivery/adminDeliveryApi'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { useLanguage } from '@/components/LanguageProvider'
import toast from 'react-hot-toast'

const formatNumber = (n) => new Intl.NumberFormat().format(n || 0)

const COURIER_META = {
  pathao: { 
    color: 'text-rose-500', 
    bg: 'bg-rose-500/10', 
    website: 'https://courier.pathao.com',
    icon: <Truck className="text-rose-500" size={20} />
  },
  redx: { 
    color: 'text-orange-500', 
    bg: 'bg-orange-500/10', 
    website: 'https://redx.com.bd',
    icon: <Truck className="text-orange-500" size={20} />
  },
  steadfast: { 
    color: 'text-blue-500', 
    bg: 'bg-blue-500/10', 
    website: 'https://steadfast.com.bd',
    icon: <Truck className="text-blue-500" size={20} />
  },
}

export default function AdminCourierSetup() {
  const { t, lang } = useLanguage()
  const { data, isLoading, refetch } = useGetCourierConfigQuery()
  const [updateConfig, { isLoading: isSaving }] = useUpdateCourierConfigMutation()

  const config = data?.data || {}
  const couriers = config.couriers || []

  const [form, setForm] = useState({
    enablePathao: false, pathaoClientId: '', pathaoClientSecret: '', pathaoStoreId: '',
    enableRedX: false, redxApiKey: '',
    enableSteadfast: false, steadfastApiKey: '', steadfastSecretKey: '',
    deliveryChargeInsideDhaka: 60,
    deliveryChargeOutsideDhaka: 120,
    freeDeliveryAbove: 0,
  })

  // Sync form with loaded data
  useEffect(() => {
    if (!isLoading && couriers.length > 0) {
      const pathao    = couriers.find(c => c.id === 'pathao') || {}
      const redx      = couriers.find(c => c.id === 'redx') || {}
      const steadfast = couriers.find(c => c.id === 'steadfast') || {}
      setForm({
        enablePathao:              pathao.enabled || false,
        pathaoClientId:            '', // Don't prefill secrets for security
        pathaoClientSecret:        '',
        pathaoStoreId:             config.pathaoStoreId || '',
        enableRedX:                redx.enabled || false,
        redxApiKey:                '',
        enableSteadfast:           steadfast.enabled || false,
        steadfastApiKey:           '',
        steadfastSecretKey:        '',
        deliveryChargeInsideDhaka:  config.deliveryChargeInsideDhaka || 60,
        deliveryChargeOutsideDhaka: config.deliveryChargeOutsideDhaka || 120,
        freeDeliveryAbove:          config.freeDeliveryAbove || 0,
      })
    }
  }, [isLoading, couriers, config])

  const handleSave = async () => {
    try {
      await updateConfig(form).unwrap()
      toast.success(t.admin.couriers.toastSuccess)
      refetch()
    } catch (err) {
      toast.error(err?.data?.message || t.admin.couriers.toastError)
    }
  }

  if (isLoading) return (
    <div className="space-y-6">
      <div className="h-10 bg-muted rounded w-1/3 animate-pulse" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="h-32 bg-muted rounded-xl animate-pulse" />
        ))}
      </div>
      <div className="h-64 bg-muted rounded-xl animate-pulse" />
    </div>
  )

  const courierT = t.admin.couriers

  return (
    <div className="space-y-8 max-w-5xl pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-border/50 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
            {courierT.title}
          </h1>
          <p className="text-muted-foreground mt-1 font-medium">{courierT.subtitle}</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="outline" className="bg-emerald-500/5 text-emerald-600 border-emerald-500/20 py-1.5 px-3 gap-2">
            <ShieldCheck size={14} /> Encrypted Secrets
          </Badge>
        </div>
      </div>

      {/* Courier Performance Overview */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <Globe size={20} className="text-primary" /> {courierT.statsTitle}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {couriers.map((courier) => {
            const meta = COURIER_META[courier.id] || { bg: 'bg-muted', color: 'text-muted-foreground', icon: <Truck size={20} /> }
            return (
              <Card key={courier.id} className="border-border/50 hover:shadow-md transition-shadow overflow-hidden group">
                <div className={`h-1 w-full ${courier.enabled ? 'bg-primary' : 'bg-muted'}`} />
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-4">
                    <div className={`p-2.5 rounded-xl ${meta.bg} ${meta.color} group-hover:scale-110 transition-transform`}>
                      {meta.icon}
                    </div>
                    {courier.enabled ? (
                      <Badge className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 hover:bg-emerald-500/20">Active</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-muted text-muted-foreground">Inactive</Badge>
                    )}
                  </div>
                  <h3 className="font-bold text-lg">{courier.name}</h3>
                  <div className="mt-4 grid grid-cols-2 gap-4">
                    <div className="space-y-0.5">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Total Orders</p>
                      <p className="text-xl font-bold">{formatNumber(courier.stats?.totalOrders)}</p>
                    </div>
                    <div className="space-y-0.5">
                      <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-wider">Delivered</p>
                      <p className="text-xl font-bold text-emerald-500">{formatNumber(courier.stats?.delivered)}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          {/* Pathao Setup */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-500/10 flex items-center justify-center">
                    <Truck size={20} className="text-rose-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold">{courierT.pathaoTitle}</CardTitle>
                    <CardDescription className="text-xs">{courierT.pathaoDesc}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <a href="https://courier.pathao.com" target="_blank" rel="noreferrer" className="text-xs font-bold text-primary hover:underline flex items-center gap-1">
                    Merchant Panel <ExternalLink size={12} />
                  </a>
                  <Switch
                    checked={form.enablePathao}
                    onCheckedChange={(val) => setForm({ ...form, enablePathao: val })}
                  />
                </div>
              </div>
            </CardHeader>
            {form.enablePathao && (
              <CardContent className="p-6 animate-in slide-in-from-top-2 duration-300">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.clientId}</Label>
                    <Input
                      placeholder="Enter Client ID"
                      value={form.pathaoClientId}
                      onChange={(e) => setForm({ ...form, pathaoClientId: e.target.value })}
                      className="bg-muted/30 focus-visible:ring-rose-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.clientSecret}</Label>
                    <Input
                      type="password"
                      placeholder="••••••••••••"
                      value={form.pathaoClientSecret}
                      onChange={(e) => setForm({ ...form, pathaoClientSecret: e.target.value })}
                      className="bg-muted/30 focus-visible:ring-rose-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.storeId}</Label>
                    <Input
                      placeholder="Enter Store ID"
                      value={form.pathaoStoreId}
                      onChange={(e) => setForm({ ...form, pathaoStoreId: e.target.value })}
                      className="bg-muted/30 focus-visible:ring-rose-500"
                    />
                  </div>
                </div>
                <div className="mt-6 p-3 rounded-lg bg-amber-500/5 border border-amber-500/10 flex items-start gap-3">
                  <Info size={16} className="text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-700 font-medium">
                    {lang === 'bn' 
                      ? 'পাথাও পোর্টালে গিয়ে API সেকশন থেকে আপনার Client ID এবং Secret সংগ্রহ করুন।' 
                      : 'Get your API credentials from the Pathao Merchant Panel under the API settings section.'}
                  </p>
                </div>
              </CardContent>
            )}
          </Card>

          {/* RedX Setup */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center">
                    <Truck size={20} className="text-orange-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold">{courierT.redxTitle}</CardTitle>
                    <CardDescription className="text-xs">{courierT.redxDesc}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Switch
                    checked={form.enableRedX}
                    onCheckedChange={(val) => setForm({ ...form, enableRedX: val })}
                  />
                </div>
              </div>
            </CardHeader>
            {form.enableRedX && (
              <CardContent className="p-6 animate-in slide-in-from-top-2 duration-300">
                <div className="space-y-2 max-w-sm">
                  <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.apiKey}</Label>
                  <Input
                    type="password"
                    placeholder="••••••••••••"
                    value={form.redxApiKey}
                    onChange={(e) => setForm({ ...form, redxApiKey: e.target.value })}
                    className="bg-muted/30 focus-visible:ring-orange-500"
                  />
                </div>
              </CardContent>
            )}
          </Card>

          {/* Steadfast Setup */}
          <Card className="border-border/50 shadow-sm">
            <CardHeader className="border-b border-border/50 pb-4 bg-muted/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-500/10 flex items-center justify-center">
                    <Truck size={20} className="text-blue-500" />
                  </div>
                  <div>
                    <CardTitle className="text-base font-bold">{courierT.steadfastTitle}</CardTitle>
                    <CardDescription className="text-xs">{courierT.steadfastDesc}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <Switch
                    checked={form.enableSteadfast}
                    onCheckedChange={(val) => setForm({ ...form, enableSteadfast: val })}
                  />
                </div>
              </div>
            </CardHeader>
            {form.enableSteadfast && (
              <CardContent className="p-6 animate-in slide-in-from-top-2 duration-300">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.apiKey}</Label>
                    <Input
                      type="password"
                      placeholder="••••••••••••"
                      value={form.steadfastApiKey}
                      onChange={(e) => setForm({ ...form, steadfastApiKey: e.target.value })}
                      className="bg-muted/30 focus-visible:ring-blue-500"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.secretKey}</Label>
                    <Input
                      type="password"
                      placeholder="••••••••••••"
                      value={form.steadfastSecretKey}
                      onChange={(e) => setForm({ ...form, steadfastSecretKey: e.target.value })}
                      className="bg-muted/30 focus-visible:ring-blue-500"
                    />
                  </div>
                </div>
              </CardContent>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          {/* Delivery Charges */}
          <Card className="border-border/50 shadow-sm sticky top-6">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="text-base font-bold flex items-center gap-2">
                <CreditCard size={18} className="text-primary" /> {courierT.deliveryCharges}
              </CardTitle>
              <CardDescription className="text-xs">{courierT.deliveryChargesDesc}</CardDescription>
            </CardHeader>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.insideDhaka}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-bold">৳</span>
                  <Input
                    type="number" min="0"
                    value={form.deliveryChargeInsideDhaka}
                    onChange={(e) => setForm({ ...form, deliveryChargeInsideDhaka: Number(e.target.value) })}
                    className="pl-8 bg-muted/20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.outsideDhaka}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-bold">৳</span>
                  <Input
                    type="number" min="0"
                    value={form.deliveryChargeOutsideDhaka}
                    onChange={(e) => setForm({ ...form, deliveryChargeOutsideDhaka: Number(e.target.value) })}
                    className="pl-8 bg-muted/20"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label className="text-xs font-bold uppercase text-muted-foreground">{courierT.freeDelivery}</Label>
                  <span className="text-[10px] text-muted-foreground italic">{courierT.freeDeliveryDesc}</span>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-2.5 text-muted-foreground text-sm font-bold">৳</span>
                  <Input
                    type="number" min="0"
                    value={form.freeDeliveryAbove}
                    onChange={(e) => setForm({ ...form, freeDeliveryAbove: Number(e.target.value) })}
                    className="pl-8 bg-muted/20"
                  />
                </div>
              </div>

              <Button 
                onClick={handleSave} 
                disabled={isSaving} 
                className="w-full h-11 shadow-lg shadow-primary/20 transition-all active:scale-95"
              >
                {isSaving ? (
                  <span className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {courierT.saving}
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Save size={18} /> {courierT.save}
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
