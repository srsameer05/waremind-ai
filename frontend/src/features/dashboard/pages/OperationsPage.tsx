import React, { useState, useEffect } from "react"
import { useAuth } from "@/hooks/useAuth"
import { api } from "@/services/api"
import {
  ClipboardList,
  Plus,
  Minus,
  CheckCircle,
  AlertTriangle,
  Loader2,
  Calendar,
  Layers,
  Activity
} from "lucide-react"

interface ProductItem {
  id: string
  sku: string
  name: string
  quantity: number
}

interface OperationLog {
  id: string
  timestamp: string
  sku: string
  name: string
  type: "INBOUND" | "OUTBOUND"
  quantity: number
  operator: string
}

export const OperationsPage: React.FC = () => {
  const { user } = useAuth()
  const [products, setProducts] = useState<ProductItem[]>([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)
  
  // Form fields
  const [selectedProductId, setSelectedProductId] = useState("")
  const [quantityInput, setQuantityInput] = useState(10)
  const [operationType, setOperationType] = useState<"INBOUND" | "OUTBOUND">("INBOUND")

  // Log List
  const [logs, setLogs] = useState<OperationLog[]>([
    {
      id: "1",
      timestamp: new Date(Date.now() - 3600000).toLocaleString(),
      sku: "SKU-ELE-09",
      name: "Warehouse IoT Gateway",
      type: "INBOUND",
      quantity: 5,
      operator: "owner@waremind.io"
    },
    {
      id: "2",
      timestamp: new Date(Date.now() - 7200000).toLocaleString(),
      sku: "SKU-CHM-01",
      name: "Epoxy Resin Hardener",
      type: "OUTBOUND",
      quantity: 12,
      operator: "operator@waremind.io"
    }
  ])

  const fetchProducts = async () => {
    try {
      const prodList = await api.get<ProductItem[]>("/inventory/")
      setProducts(prodList)
      if (prodList.length > 0 && !selectedProductId) {
        setSelectedProductId(prodList[0].id)
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load products for operations")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts()
  }, [])

  const handlePostOperation = async (e: React.FormEvent) => {
    e.preventDefault()
    const product = products.find(p => p.id === selectedProductId)
    if (!product) return

    setSubmitting(true)
    setErrorMsg(null)

    // Calculate new quantity
    let newQty = product.quantity
    if (operationType === "INBOUND") {
      newQty += quantityInput
    } else {
      newQty -= quantityInput
    }

    if (newQty < 0) {
      setErrorMsg("Cannot dispatch more than existing warehouse stock level.")
      setSubmitting(false)
      return
    }

    try {
      // Execute database update via API
      await api.put(`/inventory/${product.id}`, { quantity: newQty })

      // Log success
      const newLog: OperationLog = {
        id: Math.random().toString(),
        timestamp: new Date().toLocaleString(),
        sku: product.sku,
        name: product.name,
        type: operationType,
        quantity: quantityInput,
        operator: user?.email || "unknown_operator"
      }
      setLogs(prev => [newLog, ...prev])
      
      // Refresh list
      await fetchProducts()
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to submit operations transaction")
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Warehouse Operations</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Perform inventory check-ins (inbound) and dispatches (outbound) directly adjusting database telemetry.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start md:self-auto px-3.5 py-1.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-bold font-mono">
          <Activity className="h-4 w-4" /> TRANSACTION_BUS_ON
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Form: Log Transaction */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/20 to-transparent" />
          
          <h3 className="font-bold text-white text-base mb-5 flex items-center gap-2">
            <ClipboardList className="h-4.5 w-4.5 text-purple-400" /> Log Transaction
          </h3>

          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-4 flex gap-2.5 mb-5 animate-pulse">
              <AlertTriangle className="h-4.5 w-4.5 shrink-0 text-red-400" />
              <span>{errorMsg}</span>
            </div>
          )}

          {loading ? (
            <div className="py-12 flex justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-purple-500" />
            </div>
          ) : products.length === 0 ? (
            <p className="text-neutral-500 text-xs text-center py-6">No products found. Add products first.</p>
          ) : (
            <form onSubmit={handlePostOperation} className="space-y-4 text-xs font-medium">
              {/* Type Switch */}
              <div>
                <label className="block text-neutral-400 font-bold mb-2">Operation Type</label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setOperationType("INBOUND")}
                    className={`py-2.5 px-3 rounded-xl border text-center font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      operationType === "INBOUND"
                        ? "bg-emerald-950/20 border-emerald-500/30 text-emerald-400 shadow-md shadow-emerald-500/5"
                        : "bg-neutral-900 border-white/5 text-neutral-400 hover:text-white"
                    }`}
                  >
                    <Plus className="h-3.5 w-3.5" /> Inbound (Receive)
                  </button>
                  <button
                    type="button"
                    onClick={() => setOperationType("OUTBOUND")}
                    className={`py-2.5 px-3 rounded-xl border text-center font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                      operationType === "OUTBOUND"
                        ? "bg-red-950/20 border-red-500/30 text-red-400 shadow-md shadow-red-500/5"
                        : "bg-neutral-900 border-white/5 text-neutral-400 hover:text-white"
                    }`}
                  >
                    <Minus className="h-3.5 w-3.5" /> Outbound (Dispatch)
                  </button>
                </div>
              </div>

              {/* Product Selector */}
              <div>
                <label className="block text-neutral-400 font-bold mb-1.5">Product</label>
                <select
                  value={selectedProductId}
                  onChange={(e) => setSelectedProductId(e.target.value)}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-neutral-300 bg-neutral-950 cursor-pointer"
                >
                  {products.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.sku}) — Stock: {p.quantity}
                    </option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-neutral-400 font-bold mb-1.5">Transaction Quantity</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantityInput}
                  onChange={(e) => setQuantityInput(parseInt(e.target.value) || 1)}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-white"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={submitting}
                className="w-full mt-4 btn-primary disabled:opacity-50 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Post Transaction
              </button>
            </form>
          )}
        </div>

        {/* Right List: Recent Activity Logs */}
        <div className="glass-panel border border-white/5 rounded-2xl p-6 lg:col-span-2 space-y-4 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500/20 to-transparent" />
          
          <h3 className="font-bold text-white text-base flex items-center gap-2 pb-3 border-b border-white/5">
            <Layers className="h-4.5 w-4.5 text-purple-400" /> Recent Operations Log
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-neutral-400 font-extrabold uppercase tracking-widest text-[9px] bg-black/10">
                  <th className="py-4 px-3">Date/Time</th>
                  <th className="py-4 px-3">SKU</th>
                  <th className="py-4 px-3">Product</th>
                  <th className="py-4 px-3 text-center">Type</th>
                  <th className="py-4 px-3 text-center">Quantity</th>
                  <th className="py-4 px-3">Operator</th>
                  <th className="py-4 px-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {logs.map(log => (
                  <tr key={log.id} className="hover:bg-white/[0.02] transition-colors group">
                    <td className="py-3.5 px-3 text-neutral-400 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-neutral-500" />
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-3 font-mono text-purple-400 font-bold">{log.sku}</td>
                    <td className="py-3.5 px-3 text-white font-bold group-hover:text-purple-400 transition-colors">{log.name}</td>
                    <td className="py-3.5 px-3 text-center">
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-extrabold tracking-wider ${
                        log.type === "INBOUND"
                          ? "bg-emerald-950/40 border border-emerald-500/20 text-emerald-400"
                          : "bg-red-950/40 border border-red-500/20 text-red-400"
                      }`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 text-center text-white font-extrabold">{log.quantity}</td>
                    <td className="py-3.5 px-3 text-neutral-400 font-mono text-[10px]">{log.operator}</td>
                    <td className="py-3.5 px-3 text-right text-emerald-400 font-bold">
                      <span className="inline-flex items-center gap-1">
                        <CheckCircle className="h-3.5 w-3.5" />
                        Completed
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
