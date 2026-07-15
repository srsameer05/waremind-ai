import React, { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import {
  Warehouse,
  LayoutDashboard,
  Boxes,
  MapPin,
  ClipboardList,
  BarChart3,
  Bot,
  Settings,
  LogOut,
  Bell,
  Zap,
} from "lucide-react"

// Import individual page components
import { ConsoleOverview } from "./pages/ConsoleOverview"
import { InventoryPage } from "./pages/InventoryPage"
import { ShelfLayoutPage } from "./pages/ShelfLayoutPage"
import { PickingRoutesPage } from "./pages/PickingRoutesPage"
import { OperationsPage } from "./pages/OperationsPage"
import { AnalyticsPage } from "./pages/AnalyticsPage"
import { CopilotPage } from "./pages/CopilotPage"
import { SettingsPage } from "./pages/SettingsPage"

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth()
  const [activeTab, setActiveTab] = useState<string>("overview")

  const sidebarItems = [
    { id: "overview", name: "Dashboard", icon: LayoutDashboard },
    { id: "inventory", name: "Inventory", icon: Boxes },
    { id: "shelves", name: "Shelf Layout", icon: MapPin },
    { id: "routes", name: "Picking Routes", icon: Zap },
    { id: "operations", name: "Operations", icon: ClipboardList },
    { id: "analytics", name: "Analytics & Reports", icon: BarChart3 },
    { id: "copilot", name: "Inventory Copilot", icon: Bot },
    { id: "settings", name: "Settings", icon: Settings },
  ]

  const renderTabContent = () => {
    switch (activeTab) {
      case "overview":
        return <ConsoleOverview setTab={setActiveTab} />
      case "inventory":
        return <InventoryPage />
      case "shelves":
        return <ShelfLayoutPage />
      case "routes":
        return <PickingRoutesPage />
      case "operations":
        return <OperationsPage />
      case "analytics":
        return <AnalyticsPage />
      case "copilot":
        return <CopilotPage />
      case "settings":
        return <SettingsPage />
      default:
        return <ConsoleOverview setTab={setActiveTab} />
    }
  }

  return (
    <div className="min-h-screen flex bg-[#050508] text-white font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-white/5 bg-[#0b0b0f]/90 backdrop-blur-md flex flex-col justify-between shrink-0 z-30">
        <div>
          {/* Logo */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-white/5 bg-black/10">
            <div className="p-1.5 bg-purple-500/10 border border-purple-500/20 rounded-lg">
              <Warehouse className="h-5 w-5 text-purple-400 glow-text-purple" />
            </div>
            <span className="font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-purple-400 bg-clip-text text-transparent">
              WareMind WMS
            </span>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1.5">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-350 cursor-pointer relative ${
                  activeTab === item.id
                    ? "bg-purple-500/10 text-white font-semibold border-l-2 border-purple-500"
                    : "text-neutral-400 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
                }`}
              >
                {activeTab === item.id && (
                  <div className="absolute inset-0 bg-gradient-to-r from-purple-500/5 to-transparent rounded-xl pointer-events-none" />
                )}
                <item.icon className={`h-4.5 w-4.5 ${activeTab === item.id ? "text-purple-400" : "text-neutral-400"}`} />
                {item.name}
              </button>
            ))}
          </nav>
        </div>

        {/* User Info & Logout */}
        <div className="p-4 border-t border-white/5 bg-black/10">
          <div className="flex items-center justify-between gap-3 p-2 rounded-xl bg-white/[0.02] border border-white/5">
            <div className="truncate">
              <p className="text-xs font-bold text-neutral-200 truncate">
                {user?.first_name ? `${user.first_name} ${user.last_name || ""}` : user?.email}
              </p>
              <span className="inline-block text-[9px] uppercase font-extrabold tracking-widest text-purple-400 mt-0.5">
                {user?.role}
              </span>
            </div>
            <button
              onClick={() => logout()}
              className="text-neutral-500 hover:text-red-400 p-2 rounded-lg hover:bg-red-500/10 transition-all cursor-pointer shrink-0 border border-transparent hover:border-red-500/20"
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-y-auto relative h-screen">
        {/* Header */}
        <header className="h-16 border-b border-white/5 bg-[#0b0b0f]/80 backdrop-blur-md flex items-center justify-between px-8 sticky top-0 z-20 shadow-md">
          <div className="flex items-center gap-4">
            <span className="text-[10px] px-3 py-1 rounded-full bg-neutral-900 border border-white/5 text-neutral-400 font-bold tracking-wider uppercase">
              Org ID: <span className="text-purple-400 font-mono font-bold">{user?.tenant_id.substring(0, 8)}</span>
            </span>
          </div>

          <div className="flex items-center gap-5">
            <button className="p-2 text-neutral-400 hover:text-white rounded-lg hover:bg-white/5 transition-all cursor-pointer relative border border-transparent hover:border-white/5">
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-2 right-2 h-1.5 w-1.5 bg-purple-500 rounded-full animate-pulse" />
            </button>
            <div className="h-6 w-px bg-white/10" />
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-neutral-300 hidden md:inline">
                {user?.first_name || "Account"}
              </span>
              <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-xs font-bold shadow-md shadow-purple-600/20 text-white border border-purple-400/20">
                {user?.email ? user.email[0].toUpperCase() : "U"}
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Grid Container */}
        <div className="flex-grow p-8 max-w-7xl w-full mx-auto relative z-10 animate-fade-in">
          {renderTabContent()}
        </div>
      </main>
    </div>
  )
}
