import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Package, User, MapPin, CreditCard, Truck, Clock, UserCheck } from 'lucide-react'
import {
  useGetAdminOrderDetailQuery,
  useUpdateOrderStatusMutation,
  useAssignStaffMutation,
  useUpdateOrderItemMutation,
} from '@/features/admin/orders/adminOrdersApi'
import { useBookOrderMutation } from '@/features/admin/delivery/adminDeliveryApi'
import { useGetStaffQuery } from '@/features/admin/staff/adminStaffApi'
import { useGetSettingsQuery } from '@/features/settings/settingsApi'
import { generateInvoicePDF } from '@/utils/generateInvoice'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import toast from 'react-hot-toast'

const formatCurrency = (n) =>
  new Intl.NumberFormat('en-BD', { style: 'currency', currency: 'BDT', maximumFractionDigits: 0 }).format(n || 0)

const formatDate = (d) =>
  d ? new Date(d).toLocaleString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

const STATUS_COLORS = {
  pending:          'bg-orange-500/10 text-orange-500 border-orange-500/20',
  confirmed:        'bg-blue-500/10 text-blue-500 border-blue-500/20',
  processing:       'bg-violet-500/10 text-violet-500 border-violet-500/20',
  shipped:          'bg-cyan-500/10 text-cyan-500 border-cyan-500/20',
  delivered:        'bg-emerald-500/10 text-emerald-500 border-emerald-500/20',
  cancelled:        'bg-rose-500/10 text-rose-500 border-rose-500/20',
  return_requested: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
  returned:         'bg-slate-500/10 text-slate-500 border-slate-500/20',
}

const VALID_STATUSES = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled', 'return_requested', 'returned']

