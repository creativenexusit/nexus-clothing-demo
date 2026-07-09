import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-hot-toast'
import { PlusCircle, ShoppingCart } from 'lucide-react'

import { useCreateManualOrderMutation } from '@/features/admin/orders/adminOrdersApi'
import { useGetAdminProductsQuery } from '@/features/admin/products/adminProductsApi'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

export default function AdminAddOrder() {
  const navigate = useNavigate()
  const [createManualOrder, { isLoading }] = useCreateManualOrderMutation()
  
  // For simplicity in UI, we fetch some active products to select from
  const { data: productsData } = useGetAdminProductsQuery({ limit: 100 })
  const availableProducts = productsData?.data?.products || []

  const [formData, setFormData] = useState({
    customerName: '',
    customerPhone: '',
    addressLine1: '',
    city: '',
    district: '',
    source: 'facebook',
    deliveryCharge: 60,
    discountAmount: 0,
    notes: '',
  })

  // Selected products array
  const [selectedItems, setSelectedItems] = useState([
    { product: '', quantity: 1, size: '', color: '' }
  ])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleItemChange = (index, field, value) => {
    const newItems = [...selectedItems]
    newItems[index][field] = value
    setSelectedItems(newItems)
  }

  const addItemRow = () => {
    setSelectedItems([...selectedItems, { product: '', quantity: 1, size: '', color: '' }])
  }

  const removeItemRow = (index) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Filter out rows without a selected product
    const itemsToSubmit = selectedItems.filter(item => item.product !== '')
    if (itemsToSubmit.length === 0) {
      return toast.error("Please add at least one product to the order")
    }

    if (!formData.customerName || !formData.customerPhone || !formData.addressLine1 || !formData.district) {
      return toast.error("Please fill in all required customer details")
    }

    try {
      await createManualOrder({
        ...formData,
        deliveryCharge: Number(formData.deliveryCharge),
        discountAmount: Number(formData.discountAmount),
        items: itemsToSubmit
      }).unwrap()
      
      toast.success('Manual order created successfully!')
      navigate('/admin/orders') // go to orders list
    } catch (err) {
      toast.error(err?.data?.message || 'Failed to create order')
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Manual Order Entry</h2>
        <p className="text-muted-foreground">Create an order on behalf of a customer from social media.</p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Customer & Shipping */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-border/50 shadow-md">
            <CardHeader>
              <CardTitle>Customer Details</CardTitle>
              <CardDescription>Enter the customer's shipping and contact info</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Full Name *</Label>
                  <Input id="customerName" name="customerName" value={formData.customerName} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Phone Number *</Label>
                  <Input id="customerPhone" name="customerPhone" value={formData.customerPhone} onChange={handleChange} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="addressLine1">Full Address *</Label>
                <Input id="addressLine1" name="addressLine1" value={formData.addressLine1} onChange={handleChange} required />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="city">City / Thana *</Label>
                  <Input id="city" name="city" value={formData.city} onChange={handleChange} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="district">District *</Label>
                  <Input id="district" name="district" value={formData.district} onChange={handleChange} required />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/50 shadow-md">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Order Items</CardTitle>
                <CardDescription>Select products to add to this order</CardDescription>
              </div>
              <Button type="button" variant="outline" size="sm" onClick={addItemRow} className="gap-2">
                <PlusCircle size={16} /> Add Row
              </Button>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedItems.map((item, idx) => (
                <div key={idx} className="flex gap-3 items-end border p-3 rounded-md bg-secondary/20">
                  <div className="flex-1 space-y-2">
                    <Label>Product</Label>
                    <select 
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                      value={item.product}
                      onChange={(e) => handleItemChange(idx, 'product', e.target.value)}
                      required
                    >
                      <option value="">Select a Product</option>
                      {availableProducts.map(p => (
                        <option key={p._id} value={p._id}>{p.name} - ৳{p.discountPrice || p.basePrice}</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-20 space-y-2">
                    <Label>Qty</Label>
                    <Input type="number" min="1" value={item.quantity} onChange={(e) => handleItemChange(idx, 'quantity', Number(e.target.value))} required />
                  </div>
                  <div className="w-24 space-y-2">
                    <Label>Size</Label>
                    <Input placeholder="M, L, XL" value={item.size} onChange={(e) => handleItemChange(idx, 'size', e.target.value)} />
                  </div>
                  <Button type="button" variant="destructive" size="icon" onClick={() => removeItemRow(idx)} disabled={selectedItems.length === 1}>
                    X
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Order Summary & Meta */}
        <div className="space-y-6">
          <Card className="border-border/50 shadow-md">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="source">Order Source</Label>
                <select 
                  id="source"
                  name="source"
                  value={formData.source}
                  onChange={handleChange}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                >
                  <option value="facebook">Facebook</option>
                  <option value="whatsapp">WhatsApp</option>
                  <option value="manual">Other / Phone Call</option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deliveryCharge">Delivery Charge (৳)</Label>
                <Input id="deliveryCharge" name="deliveryCharge" type="number" value={formData.deliveryCharge} onChange={handleChange} />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discountAmount">Extra Discount (৳)</Label>
                <Input id="discountAmount" name="discountAmount" type="number" value={formData.discountAmount} onChange={handleChange} />
              </div>

              <div className="space-y-2 pt-2 border-t border-border/50">
                <Label htmlFor="notes">Staff Notes (Internal)</Label>
                <Textarea 
                  id="notes" 
                  name="notes" 
                  value={formData.notes} 
                  onChange={handleChange} 
                  placeholder="Any special instructions..."
                  className="h-24"
                />
              </div>
            </CardContent>
          </Card>

          <Button type="submit" className="w-full h-12 text-lg shadow-md shadow-primary/20 gap-2" disabled={isLoading}>
            <ShoppingCart size={20} />
            {isLoading ? 'Creating...' : 'Place Manual Order'}
          </Button>
        </div>
        
      </form>
    </div>
  )
}
