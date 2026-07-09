import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { useAdminLoginMutation } from '@/features/auth/authApi'
import { ShieldCheck, Lock, Phone, ArrowRight, Loader2 } from 'lucide-react'

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card } from "@/components/ui/card"

export default function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from?.pathname || '/admin'

  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  const [adminLogin, { isLoading }] = useAdminLoginMutation()

  const handleLogin = async (e) => {
    e.preventDefault()
    if (!phone || !password) return toast.error('Please fill in all fields')

    try {
      const res = await adminLogin({ phone, password }).unwrap()
      toast.success(res.message || 'Welcome to Dashboard')
      
      if (res.data?.user?.role === 'staff') {
        navigate('/staff')
      } else {
        navigate(from, { replace: true })
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Invalid credentials')
    }
  }

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Dynamic Background Effects */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px] pointer-events-none" />

      <Card className="w-full max-w-[900px] flex flex-col md:flex-row border-border/50 shadow-2xl bg-card/80 backdrop-blur-xl overflow-hidden rounded-2xl">
        
        {/* Left Side: Branding / Info */}
        <div className="w-full md:w-5/12 bg-secondary/30 p-8 flex flex-col justify-between relative overflow-hidden border-r border-border/50">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-transparent opacity-50" />
          
          <div className="relative z-10 space-y-6">
            <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center ring-1 ring-primary/20 shadow-inner">
              <ShieldCheck className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-foreground tracking-tight">System Portal</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Secure access for administrators and authorized staff members. Please authenticate to continue.
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-12 md:mt-0">
            <div className="p-4 rounded-xl bg-background/50 border border-border/50 backdrop-blur-sm shadow-sm">
              <div className="flex items-center gap-3">
                <div className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
                </div>
                <span className="text-xs font-medium text-muted-foreground">System fully operational</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-7/12 p-8 md:p-12 bg-card flex flex-col justify-center relative">
          <div className="mb-8">
            <h3 className="text-xl font-semibold text-foreground tracking-tight">Welcome back</h3>
            <p className="text-muted-foreground text-sm mt-1">Enter your credentials to access the dashboard</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2.5">
              <Label htmlFor="phone">Phone Number</Label>
              <div className="relative group">
                <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  id="phone"
                  type="tel"
                  placeholder="01XXXXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="pl-10 h-12 bg-secondary/20 focus-visible:bg-background transition-all rounded-xl border-border/50"
                  autoFocus
                />
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
              </div>
              <div className="relative group">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 bg-secondary/20 focus-visible:bg-background transition-all rounded-xl border-border/50"
                />
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold mt-4 transition-all hover:scale-[1.01] active:scale-[0.99] rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-5 h-5" />
                </>
              )}
            </Button>
          </form>
        </div>

      </Card>
    </div>
  )
}
