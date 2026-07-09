import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { cn } from '@/lib/utils'
import { logout } from '@/features/auth/authSlice'
import toast from 'react-hot-toast'
import {
  LayoutDashboard, ShoppingCart, LogOut, X, ShoppingBag, Users, BarChart, Settings
} from 'lucide-react'

export default function StaffSidebar({ isOpen, setIsOpen }) {
  const location = useLocation()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { user } = useSelector((state) => state.auth)
  const permissions = user?.permissions || []

  const handleLogout = () => {
    dispatch(logout())
    toast.success('Logged out successfully')
    navigate('/login')
  }

  const hasPerm = (p) => user?.role === 'admin' || permissions.includes(p)

  const menuItems = [
    { title: 'Dashboard', icon: LayoutDashboard, path: '/staff', show: true },
    { title: 'Assigned Orders', icon: ShoppingCart, path: '/staff/orders', show: true },
    { title: 'Admin Panel', icon: Settings, path: '/admin', show: user?.role !== 'staff' || permissions.length > 0 },
  ]

  // Dynamic items based on permissions
  const dynamicItems = [
    { title: 'Catalog', icon: ShoppingBag, path: '/admin/products', show: hasPerm('products.view') },
    { title: 'All Orders', icon: ShoppingCart, path: '/admin/orders', show: hasPerm('orders.view') },
    { title: 'Customers', icon: Users, path: '/admin/users', show: hasPerm('customers.view') },
  ]

  const allItems = [...menuItems, ...dynamicItems].filter(i => i.show)

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed top-0 left-0 z-50 h-screen w-64 bg-card border-r border-border transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static flex flex-col',
          isOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="h-16 flex items-center justify-between px-6 border-b border-border">
          <span className="text-xl font-bold text-primary">Staff Portal</span>
          <button className="lg:hidden text-muted-foreground" onClick={() => setIsOpen(false)}>
            <X size={20} />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto py-6 px-4 space-y-2">
          {allItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === '/staff'}
              className={({ isActive }) => cn(
                'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200',
                isActive 
                  ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/20' 
                  : 'text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
              onClick={() => { if (window.innerWidth < 1024) setIsOpen(false) }}
            >
              <item.icon size={20} />
              {item.title}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-border mt-auto">
          <div className="flex items-center gap-3 p-3 rounded-2xl bg-muted/50 mb-4">
            <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold">
              {(user?.name || 'S').charAt(0).toUpperCase()}
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-semibold truncate">{user?.name || 'Staff'}</span>
              <span className="text-[10px] text-muted-foreground uppercase tracking-widest">{user?.role}</span>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors"
          >
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
    </>
  )
}
