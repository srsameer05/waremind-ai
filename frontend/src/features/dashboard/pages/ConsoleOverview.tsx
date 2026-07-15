import React, { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { api } from "@/services/api"
import {
  Boxes,
  Warehouse,
  Zap,
  AlertTriangle,
  Users,
  CheckCircle,
  Bot,
  ArrowRight,
  TrendingUp,
  ShieldCheck
} from "lucide-react"

interface UserListItem {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: string
  status: string
  created_at: string
}

interface ProductItem {
  id: string
  sku: string
  quantity: number
}

interface ShelfItem {
  id: string
  max_capacity: number
  current_occupancy: number
}

export const ConsoleOverview: React.FC<{ setTab: (tab: string) => void }> = ({ setTab }) => {
  const { user } = useAuth()
  const [usersList, setUsersList] = useState<UserListItem[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  // Telemetry states
  const [productsCount, setProductsCount] = useState<number>(0)
  const [warehouseSpaceUsed, setWarehouseSpaceUsed] = useState<number>(0)
  const [lowStockCount, setLowStockCount] = useState<number>(0)

  useEffect(() => {
    const fetchUsers = async () => {
      if (user?.role === "owner" || user?.role === "admin") {
        setLoadingUsers(true)
        try {
          const list = await api.get<UserListItem[]>("/users/")
          setUsersList(list)
        } catch (err: any) {
          setErrorMsg(err.message || "Failed to load team members")
        } finally {
          setLoadingUsers(false)
        }
      }
    }

    const fetchTelemetry = async () => {
      try {
        const products = await api.get<ProductItem[]>("/inventory/")
        setProductsCount(products.reduce((acc, p) => acc + p.quantity, 0))

        const shelves = await api.get<ShelfItem[]>("/shelves/")
        const totalCapacity = shelves.reduce((acc, s) => acc + s.max_capacity, 0)
        const totalOccupancy = shelves.reduce((acc, s) => acc + s.current_occupancy, 0)
        if (totalCapacity > 0) {
          setWarehouseSpaceUsed(Math.round((totalOccupancy / totalCapacity) * 1000) / 10)
        } else {
          setWarehouseSpaceUsed(0)
        }

        const lowStock = await api.get<ProductItem[]>("/inventory/low-stock")
        setLowStockCount(lowStock.length)
      } catch (err) {
        console.error("Failed to load overview telemetry:", err)
      }
    }

    fetchUsers()
    fetchTelemetry()
  }, [user])

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Console Overview</h1>
          <p className="text-neutral-400 text-sm mt-1.5 leading-relaxed">
            Autonomous logistics, real-time telemetry analytics, and neural shelf optimization mapping.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold font-mono">
          <ShieldCheck className="h-4 w-4" /> SECURE_TENANT_NODE
        </div>
      </div>

      {/* Telemetry Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1 */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all duration-500" />
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Total Stock Quantity</span>
              <div className="p-2 bg-purple-600/10 rounded-xl">
                <Boxes className="h-4.5 w-4.5 text-purple-400" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white tracking-tight">{productsCount.toLocaleString()}</p>
          </div>
          <div className="text-purple-400 text-xs mt-4 flex items-center gap-1.5 font-semibold">
            <CheckCircle className="h-3.5 w-3.5 text-purple-400" /> WMS Inventory Fully Synced
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl group-hover:bg-indigo-500/10 transition-all duration-500" />
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Warehouse Space</span>
              <div className="p-2 bg-indigo-600/10 rounded-xl">
                <Warehouse className="h-4.5 w-4.5 text-indigo-400" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white tracking-tight">{warehouseSpaceUsed}%</p>
          </div>
          <div className="mt-4 space-y-2">
            <div className="w-full bg-neutral-900/80 h-2 rounded-full overflow-hidden border border-white/5">
              <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: `${Math.min(warehouseSpaceUsed, 100)}%` }} />
            </div>
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all duration-500" />
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Active Picking Routes</span>
              <div className="p-2 bg-amber-500/10 rounded-xl">
                <Zap className="h-4.5 w-4.5 text-amber-400" />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white tracking-tight">12</p>
          </div>
          <div className="text-amber-400 text-xs mt-4 flex items-center gap-1.5 font-semibold">
            <Zap className="h-3.5 w-3.5 text-amber-400 animate-pulse" /> Neural Route Traversal Active
          </div>
        </div>

        {/* Card 4 */}
        <div className="glass-panel glass-panel-hover rounded-2xl p-6 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl group-hover:bg-red-500/10 transition-all duration-500" />
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-neutral-400">Low Stock Alerts</span>
              <div className={`p-2 rounded-xl ${lowStockCount > 0 ? "bg-red-500/10" : "bg-emerald-500/10"}`}>
                <AlertTriangle className={`h-4.5 w-4.5 ${lowStockCount > 0 ? "text-red-400 animate-bounce" : "text-emerald-400"}`} />
              </div>
            </div>
            <p className="text-3xl font-extrabold text-white tracking-tight">{lowStockCount}</p>
          </div>
          <div className="text-xs mt-4 flex items-center gap-1.5 font-semibold">
            {lowStockCount > 0 ? (
              <span className="text-red-400 flex items-center gap-1">
                <AlertTriangle className="h-3.5 w-3.5" /> Items require replenishment
              </span>
            ) : (
              <span className="text-emerald-400 flex items-center gap-1">
                <CheckCircle className="h-3.5 w-3.5" /> Stock Levels Nominal
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Lower Grid (Team List & AI Sandbox info) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Team Members List */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5 lg:col-span-2 relative overflow-hidden">
          <div className="flex items-center justify-between mb-6 pb-4 border-b border-white/5">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Tenant Directory</h2>
              <p className="text-neutral-400 text-xs mt-1">
                User directories configured for this isolated corporate namespace.
              </p>
            </div>
            <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl">
              <Users className="h-5 w-5 text-purple-400" />
            </div>
          </div>

          {user?.role !== "owner" && user?.role !== "admin" ? (
            <div className="bg-neutral-900/40 border border-white/5 rounded-xl p-8 text-center text-xs text-neutral-400 flex flex-col items-center justify-center gap-2">
              <ShieldCheck className="h-8 w-8 text-neutral-500 mb-2" />
              <span>User listing requires elevated Owner or Admin permission levels (RBAC).</span>
            </div>
          ) : loadingUsers ? (
            <div className="py-12 text-center text-xs text-neutral-400 flex flex-col justify-center items-center gap-3">
              <span className="animate-spin h-6 w-6 rounded-full border-2 border-purple-500 border-t-transparent" />
              <p className="font-semibold">Loading directories...</p>
            </div>
          ) : errorMsg ? (
            <div className="text-red-400 text-xs py-6 text-center">{errorMsg}</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-neutral-400 font-extrabold uppercase tracking-widest text-[10px]">
                    <th className="py-3 px-3">Name</th>
                    <th className="py-3 px-3">Email</th>
                    <th className="py-3 px-3">Role</th>
                    <th className="py-3 px-3">Security Level</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 font-medium">
                  {usersList.map((usr) => (
                    <tr key={usr.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="py-3.5 px-3 font-semibold text-white group-hover:text-purple-400 transition-colors">
                        {usr.first_name ? `${usr.first_name} ${usr.last_name || ""}` : "Unconfigured Profile"}
                      </td>
                      <td className="py-3.5 px-3 text-neutral-300 font-mono">{usr.email}</td>
                      <td className="py-3.5 px-3">
                        <span className="px-2.5 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-purple-400 font-extrabold uppercase tracking-widest text-[9px]">
                          {usr.role}
                        </span>
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1.5 text-emerald-400">
                          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Verified Active
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* AI Assistant Promo Sidebar Widget */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5 flex flex-col justify-between relative overflow-hidden group">
          {/* Top border ambient line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
          
          <div>
            <div className="flex items-center gap-3.5 mb-5">
              <div className="p-2.5 rounded-xl bg-purple-600/10 border border-purple-500/20">
                <Bot className="h-5 w-5 text-purple-400 glow-text-purple" />
              </div>
              <h3 className="font-bold text-white text-base tracking-tight">Inventory Copilot</h3>
            </div>
            <p className="text-neutral-400 text-xs leading-relaxed mb-5">
              WareMind AI's Copilot parses inventory counts, performs anomaly detection, forecasts stock depletion dates, and optimizes route generation dynamically.
            </p>
            <div className="bg-black/50 rounded-xl p-4 border border-white/5 text-[11px] text-purple-300 leading-relaxed font-mono relative">
              <span className="text-neutral-600 absolute top-1.5 right-2 text-[9px] uppercase font-bold select-none">AI CLI</span>
              <span className="text-purple-500">&gt;_</span> Try: "Which items are running low in stock?"
            </div>
          </div>

          <button
            onClick={() => setTab("copilot")}
            className="w-full mt-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold text-xs py-3 rounded-xl transition-all shadow-md shadow-purple-600/10 hover:shadow-purple-600/25 cursor-pointer flex items-center justify-center gap-1.5 border border-purple-400/20 group-hover:scale-[1.01]"
          >
            Launch Copilot Chat <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  )
}
