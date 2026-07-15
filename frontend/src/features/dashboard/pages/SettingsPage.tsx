import React, { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import {
  Settings,
  User,
  Shield,
  Bell,
  Save,
  CheckCircle2,
  Activity
} from "lucide-react"

export const SettingsPage: React.FC = () => {
  const { user } = useAuth()
  
  // Profile settings
  const [profile, setProfile] = useState({
    firstName: user?.first_name || "",
    lastName: user?.last_name || "",
    email: user?.email || ""
  })

  // App settings
  const [threshold, setThreshold] = useState(
    parseInt(localStorage.getItem("wms_low_stock_threshold") || "10")
  )
  const [enableEmailAlerts, setEnableEmailAlerts] = useState(true)

  const [savedMsg, setSavedMsg] = useState(false)

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault()
    localStorage.setItem("wms_low_stock_threshold", threshold.toString())
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 3000)
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">System Settings</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Adjust account details, configure system inventory thresholds, and review access control permissions.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold font-mono">
          <Activity className="h-4 w-4" /> CONFIG_NODE_ACTIVE
        </div>
      </div>

      {savedMsg && (
        <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-xl p-4 flex gap-2.5 items-center animate-pulse">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" />
          <span>System configuration saved successfully.</span>
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="space-y-6 text-xs font-medium">
        {/* Profile Card */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl" />
          <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2 pb-3 border-b border-white/5">
            <User className="h-4.5 w-4.5 text-purple-400" /> Account Profile
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-neutral-400 font-bold mb-1.5">First Name</label>
              <input
                type="text"
                value={profile.firstName}
                onChange={(e) => setProfile(prev => ({ ...prev, firstName: e.target.value }))}
                className="w-full premium-input px-3.5 py-2.5 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-neutral-400 font-bold mb-1.5">Last Name</label>
              <input
                type="text"
                value={profile.lastName}
                onChange={(e) => setProfile(prev => ({ ...prev, lastName: e.target.value }))}
                className="w-full premium-input px-3.5 py-2.5 text-xs text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-neutral-400 font-bold mb-1.5">Email Address</label>
              <input
                type="email"
                disabled
                value={profile.email}
                className="w-full premium-input px-3.5 py-2.5 text-xs text-neutral-500 cursor-not-allowed bg-white/[0.02]"
              />
            </div>
          </div>
        </div>

        {/* WMS Threshold Config */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl" />
          <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2 pb-3 border-b border-white/5">
            <Settings className="h-4.5 w-4.5 text-purple-400" /> WMS Inventory Rules
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-neutral-400 font-bold mb-1.5">Default Low Stock Warning Threshold</label>
              <input
                type="number"
                min="1"
                value={threshold}
                onChange={(e) => setThreshold(parseInt(e.target.value) || 10)}
                className="w-full premium-input px-3.5 py-2.5 text-xs text-white"
              />
              <p className="text-[10px] text-neutral-500 mt-1.5">Triggers low stock warnings for products lacking specific overrides.</p>
            </div>

            <div className="flex flex-col justify-center">
              <label className="flex items-center gap-3.5 text-neutral-300 select-none cursor-pointer">
                <input
                  type="checkbox"
                  checked={enableEmailAlerts}
                  onChange={(e) => setEnableEmailAlerts(e.target.checked)}
                  className="accent-purple-500 h-4.5 w-4.5 border-white/5 bg-[#0b0b0f] rounded cursor-pointer"
                />
                <div>
                  <p className="font-bold text-xs">Enable System Alerts</p>
                  <p className="text-[10px] text-neutral-500 mt-0.5">Receive console notifications when items fall below thresholds.</p>
                </div>
              </label>
            </div>
          </div>
        </div>

        {/* RBAC Security Info */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 space-y-5 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-20 h-20 bg-purple-500/5 rounded-full blur-xl" />
          <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2 pb-3 border-b border-white/5">
            <Shield className="h-4.5 w-4.5 text-purple-400" /> Security & Role Access
          </h3>
          
          <div className="space-y-3.5">
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-neutral-400 font-bold">Assigned Platform Role</span>
              <span className="px-3 py-1 bg-purple-950/40 border border-purple-500/20 text-purple-400 rounded-xl font-bold uppercase tracking-wider text-[9px]">
                {user?.role}
              </span>
            </div>
            
            <div className="flex justify-between items-center py-2 border-b border-white/5">
              <span className="text-neutral-400 font-bold">Tenant Namespace Isolation</span>
              <span className="font-mono text-neutral-300 text-[10px]">{user?.tenant_id}</span>
            </div>

            <div className="flex justify-between items-center py-2">
              <span className="text-neutral-400 font-bold">JWT Session Refresh Rotation</span>
              <span className="text-emerald-400 font-bold flex items-center gap-1.5 text-[10px]">
                <CheckCircle2 className="h-3.5 w-3.5" /> Enabled (Stateful RTR)
              </span>
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 btn-primary text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer"
          >
            <Save className="h-4.5 w-4.5" /> Save System Settings
          </button>
        </div>
      </form>
    </div>
  )
}
