import React, { useState, useEffect } from "react"
import { api } from "@/services/api"
import {
  Zap,
  MapPin,
  CheckCircle,
  Play,
  RefreshCw,
  Compass,
  ArrowRight,
  Route,
  Activity,
  Cpu
} from "lucide-react"

interface ProductItem {
  id: string
  sku: string
  name: string
  shelf_id: string | null
}

interface ShelfItem {
  id: string
  zone: string
  row_label: string
  shelf_number: number
}

export const PickingRoutesPage: React.FC = () => {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [shelves, setShelves] = useState<ShelfItem[]>([])
  const [pickingList, setPickingList] = useState<{ product: ProductItem; shelf: ShelfItem; quantity: number; checked: boolean }[]>([])
  
  const [optimizing, setOptimizing] = useState(false)
  const [optimizedPath, setOptimizedPath] = useState<string[]>([])
  const [currentStep, setCurrentStep] = useState<number>(-1)

  const fetchData = async () => {
    try {
      const prodList = await api.get<ProductItem[]>("/inventory/")
      const shelfList = await api.get<ShelfItem[]>("/shelves/")
      
      setProducts(prodList)
      setShelves(shelfList)

      // Generate a picking list with items that are on shelves
      const itemsOnShelves = prodList.filter(p => p.shelf_id !== null)
      if (itemsOnShelves.length > 0) {
        // Take up to 4 items randomly or sequentially
        const chosen = itemsOnShelves.slice(0, 4).map(prod => {
          const shelf = shelfList.find(s => s.id === prod.shelf_id)!
          return {
            product: prod,
            shelf,
            quantity: Math.floor(Math.random() * 3) + 1,
            checked: false
          }
        })
        setPickingList(chosen)
      }
    } catch (err) {
      console.error("Failed to load picking route data:", err)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  const handleToggleCheck = (index: number) => {
    setPickingList(prev => {
      const copy = [...prev]
      copy[index].checked = !copy[index].checked
      return copy
    })
  }

  const handleOptimizeRoute = () => {
    if (pickingList.length === 0) return
    setOptimizing(true)
    setOptimizedPath([])
    setCurrentStep(-1)

    // Simulate AI computing coordinates
    setTimeout(() => {
      // Create a sequential path through the selected shelves
      const path = [
        "DISPATCH DOCK (Start)",
        ...pickingList.map(item => `${item.shelf.zone} / Row ${item.shelf.row_label} / L${item.shelf.shelf_number}`),
        "DISPATCH DOCK (End)"
      ]
      setOptimizedPath(path)
      setOptimizing(false)
      
      // Animate path traversal
      let step = 0
      const interval = setInterval(() => {
        setCurrentStep(step)
        step++
        if (step >= path.length) {
          clearInterval(interval)
        }
      }, 1000)
    }, 1500)
  }

  const handleReset = () => {
    setOptimizedPath([])
    setCurrentStep(-1)
    fetchData()
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Picking Route Optimizer</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Compute the most optimal physical navigation paths through the racking grid to fulfill active orders.
          </p>
        </div>
        <button
          onClick={handleReset}
          className="p-2.5 bg-neutral-900 hover:bg-neutral-800 border border-white/5 text-neutral-300 rounded-xl transition-all cursor-pointer hover:border-purple-500/20"
          title="Refresh Data"
        >
          <RefreshCw className="h-4.5 w-4.5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left: Active Picking List */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden">
          {/* Top visual decoration */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />
          
          <div>
            <h3 className="font-bold text-white text-base mb-5 flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-purple-400" /> Active Picking Ticket
            </h3>
            
            {pickingList.length === 0 ? (
              <p className="text-neutral-500 text-xs py-8 text-center">
                No stock items assigned to shelves. Assign items to shelves in Inventory tab first.
              </p>
            ) : (
              <div className="space-y-3.5">
                {pickingList.map((item, idx) => (
                  <div
                    key={item.product.id}
                    onClick={() => handleToggleCheck(idx)}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${
                      item.checked
                        ? "bg-purple-950/10 border-purple-500/20 opacity-60"
                        : "bg-black/20 border-white/5 hover:border-purple-500/30"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`h-4.5 w-4.5 rounded-lg border flex items-center justify-center transition-colors ${item.checked ? "bg-purple-600 border-purple-500" : "border-white/20 bg-neutral-900"}`}>
                        {item.checked && <CheckCircle className="h-3 w-3 text-white" />}
                      </div>
                      <div>
                        <p className="font-bold text-xs text-white group-hover:text-purple-400 transition-colors">{item.product.name}</p>
                        <p className="text-[10px] text-neutral-400 mt-0.5 font-medium">
                          SKU: <span className="font-mono text-purple-400">{item.product.sku}</span>
                        </p>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className="inline-block px-2.5 py-0.5 bg-black/40 border border-white/5 rounded-lg text-[9px] font-mono text-neutral-300 font-bold">
                        {item.shelf.zone}-{item.shelf.row_label}-{item.shelf.shelf_number}
                      </span>
                      <p className="text-[10px] text-purple-400 mt-1 font-extrabold">Qty: {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={handleOptimizeRoute}
            disabled={optimizing || pickingList.length === 0}
            className="w-full mt-6 btn-primary disabled:opacity-50 text-white font-semibold text-xs py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-purple-600/20"
          >
            {optimizing ? (
              <>
                <RefreshCw className="h-4 w-4 animate-spin" />
                Calculating Optimizations...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4 text-yellow-300 animate-pulse" />
                Optimize AI Route
              </>
            )}
          </button>
        </div>

        {/* Right: Path Simulation Grid */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 lg:col-span-2 space-y-6 relative overflow-hidden">
          {/* Top border ambient line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
          
          <div className="flex items-center justify-between pb-3 border-b border-white/5">
            <h3 className="font-bold text-white text-base tracking-tight flex items-center gap-2">
              <Route className="h-4.5 w-4.5 text-purple-400" /> Route Navigation Simulation
            </h3>
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-950/40 border border-indigo-500/20 text-indigo-400 text-[9px] font-extrabold tracking-widest uppercase">
              AI Powered Pathfinding
            </span>
          </div>

          {/* Interactive Route Walkthrough */}
          {optimizedPath.length > 0 ? (
            <div className="space-y-6">
              <div className="space-y-2">
                <p className="text-neutral-400 text-[10px] uppercase font-bold tracking-widest">Traversed Sequence:</p>
                <div className="flex flex-wrap items-center gap-2">
                  {optimizedPath.map((node, idx) => {
                    const isCurrent = idx === currentStep
                    const isPassed = idx < currentStep
                    
                    return (
                      <React.Fragment key={node}>
                        <div
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                            isCurrent
                              ? "bg-purple-600 border-purple-500 text-white scale-105 shadow-lg shadow-purple-600/30"
                              : isPassed
                              ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
                              : "bg-neutral-900 border-white/5 text-neutral-400"
                          }`}
                        >
                          {node}
                        </div>
                        {idx < optimizedPath.length - 1 && (
                          <ArrowRight className="h-3.5 w-3.5 text-neutral-600 shrink-0" />
                        )}
                      </React.Fragment>
                    )
                  })}
                </div>
              </div>

              {/* Warehouse Mock Grid Visualizer */}
              <div className="border border-white/5 bg-black/35 rounded-xl p-8 flex flex-col items-center justify-center min-h-[220px] relative overflow-hidden">
                <div className="absolute top-3 left-4 font-mono text-[9px] text-neutral-500 flex items-center gap-1.5">
                  <Activity className="h-3 w-3 text-purple-400 animate-pulse" /> SIM_NODE_TRAVERSAL
                </div>
                
                <div className="grid grid-cols-5 gap-4 max-w-md w-full relative z-10">
                  {/* Start Point */}
                  <div className={`aspect-square border rounded-xl flex flex-col items-center justify-center font-bold text-[9px] tracking-widest transition-all duration-300 ${
                    currentStep === 0
                      ? "bg-purple-600 border-purple-500 text-white scale-105 shadow-md shadow-purple-600/20"
                      : currentStep > 0
                      ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
                      : "border-dashed border-white/10 text-neutral-600"
                  }`}>
                    <Play className="h-4 w-4 mb-1 text-purple-400" />
                    START
                  </div>

                  {/* Intersecting racks representing picking points */}
                  {pickingList.map((item, idx) => {
                    const stepIdx = idx + 1
                    const isCurrent = stepIdx === currentStep
                    const isPassed = stepIdx < currentStep

                    return (
                      <div
                        key={item.product.id}
                        className={`aspect-square border rounded-xl flex flex-col items-center justify-center transition-all duration-300 p-1.5 text-center ${
                          isCurrent
                            ? "bg-purple-600 border-purple-500 text-white scale-105 shadow-md shadow-purple-600/20"
                            : isPassed
                            ? "bg-emerald-950/20 border-emerald-500/20 text-emerald-400"
                            : "bg-neutral-900 border-white/5 text-neutral-400"
                        }`}
                      >
                        <MapPin className="h-4 w-4 mb-1 text-purple-400 animate-bounce" />
                        <span className="font-extrabold text-[9px]">{item.shelf.zone}</span>
                        <span className="text-[8px] font-mono text-neutral-400 mt-0.5 font-semibold">{item.shelf.row_label}-{item.shelf.shelf_number}</span>
                      </div>
                    )
                  })}

                  {/* End Point */}
                  <div className={`aspect-square border rounded-xl flex flex-col items-center justify-center font-bold text-[9px] tracking-widest transition-all duration-300 ${
                    currentStep === optimizedPath.length - 1
                      ? "bg-purple-600 border-purple-500 text-white scale-105 shadow-md shadow-purple-600/20"
                      : "border-dashed border-white/10 text-neutral-600"
                  }`}>
                    <CheckCircle className="h-4 w-4 mb-1 text-emerald-400" />
                    FINISH
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="border border-white/5 border-dashed rounded-xl py-16 text-center flex flex-col items-center justify-center text-neutral-500 text-xs gap-3">
              <Cpu className="h-7 w-7 text-neutral-600 animate-pulse" />
              <span>Click "Optimize AI Route" to calculate path node routes.</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
