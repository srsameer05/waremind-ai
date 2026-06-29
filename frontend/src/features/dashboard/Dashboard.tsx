import React, { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { api } from "@/services/api"
import {
  Warehouse,
  Users,
  LayoutDashboard,
  Boxes,
  MapPin,
  ClipboardList,
  BarChart3,
  Bot,
  Settings,
  LogOut,
  Bell,
  Search,
  CheckCircle,
  AlertTriangle,
  Zap,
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

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth()
  const [usersList, setUsersList] = useState<UserListItem[]>([])
  const [loadingUsers, setLoadingUsers] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Fetch users if user is owner/admin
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
    fetchUsers()
  }, [user])

  const sidebarItems = [
    { name: "Dashboard", icon: LayoutDashboard, active: true },
    { name: "Inventory", icon: Boxes, active: false },
    { name: "Shelf Layout", icon: MapPin, active: false },
    { name: "Picking Routes", icon: Zap, active: false },
    { name: "Operations", icon: ClipboardList, active: false },
    { name: "Analytics & Reports", icon: BarChart3, active: false },
    { name: "Inventory Copilot", icon: Bot, active: false },
    { name: "Settings", icon: Settings, active: false },
  ]

  return (
    <div className="min-h-screen flex bg-[#060609] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-[#0b0b0f] flex flex-col justify-between shrink-0">
        <div>
          {/* Logo */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-white/5">
            <Warehouse className="h-6 w-6 text-purple-500" />
            <span className="font-extrabold tracking-tight bg-gradient-to-r from-white to-purple-400 bg-clip-text text-transparent">
              WareMind AI
            </span>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.name}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                  item.active
                    ? "bg-purple-600/10 text-purple-400 border border-purple-500/20"
                    : "text-neutral-400 hover:text-white hover:bg-white/5"
                }`}
              >
                <item.icon className="h-4 w-4" />
                {item.name}
              </button>
            ))}
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-white/5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="truncate">
              <p className="text-sm font-semibold text-neutral-200 truncate">
                {user?.first_name ? `${user.first_name} ${user.last_name || ""}` : user?.email}
              </p>
              <span className="inline-block text-[10px] uppercase font-bold tracking-widest text-purple-400">
                {user?.role}
              </span>
            </div>
            <button
              onClick={() => logout()}
              className="text-neutral-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto">
        {/* Header */}
        <header className="h-16 border-b border-white/5 bg-[#0b0b0f]/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <span className="text-xs px-2.5 py-1 rounded-full bg-neutral-900 border border-white/5 text-neutral-300 font-semibold shadow-inner">
              Organization ID: <span className="text-purple-400">{user?.tenant_id.substring(0, 8)}...</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors cursor-pointer relative">
              <Bell className="h-4 w-4" />
              <span className="absolute top-1.5 right-1.5 h-2 w-2 bg-purple-500 rounded-full" />
            </button>
            <div className="h-8 w-px bg-white/5" />
            <div className="h-8 w-8 rounded-full bg-purple-600 flex items-center justify-center text-xs font-bold shadow-md shadow-purple-600/20">
              {user?.email[0].toUpperCase()}
            </div>
          </div>
        </header>

        {/* Dashboard Grid */}
        <div className="flex-grow p-8 max-w-7xl w-full mx-auto space-y-8">
          {/* Welcome Banner */}
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white">Console Overview</h1>
            <p className="text-neutral-400 text-sm mt-1">
              Autonomous logistics, telemetry monitoring, and smart shelf recommendations.
            </p>
          </div>

          {/* Telemetry Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-panel rounded-xl p-5 border border-white/5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Total Products</span>
                <Boxes className="h-5 w-5 text-purple-400" />
              </div>
              <p className="text-3xl font-bold text-white">14,892</p>
              <div className="text-purple-400 text-xs mt-2 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> Fully Synced
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5 border border-white/5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Warehouse Space</span>
                <Warehouse className="h-5 w-5 text-purple-400" />
              </div>
              <p className="text-3xl font-bold text-white">74.2%</p>
              <div className="w-full bg-neutral-900 h-1.5 rounded-full mt-3 overflow-hidden">
                <div className="bg-purple-500 h-full rounded-full" style={{ width: "74.2%" }} />
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5 border border-white/5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Active Picking Routes</span>
                <Zap className="h-5 w-5 text-yellow-400" />
              </div>
              <p className="text-3xl font-bold text-white">12</p>
              <div className="text-yellow-400 text-xs mt-2 flex items-center gap-1">
                <Zap className="h-3 w-3" /> AI Route Optimized
              </div>
            </div>

            <div className="glass-panel rounded-xl p-5 border border-white/5">
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-semibold uppercase tracking-wider text-neutral-400">Alerts / Logs</span>
                <AlertTriangle className="h-5 w-5 text-purple-400" />
              </div>
              <p className="text-3xl font-bold text-white">0</p>
              <div className="text-neutral-400 text-xs mt-2 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> All Systems Nominal
              </div>
            </div>
          </div>

          {/* Lower Grid (Team List & AI Sandbox info) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Team Members List (RBAC Protected Data Example) */}
            <div className="glass-panel rounded-xl p-6 border border-white/5 lg:col-span-2">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-lg font-bold text-white">Tenant Directory</h2>
                  <p className="text-neutral-400 text-xs mt-0.5">
                    User directory for this isolated client namespace.
                  </p>
                </div>
                <Users className="h-5 w-5 text-purple-400" />
              </div>

              {user?.role !== "owner" && user?.role !== "admin" ? (
                <div className="bg-neutral-900/50 border border-white/5 rounded-lg p-6 text-center text-sm text-neutral-500">
                  User listing requires Owner or Admin permissions (RBAC).
                </div>
              ) : loadingUsers ? (
                <div className="py-8 text-center text-xs text-neutral-400 flex justify-center items-center gap-2">
                  <span className="animate-ping h-2 w-2 rounded-full bg-purple-400" /> Loading directories...
                </div>
              ) : errorMsg ? (
                <div className="text-red-400 text-xs py-4 text-center">{errorMsg}</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/5 text-neutral-400 uppercase tracking-wider">
                        <th className="py-3 px-2">Name</th>
                        <th className="py-3 px-2">Email</th>
                        <th className="py-3 px-2">Role</th>
                        <th className="py-3 px-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {usersList.map((usr) => (
                        <tr key={usr.id} className="hover:bg-white/5 transition-colors">
                          <td className="py-3 px-2 font-medium text-white">
                            {usr.first_name ? `${usr.first_name} ${usr.last_name || ""}` : "No Profile"}
                          </td>
                          <td className="py-3 px-2 text-neutral-300">{usr.email}</td>
                          <td className="py-3 px-2">
                            <span className="px-2 py-0.5 rounded-full bg-purple-950/40 border border-purple-500/20 text-purple-400 font-bold uppercase tracking-wider text-[9px]">
                              {usr.role}
                            </span>
                          </td>
                          <td className="py-3 px-2">
                            <span className="inline-flex items-center gap-1 text-emerald-400">
                              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Active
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
            <div className="glass-panel rounded-xl p-6 border border-white/5 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 rounded-lg bg-purple-600/10 border border-purple-500/20">
                    <Bot className="h-5 w-5 text-purple-400" />
                  </div>
                  <h3 className="font-bold text-white">Inventory Copilot</h3>
                </div>
                <p className="text-neutral-400 text-xs leading-relaxed mb-4">
                  WareMind AI's Copilot parses inventory counts, performs anomaly detection, forecasts stock depletion dates, and optimizes route generation dynamically.
                </p>
                <div className="bg-neutral-900/50 rounded-lg p-3 border border-white/5 text-[11px] text-purple-400 leading-relaxed font-mono">
                  &gt;_ Try: "How many items of Skub-09 will run out by Friday?"
                </div>
              </div>

              <button className="w-full mt-6 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors cursor-pointer text-center">
                Configure AI Agent
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
