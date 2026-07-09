export default function StaffDashboard() { 
  return (
    <div className="p-8">
      <h1 className="text-3xl font-extrabold text-foreground">Staff Dashboard</h1>
      <p className="text-muted-foreground mt-2">Welcome back! Manage assigned tasks here.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <div className="p-6 bg-card rounded-2xl border border-border shadow-sm">
          <p className="text-sm font-medium text-muted-foreground uppercase">Assigned Orders</p>
          <h2 className="text-3xl font-bold text-foreground mt-2">0</h2>
        </div>
        <div className="p-6 bg-card rounded-2xl border border-border shadow-sm">
          <p className="text-sm font-medium text-muted-foreground uppercase">Pending Tasks</p>
          <h2 className="text-3xl font-bold text-foreground mt-2">0</h2>
        </div>
        <div className="p-6 bg-card rounded-2xl border border-border shadow-sm">
          <p className="text-sm font-medium text-muted-foreground uppercase">Completed Today</p>
          <h2 className="text-3xl font-bold text-foreground mt-2">0</h2>
        </div>
      </div>
    </div>
  ) 
}
