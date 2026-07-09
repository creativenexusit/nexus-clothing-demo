import { Link } from 'react-router-dom'
import { ArrowRight, Grid3X3, Search, SearchX, Shirt, Tag } from 'lucide-react'
import { useState } from 'react'
import { useGetCategoryTreeQuery } from '@/features/categories/categoriesApi'
import { getImageUrl } from '@/utils/getImageUrl'

export default function CategoriesPage() {
  const { data, isLoading } = useGetCategoryTreeQuery()
  const [search, setSearch] = useState('')

  const raw = data?.data
  // Handle both { categories: [] } and plain [] response shapes
  const categories = Array.isArray(raw)
    ? raw
    : Array.isArray(raw?.categories)
    ? raw.categories
    : []

  const filtered = categories.filter((cat) =>
    cat.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      {/* Header */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
          <Grid3X3 size={14} /> All Categories
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground mb-3">Shop by Category</h1>
        <p className="text-muted-foreground max-w-md mx-auto">
          Browse our full collection by category — find exactly what you're looking for.
        </p>

        {/* Search */}
        <div className="relative max-w-sm mx-auto mt-6">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search categories..."
            className="w-full h-11 pl-10 pr-4 rounded-xl border border-border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 transition-all"
          />
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoading && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {Array.from({ length: 10 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-2xl bg-muted/50 animate-pulse" />
          ))}
        </div>
      )}

      {/* Empty */}
      {!isLoading && filtered.length === 0 && (
        <div className="text-center py-20">
          <SearchX size={56} className="mx-auto text-muted-foreground/30 mb-4" strokeWidth={1.5} />
          <h3 className="text-xl font-semibold text-foreground mb-2">No categories found</h3>
          <p className="text-muted-foreground">Try a different search term</p>
          {search && (
            <button onClick={() => setSearch('')} className="mt-4 text-sm text-primary font-medium hover:underline">
              Clear Search
            </button>
          )}
        </div>
      )}

      {/* Category Grid */}
      {!isLoading && filtered.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-5">
          {filtered.map((cat) => (
            <Link
              key={cat._id}
              to={`/products?category=${cat._id}`}
              className="group relative aspect-square rounded-2xl overflow-hidden bg-muted/30 border border-border/50 hover:border-primary/40 hover:shadow-xl hover:shadow-primary/5 transition-all duration-300"
            >
              {/* Background Image */}
              {cat.image?.url ? (
                <img
                  src={getImageUrl(cat.image.url)}
                  alt={cat.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/10 via-primary/5 to-transparent text-primary/30">
                  <Shirt size={40} strokeWidth={1} />
                </div>
              )}

              {/* Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-4">
                <p className="text-white font-bold text-sm sm:text-base leading-tight">{cat.name}</p>
                {cat.children?.length > 0 && (
                  <p className="text-white/60 text-xs mt-0.5">{cat.children.length} subcategories</p>
                )}
                <div className="flex items-center gap-1 text-primary text-xs font-semibold mt-2 opacity-0 group-hover:opacity-100 translate-y-1 group-hover:translate-y-0 transition-all duration-200">
                  Shop Now <ArrowRight size={12} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Subcategories Section */}
      {!isLoading && !search && filtered.some((c) => c.children?.length > 0) && (
        <div className="mt-16 space-y-12">
          <div className="border-t border-border/50 pt-12">
            <h2 className="text-2xl font-bold text-foreground mb-8">Browse by Subcategory</h2>
            {filtered
              .filter((c) => c.children?.length > 0)
              .map((parent) => (
                <div key={parent._id} className="mb-10">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-foreground">{parent.name}</h3>
                    <Link
                      to={`/products?category=${parent._id}`}
                      className="text-sm text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all"
                    >
                      View All <ArrowRight size={13} />
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
                    {parent.children.map((sub) => (
                      <Link
                        key={sub._id}
                        to={`/products?category=${sub._id}`}
                        className="group p-3 rounded-xl border border-border/50 bg-card hover:border-primary/40 hover:bg-primary/5 transition-all text-center"
                      >
                        {sub.image?.url ? (
                          <div className="aspect-square rounded-lg overflow-hidden mb-2 bg-muted/30">
                            <img
                              src={getImageUrl(sub.image.url)}
                              alt={sub.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        ) : (
                          <div className="aspect-square rounded-lg bg-primary/5 flex items-center justify-center mb-2 text-primary/30">
                            <Tag size={28} strokeWidth={1} />
                          </div>
                        )}
                        <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors leading-tight">
                          {sub.name}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* CTA */}
      <div className="mt-16 text-center">
        <div className="inline-block p-10 rounded-3xl bg-gradient-to-br from-primary/10 via-primary/5 to-transparent border border-primary/20">
          <p className="text-2xl font-bold text-foreground mb-2">Can't find what you need?</p>
          <p className="text-muted-foreground mb-6">Browse all products and use our powerful filters</p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-all hover:-translate-y-0.5 shadow-lg shadow-primary/20"
          >
            Browse All Products <ArrowRight size={18} />
          </Link>
        </div>
      </div>
    </div>
  )
}
