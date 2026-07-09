export default function StaffOrders() { 
  return (
    <div className="p-8">
      <h1 className="text-3xl font-extrabold text-foreground">Assigned Orders</h1>
      <p className="text-muted-foreground mt-2">Orders currently assigned to you for processing.</p>
      
      <div className="mt-8 p-12 text-center bg-card rounded-3xl border border-dashed border-border">
        <p className="text-muted-foreground">No orders assigned yet.</p>
      </div>
    </div>
  ) 
}
