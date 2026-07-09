import React, { useState, useEffect } from 'react'
import { useSelector } from 'react-redux'
import { 
  useGetStaffQuery, 
  useUpdateStaffMutation 
} from '@/features/admin/staff/adminStaffApi'
import { useLanguage } from '@/components/LanguageProvider'
import { 
  ShieldCheck, Users, ShoppingBag, ShoppingCart, 
  BarChart, Settings, Save, AlertCircle, CheckCircle2,
  ChevronRight, Info
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import toast from 'react-hot-toast'

const getPermissionModules = (lang, t) => [
  {
    id: 'orders',
    title: t.admin.permissions.modules.orders.title,
    desc: t.admin.permissions.modules.orders.desc,
    icon: ShoppingCart,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50 dark:bg-blue-500/10',
    permissions: [
      { id: 'orders.view', label: t.admin.permissions.labels['orders.view'] || (lang === 'bn' ? 'অর্ডার দেখুন' : 'View Orders') },
      { id: 'orders.manage', label: t.admin.permissions.labels['orders.manage'] || (lang === 'bn' ? 'অর্ডার আপডেট/মুছে ফেলুন' : 'Update/Delete Orders') },
    ]
  },
  {
    id: 'catalog',
    title: t.admin.permissions.modules.catalog.title,
    desc: t.admin.permissions.modules.catalog.desc,
    icon: ShoppingBag,
    color: 'text-emerald-500',
    bgColor: 'bg-emerald-50 dark:bg-emerald-500/10',
    permissions: [
      { id: 'products.view', label: t.admin.permissions.labels['products.view'] || (lang === 'bn' ? 'পণ্য দেখুন' : 'View Products') },
      { id: 'products.manage', label: t.admin.permissions.labels['products.manage'] || (lang === 'bn' ? 'পণ্য যোগ/সম্পাদনা/মুছুন' : 'Add/Edit/Delete Products') },
      { id: 'inventory.manage', label: t.admin.permissions.labels['inventory.manage'] || (lang === 'bn' ? 'স্টক ও ইনভেন্টরি পরিচালনা' : 'Manage Stock & Inventory') },
    ]
  },
  {
    id: 'customers',
    title: t.admin.permissions.modules.customers.title,
    desc: t.admin.permissions.modules.customers.desc,
    icon: Users,
    color: 'text-purple-500',
    bgColor: 'bg-purple-50 dark:bg-purple-500/10',
    permissions: [
      { id: 'customers.view', label: t.admin.permissions.labels['customers.view'] || (lang === 'bn' ? 'গ্রাহক দেখুন' : 'View Customers') },
      { id: 'customers.manage', label: t.admin.permissions.labels['customers.manage'] || (lang === 'bn' ? 'গ্রাহক ব্লক/অবরোধ সরান' : 'Block/Unblock Customers') },
    ]
  },
  {
    id: 'marketing',
    title: t.admin.permissions.modules.marketing.title,
    desc: t.admin.permissions.modules.marketing.desc,
    icon: BarChart,
    color: 'text-orange-500',
    bgColor: 'bg-orange-50 dark:bg-orange-500/10',
    permissions: [
      { id: 'marketing.coupons', label: t.admin.permissions.labels['marketing.coupons'] || (lang === 'bn' ? 'কুপন পরিচালনা' : 'Manage Coupons') },
      { id: 'marketing.campaigns', label: t.admin.permissions.labels['marketing.campaigns'] || (lang === 'bn' ? 'ক্যাম্পেইন পরিচালনা' : 'Manage Campaigns') },
    ]
  },
  {
    id: 'system',
    title: t.admin.permissions.modules.system.title,
    desc: t.admin.permissions.modules.system.desc,
    icon: Settings,
    color: 'text-slate-500',
    bgColor: 'bg-slate-50 dark:bg-slate-500/10',
    permissions: [
      { id: 'finance.view', label: t.admin.permissions.labels['finance.view'] || (lang === 'bn' ? 'আর্থিক বিশ্লেষণ দেখুন' : 'View Financial Analytics') },
      { id: 'settings.manage', label: t.admin.permissions.labels['settings.manage'] || (lang === 'bn' ? 'গ্লোবাল সেটিংস পরিচালনা' : 'Manage Global Settings') },
    ]
  }
]

export default function AdminPermissions() {
  const { lang, t } = useLanguage()
  const { data, isLoading, refetch } = useGetStaffQuery()
  const [updateStaff, { isLoading: isUpdating }] = useUpdateStaffMutation()
  
  const [selectedStaffId, setSelectedStaffId] = useState(null)
  const [activePermissions, setActivePermissions] = useState([])

  const staffList = data?.data?.staff || []
  const selectedStaff = staffList.find(s => s._id === selectedStaffId)
  const isOwner = selectedStaff?.role === 'owner'
  const isAdmin = selectedStaff?.role === 'admin'

  // Load staff permissions when selecting
  useEffect(() => {
    if (selectedStaffId) {
      const staff = staffList.find(s => s._id === selectedStaffId)
      if (staff) {
        setActivePermissions(staff.permissions || [])
      }
    } else if (staffList.length > 0) {
      const firstStaff = staffList.find(s => s.role !== 'owner') || staffList[0]
      if (firstStaff && !selectedStaffId) {
        setSelectedStaffId(firstStaff._id)
      }
    }
  }, [selectedStaffId, staffList])

  const togglePermission = (permId) => {
    if (isOwner || isAdmin) return
    setActivePermissions(prev => 
      prev.includes(permId) 
        ? prev.filter(p => p !== permId) 
        : [...prev, permId]
    )
  }

  const handleSave = async () => {
    if (!selectedStaffId) return
    try {
      await updateStaff({ 
        id: selectedStaffId, 
        permissions: activePermissions 
      }).unwrap()
      toast.success(t.admin.permissions.toastSuccess || 'Permissions updated successfully!')
      refetch()
    } catch (err) {
      toast.error(err?.data?.message || t.admin.permissions.toastError || 'Failed to update permissions')
    }
  }

  const modules = getPermissionModules(lang, t)

  if (isLoading) return (
    <div className="p-8 space-y-6">
      <Skeleton className="h-20 w-1/3" />
      <div className="grid grid-cols-12 gap-8">
        <Skeleton className="col-span-4 h-[500px]" />
        <Skeleton className="col-span-8 h-[500px]" />
      </div>
    </div>
  )

  return (
    <div className="p-4 lg:p-8 max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">{t.admin.permissions.title}</h1>
          <p className="text-muted-foreground mt-1">{t.admin.permissions.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Staff List */}
        <Card className="lg:col-span-4 border-none shadow-xl shadow-slate-200/50 dark:shadow-none bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              {t.admin.permissions.selectStaff}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 p-3">
            {staffList.map(staff => (
              <button
                key={staff._id}
                onClick={() => setSelectedStaffId(staff._id)}
                className={cn(
                  "w-full flex items-center gap-3 p-3 rounded-xl transition-all duration-200 group relative overflow-hidden text-left",
                  selectedStaffId === staff._id 
                    ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20 scale-[1.02]" 
                    : "hover:bg-muted text-foreground"
                )}
              >
                <div className={cn(
                  "w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0",
                  selectedStaffId === staff._id ? "bg-white/20" : "bg-primary/10 text-primary"
                )}>
                  {staff.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex flex-col items-start min-w-0 flex-1">
                  <span className="text-sm font-semibold truncate w-full">{staff.name}</span>
                  <div className="flex items-center gap-2">
                    <span className={cn(
                      "text-[10px] uppercase tracking-wider font-bold",
                      selectedStaffId === staff._id ? "text-primary-foreground/70" : "text-muted-foreground"
                    )}>
                      {staff.role}
                    </span>
                    {staff.role === 'owner' && <Badge className="h-4 px-1 bg-amber-500 hover:bg-amber-500 border-none text-[8px]">OWNER</Badge>}
                  </div>
                </div>
                {selectedStaffId === staff._id && <ChevronRight className="ml-auto w-4 h-4" />}
              </button>
            ))}
          </CardContent>
        </Card>

        {/* Right: Permissions Grid */}
        <div className="lg:col-span-8 space-y-6">
          {!selectedStaff ? (
            <Card className="border-dashed border-2 flex flex-col items-center justify-center p-12 text-center bg-transparent">
              <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
                <ShieldCheck className="w-8 h-8 text-muted-foreground" />
              </div>
              <CardTitle>{t.admin.permissions.emptyTitle}</CardTitle>
              <CardDescription>{t.admin.permissions.emptyDesc}</CardDescription>
            </Card>
          ) : (
            <>
              {/* Profile Overview Card */}
              <Card className="border-none shadow-lg bg-gradient-to-br from-slate-900 to-slate-800 text-white overflow-hidden relative">
                <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                  <ShieldCheck size={120} />
                </div>
                <CardContent className="p-6">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center gap-4">
                      <div className="w-14 h-14 rounded-2xl bg-white/10 flex items-center justify-center text-2xl font-bold backdrop-blur-md border border-white/10">
                        {selectedStaff.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{t.admin.permissions.permissionsFor} {selectedStaff.name}</h2>
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="outline" className="text-white border-white/20 capitalize bg-white/5">
                            {t.admin.permissions.role} {selectedStaff.role}
                          </Badge>
                          {selectedStaff.phone && <span className="text-xs text-slate-400">{selectedStaff.phone}</span>}
                        </div>
                      </div>
                    </div>
                    <Button 
                      onClick={handleSave} 
                      disabled={isUpdating || isOwner || isAdmin}
                      className="bg-white text-slate-900 hover:bg-slate-100 shadow-xl shadow-white/10 font-bold px-8 py-6 rounded-2xl w-full sm:w-auto"
                    >
                      {isUpdating ? t.admin.permissions.saving : (
                        <span className="flex items-center gap-2">
                          <Save size={18} /> {t.admin.permissions.saveChanges}
                        </span>
                      )}
                    </Button>
                  </div>
                  
                  {(isOwner || isAdmin) && (
                    <div className="mt-6 flex items-center gap-3 p-4 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-200 text-sm">
                      <Info className="w-5 h-5 shrink-0" />
                      <p>{t.admin.permissions.ownerBypass || "Full administrative access granted by role."}</p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Permission Modules */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {modules.map((module) => (
                  <Card key={module.id} className="border-none shadow-md hover:shadow-lg transition-shadow bg-white dark:bg-slate-900/40">
                    <CardHeader className="pb-4">
                      <div className="flex items-center gap-3">
                        <div className={cn("p-2 rounded-lg", module.bgColor)}>
                          <module.icon className={cn("w-5 h-5", module.color)} />
                        </div>
                        <div>
                          <CardTitle className="text-base">{module.title}</CardTitle>
                          <CardDescription className="text-[11px] leading-tight mt-0.5">{module.desc}</CardDescription>
                        </div>
                      </div>
                    </CardHeader>
                    <Separator className="opacity-50" />
                    <CardContent className="pt-6 space-y-4">
                      {module.permissions.map((perm) => (
                        <div key={perm.id} className="flex items-center justify-between group">
                          <div className="flex flex-col">
                            <span className="text-sm font-medium group-hover:text-primary transition-colors">{perm.label}</span>
                            <span className="text-[10px] text-muted-foreground uppercase tracking-tight">{perm.id.replace('.', ' • ')}</span>
                          </div>
                          <Switch
                            checked={isOwner || isAdmin || activePermissions.includes(perm.id)}
                            onCheckedChange={() => togglePermission(perm.id)}
                            disabled={isOwner || isAdmin}
                            className={cn(
                              "data-[state=checked]:bg-primary",
                              (isOwner || isAdmin) && "opacity-50 cursor-not-allowed"
                            )}
                          />
                        </div>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
