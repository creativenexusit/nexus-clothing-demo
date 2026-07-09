import { useState } from 'react'
import { toast } from 'react-hot-toast'
import { Search, ShieldAlert, Star, ShieldCheck, MapPin, Users, UserPlus, ShieldX, Crown, MoreVertical, Mail, Phone, ExternalLink } from 'lucide-react'
import { 
  useGetUsersQuery, 
  useBlockUserMutation, 
  useUnblockUserMutation, 
  useTagVIPMutation 
} from '@/features/admin/users/adminUsersApi'

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useLanguage } from '@/components/LanguageProvider'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

export default function AdminUsers() {
  const { t, lang } = useLanguage()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [roleFilter, setRoleFilter] = useState('')
  const [vipFilter, setVipFilter] = useState('')

  const { data, isLoading, isFetching } = useGetUsersQuery({ search, page, limit: 10, role: roleFilter, isVIP: vipFilter })
  const users = data?.data?.users || []
  const pagination = data?.data?.pagination || {}

  const [blockUser] = useBlockUserMutation()
  const [unblockUser] = useUnblockUserMutation()
  const [tagVip] = useTagVIPMutation()

  const handleToggleBlock = async (user) => {
    try {
      if (user.isBlocked) {
        await unblockUser(user._id).unwrap()
        toast.success(t.admin.users.toastUnblockSuccess)
      } else {
        if (!window.confirm(t.admin.users.confirmBlock)) return
        await blockUser(user._id).unwrap()
        toast.success(t.admin.users.toastBlockSuccess)
      }
    } catch (err) {
      toast.error(lang === 'bn' ? "অবস্থা আপডেট ব্যর্থ হয়েছে" : "Status update failed")
    }
  }

  const handleToggleVIP = async (user) => {
    try {
      await tagVip({ id: user._id, isVIP: !user.isVIP }).unwrap()
      toast.success(t.admin.users.toastVipSuccess)
    } catch (err) {
      toast.error(lang === 'bn' ? "VIP অবস্থা আপডেট ব্যর্থ হয়েছে" : "VIP status update failed")
    }
  }

  // Stats for the header
  const stats = [
    { label: lang === 'bn' ? 'মোট ইউজার' : 'Total Users', value: pagination.total || 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: lang === 'bn' ? 'ভিআইপি মেম্বার' : 'VIP Members', value: users.filter(u => u.isVIP).length, icon: Crown, color: 'text-amber-600', bg: 'bg-amber-500/10' },
    { label: lang === 'bn' ? 'স্টাফ ও ম্যানেজার' : 'Staff & Managers', value: users.filter(u => u.role !== 'customer').length, icon: UserPlus, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: lang === 'bn' ? 'ব্লকড ইউজার' : 'Blocked Users', value: users.filter(u => u.isBlocked).length, icon: ShieldX, color: 'text-rose-600', bg: 'bg-rose-500/10' },
  ]

  return (
    <div className="space-y-6 max-w-[1600px] mx-auto">
      {/* Header & Stats */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-bold tracking-tight text-foreground">{t.admin.users.title}</h2>
          <p className="text-muted-foreground">{t.admin.users.subtitle}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, i) => (
          <Card key={i} className="border-border/50 shadow-sm overflow-hidden relative group">
            <div className={`absolute top-0 right-0 w-16 h-16 -mr-4 -mt-4 rounded-full ${s.bg} opacity-50 group-hover:scale-110 transition-transform`} />
            <CardContent className="p-5 flex items-center gap-4 relative">
              <div className={`p-2.5 rounded-xl ${s.bg}`}>
                <s.icon className={`h-5 w-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider">{s.label}</p>
                <h3 className="text-2xl font-black text-foreground">{s.value}</h3>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content */}
      <Card className="border-border/50 shadow-xl bg-card/50 backdrop-blur-sm overflow-hidden">
        <CardHeader className="border-b border-border/50 pb-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <CardTitle className="text-xl font-bold">{t.admin.users.allUsers}</CardTitle>
              <CardDescription>{t.admin.users.allUsersDesc}</CardDescription>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t.admin.users.searchUser}
                  className="pl-9 w-64 bg-background border-border/50 focus-visible:ring-1"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>

              <select 
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-9 px-3 rounded-md border border-border/50 bg-background text-sm focus:outline-none focus:ring-1"
              >
                <option value="">{lang === 'bn' ? 'সকল রোল' : 'All Roles'}</option>
                <option value="customer">Customer</option>
                <option value="staff">Staff</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>

              <select 
                value={vipFilter}
                onChange={(e) => setVipFilter(e.target.value)}
                className="h-9 px-3 rounded-md border border-border/50 bg-background text-sm focus:outline-none focus:ring-1"
              >
                <option value="">{lang === 'bn' ? 'সকল ইউজার' : 'All Status'}</option>
                <option value="true">VIP Members</option>
                <option value="false">Regular Members</option>
              </select>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="p-0">
          <div className="relative overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/30 hover:bg-muted/30">
                  <TableHead className="pl-6 w-[300px]">{t.admin.users.tableUser}</TableHead>
                  <TableHead>{t.admin.users.tableLocation}</TableHead>
                  <TableHead>{t.admin.users.tableRole}</TableHead>
                  <TableHead>{lang === 'bn' ? 'লেনদেন' : 'Activity'}</TableHead>
                  <TableHead className="text-right pr-6">{t.admin.users.tableAction}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell colSpan={5} className="h-16 animate-pulse bg-muted/20" />
                    </TableRow>
                  ))
                ) : users.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="h-40 text-center">
                      <div className="flex flex-col items-center justify-center gap-2 text-muted-foreground">
                        <Users size={40} className="opacity-20" />
                        <p>{t.admin.users.noUsers}</p>
                      </div>
                    </TableCell>
                  </TableRow>
                ) : (
                  users.map((user) => (
                    <TableRow key={user._id} className={`group hover:bg-muted/30 transition-colors ${user.isBlocked ? "bg-destructive/5 opacity-80" : ""}`}>
                      <TableCell className="pl-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0 border border-border/50 shadow-sm
                            ${user.isVIP ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-primary/5 text-primary'}
                          `}>
                            {user.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-foreground truncate">{user.name}</span>
                              {user.isVIP && <Crown size={12} className="text-amber-500 fill-amber-500" />}
                            </div>
                            <div className="flex flex-col gap-0.5 mt-0.5">
                              <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                                <Phone size={10} /> {user.phone}
                              </div>
                              {user.email && (
                                <div className="flex items-center gap-1.5 text-xs text-muted-foreground truncate max-w-[180px]">
                                  <Mail size={10} /> {user.email}
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          {user.primaryDistrict ? (
                            <div className="flex items-center gap-1.5 text-xs font-bold text-foreground bg-primary/5 px-2 py-1 rounded-md border border-primary/10 w-fit">
                              <MapPin size={10} className="text-primary" />
                              {user.primaryDistrict}
                            </div>
                          ) : (
                            <span className="text-xs text-muted-foreground italic opacity-50">Not specified</span>
                          )}
                          <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-tight">
                            Joined: {new Date(user.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </TableCell>
                      
                      <TableCell>
                        <div className="flex flex-col gap-2">
                          <Badge 
                            variant={user.role === 'admin' ? 'default' : 'secondary'} 
                            className={`w-fit capitalize text-[10px] font-black tracking-widest px-2 py-0.5 border
                              ${user.role === 'admin' ? 'bg-primary' : 'bg-background'}
                            `}
                          >
                            {user.role}
                          </Badge>
                          <div className="flex gap-1.5">
                            {user.isBlocked && <Badge variant="destructive" className="text-[9px] px-1.5 py-0">BLOCKED</Badge>}
                            {user.isFraudulent && <Badge className="bg-rose-600 text-white text-[9px] px-1.5 py-0">FRAUD</Badge>}
                          </div>
                        </div>
                      </TableCell>
  
                      <TableCell>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[11px] font-bold text-foreground">
                            <span>Spent:</span>
                            <span className="text-primary">{formatCurrency(user.totalSpent)}</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                            <span>Orders:</span>
                            <span className="text-foreground">{user.totalOrders || 0}</span>
                          </div>
                          <div className="w-full bg-muted h-1 rounded-full overflow-hidden">
                            <div 
                              className="bg-primary h-full rounded-full transition-all duration-500" 
                              style={{ width: `${Math.min((user.totalOrders || 0) * 10, 100)}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
  
                      <TableCell className="text-right pr-6">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8 hover:bg-muted transition-colors rounded-full">
                              <MoreVertical size={16} className="text-muted-foreground" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48 border-border/50 shadow-xl p-1">
                            <DropdownMenuLabel className="text-[10px] font-black text-muted-foreground uppercase tracking-widest px-2 py-1.5">User Actions</DropdownMenuLabel>
                            
                            <DropdownMenuItem onClick={() => handleToggleVIP(user)} className="cursor-pointer gap-2 py-2">
                              <Star size={14} className={user.isVIP ? "fill-amber-500 text-amber-500" : "text-muted-foreground"} />
                              <span className="text-sm font-medium">{user.isVIP ? 'Remove VIP' : 'Make VIP Member'}</span>
                            </DropdownMenuItem>

                            <DropdownMenuItem onClick={() => handleToggleBlock(user)} className={`cursor-pointer gap-2 py-2 ${user.isBlocked ? 'text-emerald-600' : 'text-rose-600'}`}>
                              {user.isBlocked ? <ShieldCheck size={14} /> : <ShieldAlert size={14} />}
                              <span className="text-sm font-medium">{user.isBlocked ? 'Unblock User' : 'Block User'}</span>
                            </DropdownMenuItem>

                            <DropdownMenuSeparator />
                            
                            <DropdownMenuItem className="cursor-pointer gap-2 py-2 text-muted-foreground">
                              <ExternalLink size={14} />
                              <span className="text-sm font-medium">View History</span>
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
        
        {/* Pagination Info */}
        <div className="p-4 border-t border-border/50 bg-muted/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">
            {lang === 'bn' ? `মোট ${pagination.total || 0} ইউজার পাওয়া গেছে` : `Showing ${users.length} of ${pagination.total || 0} users`}
          </p>
          <div className="flex items-center gap-2">
             <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.max(1, p - 1))} 
                disabled={page === 1}
                className="h-8 border-border/50"
             >
               Previous
             </Button>
             <span className="text-xs font-bold px-3">Page {page} of {pagination.pages || 1}</span>
             <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setPage(p => Math.min(pagination.pages, p + 1))} 
                disabled={page === pagination.pages}
                className="h-8 border-border/50"
             >
               Next
             </Button>
          </div>
        </div>
      </Card>
    </div>
  )
}