export default function AdminOrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data, isLoading } = useGetAdminOrderDetailQuery(id)
  const order = data?.data?.order

  const { data: staffData } = useGetStaffQuery()
  const staffList = staffData?.data?.staff || []

  const { data: settingsData } = useGetSettingsQuery()
  const settings = settingsData?.data?.settings

  const [updateStatus, { isLoading: isUpdating }] = useUpdateOrderStatusMutation()
  const [assignStaff, { isLoading: isAssigning }]  = useAssignStaffMutation()
  const [updateOrderItem, { isLoading: isUpdatingItem }] = useUpdateOrderItemMutation()
  const [bookOrder, { isLoading: isBooking }] = useBookOrderMutation()

  const [newStatus, setNewStatus]       = useState('')
  const [statusNote, setStatusNote]     = useState('')
  const [trackingId, setTrackingId]     = useState('')
  const [courierPartner, setCourier]    = useState('')
  const [selectedStaff, setSelectedStaff] = useState('')

  const [editingItemId, setEditingItemId] = useState(null)
  const [editItemData, setEditItemData] = useState({ size: '', color: '' })

  const handleStartEditItem = (item) => {
    setEditingItemId(item._id)
    setEditItemData({ size: item.size || '', color: item.color || '' })
  }

  const handleSaveItemEdit = async (itemId) => {
    try {
      await updateOrderItem({ id, itemId, ...editItemData }).unwrap()
      toast.success('Item updated successfully')
      setEditingItemId(null)
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update item')
    }
  }

  const handleStatusUpdate = async () => {
    if (!newStatus) return toast.error('Please select a status')
    try {
      await updateStatus({ id, status: newStatus, note: statusNote, trackingId, courierPartner }).unwrap()
      toast.success('Order status updated')
      
      // If order is confirmed, redirect to processing list
      if (newStatus === 'confirmed') {
        navigate('/admin/orders?status=processing')
      } else {
        setNewStatus(''); setStatusNote(''); setTrackingId(''); setCourier('')
      }
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to update status')
    }
  }

  const getAllowedStatuses = () => {
    if (!order) return VALID_STATUSES
    const currentStatus = order.status
    if (currentStatus === 'pending') return ['confirmed', 'cancelled']
    if (currentStatus === 'confirmed') return ['processing', 'cancelled']
    if (currentStatus === 'processing') return ['shipped', 'cancelled']
    if (currentStatus === 'shipped') return ['delivered', 'cancelled']
    if (currentStatus === 'delivered') return ['return_requested', 'returned']
    return VALID_STATUSES
  }

  const handleAssignStaff = async () => {
    if (!selectedStaff) return toast.error('Please select a staff member')
    try {
      await assignStaff({ id, staffId: selectedStaff }).unwrap()
      toast.success('Staff assigned successfully')
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to assign staff')
    }
  }

  if (isLoading) return (
    <div className="space-y-4">
      {Array.from({ length: 4 }).map((_, i) => (
        <Card key={i} className="border-border/50">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-3">
              <div className="h-4 bg-muted rounded w-1/4" />
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )

  if (!order) return (
    <div className="flex flex-col items-center justify-center py-20 gap-4">
      <Package size={48} className="text-muted-foreground" />
      <p className="text-muted-foreground">Order not found.</p>
      <Link to="/admin/orders"><Button variant="outline">Back to Orders</Button></Link>
    </div>
  )

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/orders')}>
          <ArrowLeft size={18} />
        </Button>
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-3">
            Order <span className="font-mono text-primary">#{order.orderNumber}</span>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${STATUS_COLORS[order.status] || ''}`}>
              {order.status}
            </span>
          </h1>
          <p className="text-muted-foreground text-sm">Placed on {formatDate(order.createdAt)}</p>
        </div>
        <div className="ml-auto">
          <Button 
            variant="outline" 
            size="sm" 
            className="gap-2 border-primary text-primary hover:bg-primary/5"
            onClick={() => generateInvoicePDF(order, settings)}
          >
            <Clock size={15} /> Download Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Package size={16} /> Order Items ({order.items?.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {order.items?.map((item) => (
                  <div key={item._id} className="p-4 flex items-center gap-4 group">
                    {item.productImage && (
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-14 h-14 rounded-lg object-cover border border-border/50"
                      />
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{item.productName}</p>
                      
                      {editingItemId === item._id ? (
                        <div className="flex gap-2 mt-2">
                          <input 
                            className="h-8 px-2 text-xs rounded border bg-background"
                            placeholder="Size"
                            value={editItemData.size}
                            onChange={e => setEditItemData(p => ({ ...p, size: e.target.value }))}
                          />
                          <input 
                            className="h-8 px-2 text-xs rounded border bg-background"
                            placeholder="Color"
                            value={editItemData.color}
                            onChange={e => setEditItemData(p => ({ ...p, color: e.target.value }))}
                          />
                          <Button size="sm" className="h-8 px-3" onClick={() => handleSaveItemEdit(item._id)} disabled={isUpdatingItem}>Save</Button>
                          <Button variant="ghost" size="sm" className="h-8 px-3" onClick={() => setEditingItemId(null)}>Cancel</Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <p className="text-xs text-muted-foreground">
                            {[item.size, item.color].filter(Boolean).join(' · ')} · SKU: {item.sku || '—'}
                          </p>
                          <button 
                            onClick={() => handleStartEditItem(item)}
                            className="text-[10px] text-primary hover:underline opacity-0 group-hover:opacity-100 transition-opacity"
                          >
                            Edit
                          </button>
                        </div>
                      )}
                      
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Qty: {item.quantity} × {formatCurrency(item.unitPrice)}
                      </p>
                    </div>
                    <p className="font-semibold shrink-0">{formatCurrency(item.totalPrice)}</p>
                  </div>
                ))}
              </div>
              <div className="px-4 py-3 border-t border-border/50 space-y-1 bg-muted/20">
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Subtotal</span><span>{formatCurrency(order.subtotal)}</span>
                </div>
                {order.discountAmount > 0 && (
                  <div className="flex justify-between text-sm text-emerald-500">
                    <span>Coupon ({order.couponCode})</span><span>-{formatCurrency(order.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Delivery</span><span>{formatCurrency(order.deliveryCharge)}</span>
                </div>
                <div className="flex justify-between font-semibold text-base border-t border-border/50 pt-2 mt-2">
                  <span>Total</span><span>{formatCurrency(order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock size={16} /> Status History
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              {order.statusHistory?.length === 0 ? (
                <p className="text-muted-foreground text-sm">No status updates yet.</p>
              ) : (
                <div className="space-y-3">
                  {[...( order.statusHistory || [])].reverse().map((h, i) => (
                    <div key={i} className="flex gap-3 text-sm">
                      <div className="w-2 h-2 rounded-full bg-primary mt-1.5 shrink-0" />
                      <div>
                        <span className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium border capitalize ${STATUS_COLORS[h.status] || ''}`}>
                          {h.status}
                        </span>
                        {h.note && <p className="text-muted-foreground mt-0.5">{h.note}</p>}
                        <div className="flex flex-col gap-0.5 mt-1">
                          <p className="text-xs text-muted-foreground">{formatDate(h.updatedAt)}</p>
                          {h.updatedBy && (
                            <p className="text-[11px] text-muted-foreground/80 flex items-center gap-1">
                              <User size={10} /> {h.updatedBy.name} {h.updatedBy.phone ? `(${h.updatedBy.phone})` : ''}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Order Note */}
          {order.notes && (
            <Card className="border-border/50 bg-amber-500/5 border-amber-500/20">
              <CardHeader className="border-b border-amber-500/10 pb-4">
                <CardTitle className="flex items-center gap-2 text-base text-amber-600">
                  <Clock size={16} /> Customer Note
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 text-sm italic text-muted-foreground">
                "{order.notes}"
              </CardContent>
            </Card>
          )}
          
          {/* Customer Info */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <User size={16} /> Customer
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-1 text-sm">
              <p className="font-medium">{order.user?.name}</p>
              <p className="text-muted-foreground">{order.user?.phone}</p>
              {order.user?.email && <p className="text-muted-foreground">{order.user?.email}</p>}
            </CardContent>
          </Card>

          {/* Shipping Address */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <MapPin size={16} /> Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 text-sm space-y-1">
              <p className="font-medium">{order.shippingAddress?.fullName}</p>
              <p className="text-muted-foreground">{order.shippingAddress?.phone}</p>
              <p className="text-muted-foreground">{order.shippingAddress?.addressLine1}</p>
              {order.shippingAddress?.addressLine2 && (
                <p className="text-muted-foreground">{order.shippingAddress?.addressLine2}</p>
              )}
              <p className="text-muted-foreground">
                {[order.shippingAddress?.city, order.shippingAddress?.district].filter(Boolean).join(', ')}
              </p>
            </CardContent>
          </Card>
 
          {/* Payment Info */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard size={16} /> Payment
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 text-sm space-y-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Method</span>
                <span className="capitalize font-medium">{order.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant={order.paymentStatus === 'paid' ? 'default' : 'outline'} className="capitalize text-xs">
                  {order.paymentStatus}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Update Status */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <Truck size={16} /> Update Status
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              <div className="space-y-1.5">
                <Label className="text-xs">New Status</Label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring capitalize"
                >
                  <option value="">Select status...</option>
                  {getAllowedStatuses().map((s) => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
              {newStatus === 'shipped' && (
                <>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Tracking ID</Label>
                    <input
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g. TRK123456"
                      value={trackingId}
                      onChange={(e) => setTrackingId(e.target.value)}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs">Courier Partner</Label>
                    <input
                      className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                      placeholder="e.g. Pathao, Paperfly"
                      value={courierPartner}
                      onChange={(e) => setCourier(e.target.value)}
                    />
                  </div>
                </>
              )}
              <div className="space-y-1.5">
                <Label className="text-xs">Note (Optional)</Label>
                <input
                  className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  placeholder="Add a note..."
                  value={statusNote}
                  onChange={(e) => setStatusNote(e.target.value)}
                />
              </div>
              <Button onClick={handleStatusUpdate} disabled={isUpdating || !newStatus} className="w-full" size="sm">
                {isUpdating ? 'Updating...' : 'Update Status'}
              </Button>

              {/* Automated Booking Button */}
              {['confirmed', 'processing', 'pending'].includes(order.status) && !order.trackingId && (
                <div className="pt-2 border-t border-border/50">
                  <Button
                    variant="outline"
                    className="w-full h-11 border-rose-200 hover:bg-rose-50 text-rose-600 font-bold gap-2"
                    onClick={async () => {
                      try {
                        await bookOrder(id).unwrap();
                        toast.success('Successfully booked with Pathao!');
                        refetch();
                      } catch (err) {
                        toast.error(err?.data?.message || 'Booking failed');
                      }
                    }}
                    disabled={isBooking}
                  >
                    {isBooking ? (
                      <div className="w-4 h-4 border-2 border-rose-600/30 border-t-rose-600 rounded-full animate-spin" />
                    ) : (
                      <Truck size={16} />
                    )}
                    Book with Pathao
                  </Button>
                  <p className="text-[10px] text-muted-foreground mt-2 text-center">
                    Automated booking will generate tracking ID instantly.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Assign Staff */}
          <Card className="border-border/50">
            <CardHeader className="border-b border-border/50 pb-4">
              <CardTitle className="flex items-center gap-2 text-base">
                <UserCheck size={16} /> Assign Staff
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {order.assignedStaff && (
                <p className="text-sm text-muted-foreground">
                  Currently: <span className="font-medium text-foreground">{order.assignedStaff.name}</span>
                </p>
              )}
              <select
                value={selectedStaff}
                onChange={(e) => setSelectedStaff(e.target.value)}
                className="w-full h-9 px-3 rounded-md border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="">Select staff...</option>
                {staffList.map((s) => (
                  <option key={s._id} value={s._id}>{s.name} ({s.role})</option>
                ))}
              </select>
              <Button
                onClick={handleAssignStaff}
                disabled={isAssigning || !selectedStaff}
                variant="secondary" className="w-full" size="sm"
              >
                {isAssigning ? 'Assigning...' : 'Assign'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
