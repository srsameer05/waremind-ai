import React, { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { api } from "@/services/api"
import {
  MapPin,
  Plus,
  AlertTriangle,
  Loader2,
  X,
  Warehouse,
  Boxes,
  Info,
  Layers,
  Sparkles
} from "lucide-react"

interface ShelfItem {
  id: string
  zone: string
  row_label: string
  shelf_number: number
  max_capacity: number
  current_occupancy: number
}

export const ShelfLayoutPage: React.FC = () => {
  const { user } = useAuth()

  // State
  const [shelves, setShelves] = useState<ShelfItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Form fields
  const [newShelf, setNewShelf] = useState({
    zone: "Zone A",
    row_label: "R1",
    shelf_number: 1,
    max_capacity: 100
  })

  const [activeZoneFilter, setActiveZoneFilter] = useState("all")
  const [selectedShelfDetails, setSelectedShelfDetails] = useState<ShelfItem | null>(null)

  const canManage = user?.role === "owner" || user?.role === "admin"

  const fetchShelves = async () => {
    setLoading(true)
    try {
      const list = await api.get<ShelfItem[]>("/shelves/")
      setShelves(list)
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load shelves layout")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchShelves()
  }, [])

  // Create Shelf
  const handleCreateShelf = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canManage) return

    setSubmitting(true)
    setErrorMsg(null)
    try {
      await api.post("/shelves/", newShelf)
      setIsModalOpen(false)
      // Reset form
      setNewShelf({
        zone: "Zone A",
        row_label: "R1",
        shelf_number: 1,
        max_capacity: 100
      })
      await fetchShelves()
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create shelf layout")
    } finally {
      setSubmitting(false)
    }
  }

  // Group and Filter
  const uniqueZones = Array.from(new Set(shelves.map((s) => s.zone))).sort()
  const filteredShelves = shelves.filter(
    (s) => activeZoneFilter === "all" || s.zone === activeZoneFilter
  )

  // Aggregated Telemetry
  const totalCapacity = shelves.reduce((acc, s) => acc + s.max_capacity, 0)
  const totalOccupancy = shelves.reduce((acc, s) => acc + s.current_occupancy, 0)
  const avgOccupancyPercent = totalCapacity > 0 ? Math.round((totalOccupancy / totalCapacity) * 100) : 0

  // Group shelves by Zone -> Row to draw racking bays
  const groupedByRow: { [zone: string]: { [row: string]: ShelfItem[] } } = {}
  shelves.forEach((s) => {
    if (!groupedByRow[s.zone]) {
      groupedByRow[s.zone] = {}
    }
    if (!groupedByRow[s.zone][s.row_label]) {
      groupedByRow[s.zone][s.row_label] = []
    }
    groupedByRow[s.zone][s.row_label].push(s)
  })

  // Sort shelf levels inside rows (e.g. position 1 at bottom, level 3 at top)
  Object.keys(groupedByRow).forEach((z) => {
    Object.keys(groupedByRow[z]).forEach((r) => {
      groupedByRow[z][r].sort((a, b) => b.shelf_number - a.shelf_number) // Render highest level at top
    })
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Shelf Grid Layout</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Map warehouse physical shelf structures, inspect capacity metrics, and assign grid placements.
          </p>
        </div>

        {canManage && (
          <button
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2.5 btn-primary text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer shadow-lg shadow-purple-600/20 self-start md:self-auto"
          >
            <Plus className="h-4 w-4" /> Add Shelf Location
          </button>
        )}
      </div>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-4 flex gap-2 animate-pulse">
          <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-panel border border-white/5 rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl">
            <MapPin className="h-5 w-5 text-purple-400" />
          </div>
          <div>
            <p className="text-neutral-400 text-[10px] uppercase tracking-widest font-bold">Total Locations</p>
            <span className="text-2xl font-extrabold text-white mt-1 block">{shelves.length} Shelf Units</span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 border border-indigo-500/20 rounded-xl">
            <Boxes className="h-5 w-5 text-indigo-400" />
          </div>
          <div>
            <p className="text-neutral-400 text-[10px] uppercase tracking-widest font-bold">Total Storage Volume</p>
            <span className="text-2xl font-extrabold text-white mt-1 block">{totalOccupancy} / {totalCapacity} Units</span>
          </div>
        </div>

        <div className="glass-panel border border-white/5 rounded-2xl p-5 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-neutral-400 text-[10px] uppercase tracking-widest font-bold">Average Occupancy</span>
            <span className="text-xs font-mono text-purple-400 font-bold">{avgOccupancyPercent}%</span>
          </div>
          <div className="w-full bg-neutral-900 h-2.5 rounded-full overflow-hidden border border-white/5">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                avgOccupancyPercent > 85
                  ? "bg-red-500"
                  : avgOccupancyPercent > 60
                  ? "bg-amber-500"
                  : "bg-purple-500"
              }`}
              style={{ width: `${Math.min(avgOccupancyPercent, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Zone Filters */}
      <div className="flex flex-wrap gap-2 bg-white/[0.01] border border-white/5 p-3 rounded-xl">
        <button
          onClick={() => setActiveZoneFilter("all")}
          className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
            activeZoneFilter === "all"
              ? "bg-purple-600/10 border-purple-500/30 text-purple-400"
              : "bg-neutral-900/60 border-white/5 text-neutral-400 hover:text-white"
          }`}
        >
          All Storage Zones
        </button>
        {uniqueZones.map((zone) => (
          <button
            key={zone}
            onClick={() => setActiveZoneFilter(zone)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              activeZoneFilter === zone
                ? "bg-purple-600/10 border-purple-500/30 text-purple-400"
                : "bg-neutral-900/60 border-white/5 text-neutral-400 hover:text-white"
            }`}
          >
            {zone}
          </button>
        ))}
      </div>

      {/* Shelves Layout Display */}
      {loading ? (
        <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
          <p className="text-neutral-400 text-xs">Querying warehouse topology...</p>
        </div>
      ) : shelves.length === 0 ? (
        <div className="py-12 glass-panel rounded-2xl text-center text-neutral-500 text-xs border border-white/5">
          No shelf layout configured. Create a physical shelf location above to map your hub.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Left/Middle: Interactive Racking Grid Map */}
          <div className="xl:col-span-2 space-y-8">
            {Object.keys(groupedByRow).map((zone) => {
              if (activeZoneFilter !== "all" && activeZoneFilter !== zone) return null

              return (
                <div key={zone} className="glass-panel border border-white/5 rounded-2xl p-6 space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-white/5">
                    <Layers className="h-4.5 w-4.5 text-purple-400" />
                    <h3 className="font-extrabold text-white text-base tracking-tight">{zone} Grid</h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {Object.keys(groupedByRow[zone]).map((row) => (
                      <div key={row} className="bg-black/20 border border-white/5 rounded-xl p-4 flex flex-col justify-between">
                        {/* Rack Header */}
                        <div className="flex justify-between items-center mb-3">
                          <span className="font-bold text-xs text-neutral-300">Row {row} Bay</span>
                          <span className="font-mono text-[9px] uppercase font-bold text-neutral-500">RACK_SYS_A2</span>
                        </div>

                        {/* Racking visual columns (highest level on top) */}
                        <div className="space-y-2.5">
                          {groupedByRow[zone][row].map((shelf) => {
                            const pct = shelf.max_capacity > 0 ? Math.round((shelf.current_occupancy / shelf.max_capacity) * 100) : 0
                            
                            let shelfColor = "border-emerald-500/20 hover:border-emerald-500/40 bg-emerald-950/5 text-emerald-400"
                            let statusText = "Optimal"
                            if (pct >= 85) {
                              shelfColor = "border-red-500/20 hover:border-red-500/40 bg-red-950/10 text-red-400"
                              statusText = "Critical Space"
                            } else if (pct >= 60) {
                              shelfColor = "border-amber-500/20 hover:border-amber-500/40 bg-amber-950/5 text-amber-400"
                              statusText = "Warning Level"
                            }

                            return (
                              <div
                                key={shelf.id}
                                onClick={() => setSelectedShelfDetails(shelf)}
                                className={`border rounded-lg p-3 transition-all cursor-pointer flex flex-col justify-between ${shelfColor} ${
                                  selectedShelfDetails?.id === shelf.id ? "ring-1 ring-purple-500/50 border-purple-500/40" : ""
                                }`}
                              >
                                <div className="flex justify-between items-center text-[10px] font-bold">
                                  <span>Level {shelf.shelf_number}</span>
                                  <span className="uppercase text-[9px] tracking-wider font-extrabold">{pct}% Full</span>
                                </div>
                                <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden mt-2 border border-white/5">
                                  <div 
                                    className={`h-full rounded-full transition-all duration-300 ${
                                      pct >= 85 ? "bg-red-500" : pct >= 60 ? "bg-amber-500" : "bg-emerald-500"
                                    }`} 
                                    style={{ width: `${Math.min(pct, 100)}%` }} 
                                  />
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right: Shelf Information Pane */}
          <div className="space-y-4">
            <div className="glass-panel border border-white/5 rounded-2xl p-6 sticky top-24">
              <div className="flex items-center gap-3.5 mb-5 pb-4 border-b border-white/5">
                <div className="p-2.5 rounded-xl bg-purple-600/10 border border-purple-500/20">
                  <Info className="h-5 w-5 text-purple-400" />
                </div>
                <h3 className="font-bold text-white text-base tracking-tight">Rack Telemetry</h3>
              </div>

              {selectedShelfDetails ? (
                <div className="space-y-5 text-xs font-semibold text-neutral-300">
                  <div>
                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-extrabold block">Location Label</span>
                    <p className="text-white text-base font-extrabold mt-1">
                      {selectedShelfDetails.zone} — Row {selectedShelfDetails.row_label} — Level {selectedShelfDetails.shelf_number}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-black/20 p-3.5 border border-white/5 rounded-xl">
                      <span className="text-[9px] text-neutral-500 uppercase font-bold tracking-wider">Current Volume</span>
                      <p className="text-white text-lg font-bold mt-0.5">{selectedShelfDetails.current_occupancy} units</p>
                    </div>
                    <div className="bg-black/20 p-3.5 border border-white/5 rounded-xl">
                      <span className="text-[9px] text-neutral-500 uppercase font-bold tracking-wider">Max Capacity</span>
                      <p className="text-white text-lg font-bold mt-0.5">{selectedShelfDetails.max_capacity} units</p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-extrabold block mb-2">Capacity Load Status</span>
                    {Math.round((selectedShelfDetails.current_occupancy / selectedShelfDetails.max_capacity) * 100) >= 85 ? (
                      <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-3.5 text-red-400 text-xs flex gap-2">
                        <AlertTriangle className="h-4.5 w-4.5 shrink-0" />
                        <p className="leading-relaxed">This shelving unit is over 85% full. Relocate high-turnover items during the next inventory picking run.</p>
                      </div>
                    ) : (
                      <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-xl p-3.5 text-emerald-400 text-xs flex gap-2">
                        <Sparkles className="h-4.5 w-4.5 shrink-0" />
                        <p className="leading-relaxed">This racking slot has adequate storage space available for new item arrivals and seed products.</p>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <span className="text-[10px] text-neutral-500 uppercase tracking-widest font-extrabold block">Location Identifier</span>
                    <p className="text-neutral-400 font-mono text-[10px] mt-1">{selectedShelfDetails.id}</p>
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center text-neutral-500 text-xs flex flex-col items-center gap-3">
                  <Warehouse className="h-7 w-7 text-neutral-600" />
                  <p>Click on any shelf level in the grid map to load localized telemetry statistics.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Shelf Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-bold text-white text-lg flex items-center gap-2">
                <Warehouse className="h-5 w-5 text-purple-400" /> Create Physical Shelf
              </h3>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateShelf} className="p-6 space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-neutral-400 mb-1.5">Zone (Warehouse Sector)</label>
                <input
                  type="text"
                  required
                  value={newShelf.zone}
                  onChange={(e) => setNewShelf(prev => ({ ...prev, zone: e.target.value }))}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                  placeholder="e.g. Zone A"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-400 mb-1.5">Row Label</label>
                  <input
                    type="text"
                    required
                    value={newShelf.row_label}
                    onChange={(e) => setNewShelf(prev => ({ ...prev, row_label: e.target.value }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                    placeholder="e.g. R1"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 mb-1.5">Shelf Number (Position)</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newShelf.shelf_number}
                    onChange={(e) => setNewShelf(prev => ({ ...prev, shelf_number: parseInt(e.target.value) || 1 }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-400 mb-1.5">Max Capacity (Storage Volume Units)</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={newShelf.max_capacity}
                  onChange={(e) => setNewShelf(prev => ({ ...prev, max_capacity: parseInt(e.target.value) || 100 }))}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                />
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 border border-white/5 rounded-xl text-neutral-400 hover:text-white hover:bg-white/5 font-semibold text-[11px] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-xl font-bold text-[11px] transition-colors cursor-pointer shadow-lg shadow-purple-600/20 disabled:opacity-50 flex items-center gap-1"
                >
                  {submitting && <Loader2 className="h-3 w-3 animate-spin" />}
                  Submit Shelf
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
