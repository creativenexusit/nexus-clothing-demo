import { Skeleton } from "@/components/ui/skeleton"

// Used in Product Grids (Home, ProductsPage, Wishlist)
export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col h-full bg-card rounded-2xl overflow-hidden border border-border/50">
      <Skeleton className="w-full aspect-[4/5] rounded-none" />
      <div className="p-4 flex-1 flex flex-col gap-3">
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-4 w-4/6" />
        <div className="mt-auto pt-2 flex gap-2">
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-5 w-16" />
        </div>
      </div>
    </div>
  )
}

// Used in Admin Tables (Products, Orders, Customers)
export function TableSkeleton({ rows = 5, columns = 6 }) {
  return (
    <div className="w-full">
      <div className="border rounded-md overflow-hidden bg-card">
        <div className="h-10 bg-muted/30 border-b flex items-center px-4 gap-4">
          {Array.from({ length: columns }).map((_, i) => (
            <Skeleton key={`th-${i}`} className="h-4 flex-1" />
          ))}
        </div>
        <div className="divide-y">
          {Array.from({ length: rows }).map((_, r) => (
            <div key={`tr-${r}`} className="flex items-center px-4 py-3 gap-4">
              {Array.from({ length: columns }).map((_, c) => (
                <Skeleton key={`td-${r}-${c}`} className="h-4 flex-1" />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

// Used in Product Details Page
export function ProductDetailsSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16 mb-12">
      <div className="space-y-4">
        <Skeleton className="w-full aspect-square sm:aspect-[4/5] lg:h-[500px] rounded-3xl" />
        <div className="flex gap-2">
          <Skeleton className="w-20 h-20 rounded-xl" />
          <Skeleton className="w-20 h-20 rounded-xl" />
          <Skeleton className="w-20 h-20 rounded-xl" />
        </div>
      </div>
      <div className="space-y-6 pt-4">
        <div className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-4 w-32" />
        </div>
        <Skeleton className="h-10 w-40" />
        <div className="space-y-3">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
        <div className="space-y-4 pt-4">
          <Skeleton className="h-8 w-24" />
          <div className="flex gap-2">
            <Skeleton className="h-10 w-16 rounded-xl" />
            <Skeleton className="h-10 w-16 rounded-xl" />
            <Skeleton className="h-10 w-16 rounded-xl" />
          </div>
        </div>
        <div className="pt-6 flex gap-4">
          <Skeleton className="h-12 flex-1 rounded-xl" />
          <Skeleton className="h-12 w-12 rounded-xl" />
        </div>
      </div>
    </div>
  )
}

// Used in Cart Page
export function CartItemSkeleton() {
  return (
    <div className="flex gap-4 p-4 border rounded-2xl bg-card items-center">
      <Skeleton className="w-20 h-24 rounded-xl shrink-0" />
      <div className="flex-1 space-y-2">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-6 w-24 mt-2" />
      </div>
      <div className="flex flex-col items-end gap-3 shrink-0">
        <Skeleton className="h-8 w-8 rounded-full" />
        <Skeleton className="h-10 w-24 rounded-full" />
      </div>
    </div>
  )
}

// Used in Admin Dashboard Stats
export function StatCardSkeleton() {
  return (
    <div className="rounded-xl border bg-card p-6 shadow-sm">
      <div className="flex items-center justify-between space-y-0 pb-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>
      <div className="pt-4 space-y-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-3 w-40" />
      </div>
    </div>
  )
}
