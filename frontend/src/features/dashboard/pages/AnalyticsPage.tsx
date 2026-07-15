import React, { useState, useEffect } from "react"
import { api } from "@/services/api"
import {
  BarChart3,
  TrendingUp,
  PieChart,
  Loader2,
  Package,
  Layers,
  Map,
  Activity,
  Cpu
} from "lucide-react"

interface ProductItem {
  id: string
  name: string
  price: number
  quantity: number
  category_id: string
}

interface CategoryItem {
  id: string
  name: string
}

interface ShelfItem {
  id: string
  zone: string
  max_capacity: number
  current_occupancy: number
}

export const AnalyticsPage: React.FC = () => {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [shelves, setShelves] = useState<ShelfItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const prodList = await api.get<ProductItem[]>("/inventory/")
        const catList = await api.get<CategoryItem[]>("/inventory/categories")
        const shelfList = await api.get<ShelfItem[]>("/shelves/")
        
        setProducts(prodList)
        setCategories(catList)
        setShelves(shelfList)
      } catch (err) {
        console.error("Failed to load analytics data:", err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  if (loading) {
    return (
      <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
        <p className="text-neutral-400 text-xs">Assembling telemetry statistics...</p>
      </div>
    )
  }

  // Analytics logic
  // 1. Total valuation
  const totalValuation = products.reduce((acc, p) => acc + (p.price * p.quantity), 0)

  // 2. Products by category
  const categoryStats = categories.map(cat => {
    const count = products.filter(p => p.category_id === cat.id).reduce((acc, p) => acc + p.quantity, 0)
    return {
      name: cat.name,
      count
    }
  }).sort((a, b) => b.count - a.count)

  const totalProductQuantity = products.reduce((acc, p) => acc + p.quantity, 0)

  // 3. Occupancy by Zone
  const zonesList = Array.from(new Set(shelves.map(s => s.zone)))
  const zoneStats = zonesList.map(zone => {
    const zoneShelves = shelves.filter(s => s.zone === zone)
    const capacity = zoneShelves.reduce((acc, s) => acc + s.max_capacity, 0)
    const occupancy = zoneShelves.reduce((acc, s) => acc + s.current_occupancy, 0)
    return {
      zone,
      capacity,
      occupancy,
      percent: capacity > 0 ? Math.round((occupancy / capacity) * 100) : 0
    }
  }).sort((a, b) => b.percent - a.percent)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Analytics & Reports</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Real-time metrics, warehouse valuation, category volumes, and rack optimization levels.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold font-mono">
          <Activity className="h-4 w-4" /> TELEMETRY_ACTIVE
        </div>
      </div>

      {/* Numerical Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Total Stock Value</span>
            <div className="p-2 bg-purple-600/10 rounded-xl">
              <TrendingUp className="h-4.5 w-4.5 text-purple-400" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">${totalValuation.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
          <p className="text-[10px] text-purple-400 mt-2 font-mono font-bold">VALUATION_ACTIVE_SEED</p>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Unique SKUs</span>
            <div className="p-2 bg-purple-600/10 rounded-xl">
              <Package className="h-4.5 w-4.5 text-purple-400" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">{products.length} Products</h2>
          <p className="text-[10px] text-neutral-400 mt-2 font-mono font-semibold">Total quantity: {totalProductQuantity.toLocaleString()} units</p>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl" />
          <div className="flex justify-between items-center mb-4">
            <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Active Storage Zones</span>
            <div className="p-2 bg-purple-600/10 rounded-xl">
              <Layers className="h-4.5 w-4.5 text-purple-400" />
            </div>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">{zonesList.length} Zones</h2>
          <p className="text-[10px] text-neutral-400 mt-2 font-mono font-semibold">Spread across {shelves.length} rack positions</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left: Category Distribution */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-5 relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2">
              <PieChart className="h-4.5 w-4.5 text-purple-400" /> Category Volume Distribution
            </h3>
            <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest font-mono">STAT_CAT_TICKET</span>
          </div>

          <div className="space-y-4 pt-2">
            {categoryStats.length === 0 ? (
              <p className="text-neutral-500 text-xs py-8 text-center">No category data available.</p>
            ) : (
              categoryStats.map(stat => {
                const percent = totalProductQuantity > 0 ? Math.round((stat.count / totalProductQuantity) * 100) : 0
                return (
                  <div key={stat.name} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-neutral-200">{stat.name}</span>
                      <span className="text-neutral-400">{stat.count.toLocaleString()} units ({percent}%)</span>
                    </div>
                    <div className="w-full bg-neutral-900/80 h-2 rounded-full overflow-hidden border border-white/5">
                      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>

        {/* Right: Zone Occupancy Analysis */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-5 relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2">
              <Map className="h-4.5 w-4.5 text-purple-400" /> Storage Density by Zone
            </h3>
            <span className="text-[9px] text-neutral-500 font-bold uppercase tracking-widest font-mono">DENSITY_GRID_MAP</span>
          </div>

          <div className="space-y-4 pt-2">
            {zoneStats.length === 0 ? (
              <p className="text-neutral-500 text-xs py-8 text-center">No zone layout configured.</p>
            ) : (
              zoneStats.map(stat => {
                return (
                  <div key={stat.zone} className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-neutral-200">{stat.zone}</span>
                      <span className="text-neutral-400">
                        {stat.occupancy} / {stat.capacity} ({stat.percent}%)
                      </span>
                    </div>
                    <div className="w-full bg-neutral-900/80 h-2 rounded-full overflow-hidden border border-white/5">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          stat.percent > 85 ? "bg-red-500" : stat.percent > 60 ? "bg-amber-500" : "bg-purple-500"
                        }`}
                        style={{ width: `${Math.min(stat.percent, 100)}%` }}
                      />
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
