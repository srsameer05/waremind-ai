import React, { useEffect, useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { api } from "@/services/api"
import {
  Boxes,
  Plus,
  Search,
  Filter,
  AlertTriangle,
  Loader2,
  Edit2,
  X,
  Check,
  Package,
  Layers,
  Sparkles
} from "lucide-react"

interface ProductItem {
  id: string
  sku: string
  name: string
  description: string | null
  price: number
  quantity: number
  min_stock_level: number
  category_id: string
  shelf_id: string | null
  created_at: string
}

interface CategoryItem {
  id: string
  name: string
  description: string | null
}

interface ShelfItem {
  id: string
  zone: string
  row_label: string
  shelf_number: number
}

export const InventoryPage: React.FC = () => {
  const { user } = useAuth()
  
  // Data lists
  const [products, setProducts] = useState<ProductItem[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [shelves, setShelves] = useState<ShelfItem[]>([])
  const [loading, setLoading] = useState(true)
  const [errorMsg, setErrorMsg] = useState<string | null>(null)

  // Filters and search
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState("all")
  const [showOnlyLowStock, setShowOnlyLowStock] = useState(false)

  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false)
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  // Edit stock level state
  const [editingStockId, setEditingStockId] = useState<string | null>(null)
  const [editingStockVal, setEditingStockVal] = useState<number>(0)

  // New Product form fields
  const [newProduct, setNewProduct] = useState({
    sku: "",
    name: "",
    description: "",
    price: 0.0,
    quantity: 0,
    min_stock_level: 10,
    category_id: "",
    shelf_id: ""
  })

  // New Category form fields
  const [newCategory, setNewCategory] = useState({
    name: "",
    description: ""
  })

  const canManage = user?.role === "owner" || user?.role === "admin" || user?.role === "manager"
  const canUpdate = canManage || user?.role === "operator"

  const fetchData = async () => {
    setLoading(true)
    try {
      const prodList = await api.get<ProductItem[]>("/inventory/")
      const catList = await api.get<CategoryItem[]>("/inventory/categories")
      const shelfList = await api.get<ShelfItem[]>("/shelves/")
      
      setProducts(prodList)
      setCategories(catList)
      setShelves(shelfList)

      // Set default category in form if list is not empty
      if (catList.length > 0) {
        setNewProduct(prev => ({ ...prev, category_id: catList[0].id }))
      }
      if (shelfList.length > 0) {
        setNewProduct(prev => ({ ...prev, shelf_id: shelfList[0].id }))
      }
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to load inventory data")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchData()
  }, [])

  // Create Product handler
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canManage) return

    setSubmitting(true)
    setErrorMsg(null)
    try {
      const payload = {
        ...newProduct,
        shelf_id: newProduct.shelf_id || null
      }
      await api.post("/inventory/", payload)
      setIsProductModalOpen(false)
      // Reset form
      setNewProduct({
        sku: "",
        name: "",
        description: "",
        price: 0.0,
        quantity: 0,
        min_stock_level: 10,
        category_id: categories[0]?.id || "",
        shelf_id: shelves[0]?.id || ""
      })
      await fetchData()
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create product")
    } finally {
      setSubmitting(false)
    }
  }

  // Create Category handler
  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canManage) return

    setSubmitting(true)
    setErrorMsg(null)
    try {
      await api.post("/inventory/categories", newCategory)
      setIsCategoryModalOpen(false)
      setNewCategory({ name: "", description: "" })
      await fetchData()
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to create category")
    } finally {
      setSubmitting(false)
    }
  }

  // Edit stock quantity handler
  const handleSaveStock = async (prodId: string) => {
    if (!canUpdate) return
    try {
      await api.put(`/inventory/${prodId}`, { quantity: editingStockVal })
      setEditingStockId(null)
      await fetchData()
    } catch (err: any) {
      setErrorMsg(err.message || "Failed to update quantity")
    }
  }

  // Filter products
  const filteredProducts = products.filter((prod) => {
    const matchesSearch =
      prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      prod.sku.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesCategory =
      selectedCategory === "all" || prod.category_id === selectedCategory
    const matchesLowStock = !showOnlyLowStock || prod.quantity <= prod.min_stock_level
    return matchesSearch && matchesCategory && matchesLowStock
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white">Inventory Catalog</h1>
          <p className="text-neutral-400 text-sm mt-1">
            Browse WMS products, manage stock levels, and assign warehouse shelf spacing.
          </p>
        </div>
        
        {canManage && (
          <div className="flex gap-3 self-start md:self-auto">
            <button
              onClick={() => setIsCategoryModalOpen(true)}
              className="px-4 py-2.5 bg-neutral-900 border border-white/5 hover:bg-neutral-800 text-neutral-200 text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-2"
            >
              <Plus className="h-4 w-4 text-purple-400" /> Add Category
            </button>
            <button
              onClick={() => setIsProductModalOpen(true)}
              className="px-4 py-2.5 btn-primary text-white text-xs font-bold rounded-xl flex items-center gap-2 cursor-pointer"
            >
              <Plus className="h-4 w-4" /> Add Product
            </button>
          </div>
        )}
      </div>

      {errorMsg && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-xl p-4 flex gap-2.5 animate-pulse">
          <AlertTriangle className="h-4 w-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Filters bar */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center bg-white/[0.01] border border-white/5 p-4 rounded-xl">
        {/* Search */}
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-3 h-4 w-4 text-neutral-500" />
          <input
            type="text"
            placeholder="Search by product name or SKU..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full premium-input py-2.5 pl-10 pr-4 text-xs text-white placeholder-neutral-500"
          />
        </div>

        {/* Category Filter */}
        <div className="relative">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full premium-input py-2.5 px-3.5 text-xs text-neutral-300 cursor-pointer appearance-none bg-neutral-950"
          >
            <option value="all">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-neutral-400">
            <Filter className="h-3 w-3" />
          </div>
        </div>

        {/* Low Stock Checkbox */}
        <label className="flex items-center gap-3 text-xs text-neutral-400 select-none cursor-pointer justify-self-start md:justify-self-end">
          <input
            type="checkbox"
            checked={showOnlyLowStock}
            onChange={(e) => setShowOnlyLowStock(e.target.checked)}
            className="accent-purple-500 h-4.5 w-4.5 border-white/5 bg-[#0b0b0f] rounded cursor-pointer"
          />
          <span className="font-semibold">Show low stock warnings</span>
        </label>
      </div>

      {/* Main Table */}
      <div className="glass-panel border border-white/5 rounded-2xl overflow-hidden shadow-2xl">
        {loading ? (
          <div className="py-24 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
            <p className="text-neutral-400 text-xs">Querying database records...</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="py-24 text-center text-neutral-500 text-xs flex flex-col items-center gap-3">
            <Package className="h-8 w-8 text-neutral-600" />
            <p>No products found matching the criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-white/5 text-neutral-400 font-extrabold uppercase tracking-widest text-[9px] bg-black/10">
                  <th className="py-4 px-6">SKU Code</th>
                  <th className="py-4 px-6">Product Details</th>
                  <th className="py-4 px-6">Category</th>
                  <th className="py-4 px-6">Rack Location</th>
                  <th className="py-4 px-6 text-right">Price</th>
                  <th className="py-4 px-6 text-center">Quantity</th>
                  <th className="py-4 px-6 text-center">Status</th>
                  {canUpdate && <th className="py-4 px-6 text-center">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 font-medium">
                {filteredProducts.map((prod) => {
                  const cat = categories.find((c) => c.id === prod.category_id)
                  const shelf = shelves.find((s) => s.id === prod.shelf_id)
                  const isLow = prod.quantity <= prod.min_stock_level

                  return (
                    <tr key={prod.id} className="hover:bg-white/[0.02] transition-colors group">
                      <td className="py-4.5 px-6 font-mono text-purple-400 font-semibold group-hover:text-purple-300">
                        {prod.sku}
                      </td>
                      <td className="py-4.5 px-6">
                        <div>
                          <p className="font-bold text-white text-sm group-hover:text-purple-400 transition-colors">{prod.name}</p>
                          <p className="text-neutral-500 text-[10px] truncate max-w-xs mt-0.5">
                            {prod.description || "No catalog details configured"}
                          </p>
                        </div>
                      </td>
                      <td className="py-4.5 px-6 text-neutral-300">
                        {cat ? (
                          <span className="px-2 py-0.5 rounded bg-white/[0.03] border border-white/5 text-neutral-300 font-bold uppercase tracking-wider text-[9px]">
                            {cat.name}
                          </span>
                        ) : (
                          <span className="text-neutral-500">Unassigned</span>
                        )}
                      </td>
                      <td className="py-4.5 px-6 text-neutral-300 font-mono">
                        {shelf ? (
                          <span className="text-indigo-400 font-bold">
                            {shelf.zone} - Row {shelf.row_label} - Pos {shelf.shelf_number}
                          </span>
                        ) : (
                          <span className="text-neutral-600">None</span>
                        )}
                      </td>
                      <td className="py-4.5 px-6 text-right font-bold text-white">
                        ${prod.price.toFixed(2)}
                      </td>
                      <td className="py-4.5 px-6 text-center">
                        {editingStockId === prod.id ? (
                          <div className="flex items-center justify-center gap-1.5">
                            <input
                              type="number"
                              value={editingStockVal}
                              onChange={(e) => setEditingStockVal(parseInt(e.target.value) || 0)}
                              className="w-16 bg-[#060609] border border-purple-500/50 rounded-lg px-2 py-1 text-center text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500/30"
                            />
                            <button
                              onClick={() => handleSaveStock(prod.id)}
                              className="text-emerald-400 hover:text-emerald-300 p-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingStockId(null)}
                              className="text-red-400 hover:text-red-300 p-1.5 rounded-lg bg-red-500/10 hover:bg-red-500/20"
                            >
                              <X className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ) : (
                          <span className={`font-extrabold text-sm ${isLow ? "text-amber-400" : "text-white"}`}>
                            {prod.quantity}
                          </span>
                        )}
                      </td>
                      <td className="py-4.5 px-6 text-center">
                        {isLow ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-950/40 border border-amber-500/20 text-amber-400 text-[9px] font-extrabold uppercase tracking-wider animate-pulse">
                            <AlertTriangle className="h-3 w-3" /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-950/40 border border-emerald-500/20 text-emerald-400 text-[9px] font-extrabold uppercase tracking-wider">
                            <Check className="h-3 w-3" /> In Stock
                          </span>
                        )}
                      </td>
                      {canUpdate && (
                        <td className="py-4.5 px-6 text-center">
                          {editingStockId !== prod.id && (
                            <button
                              onClick={() => {
                                setEditingStockId(prod.id)
                                setEditingStockVal(prod.quantity)
                              }}
                              className="p-1.5 rounded-lg hover:bg-purple-600/10 text-purple-400 hover:text-purple-300 border border-transparent hover:border-purple-500/20 transition-all cursor-pointer inline-flex items-center gap-1 text-[10px] font-bold"
                              title="Update Stock"
                            >
                              <Edit2 className="h-3.5 w-3.5" />
                              <span>Edit</span>
                            </button>
                          )}
                        </td>
                      )}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Product Modal */}
      {isProductModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel border border-white/10 rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-bold text-white text-lg flex items-center gap-2">
                <Boxes className="h-5 w-5 text-purple-400" /> Create Product Record
              </h3>
              <button
                onClick={() => setIsProductModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateProduct} className="p-6 space-y-4 text-xs font-medium">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">SKU Code</label>
                  <input
                    type="text"
                    required
                    value={newProduct.sku}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, sku: e.target.value }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                    placeholder="e.g. SKU-ELE-10"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">Name</label>
                  <input
                    type="text"
                    required
                    value={newProduct.name}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                    placeholder="e.g. IoT Edge Hub"
                  />
                </div>
              </div>

              <div>
                <label className="block text-neutral-400 font-bold mb-1.5">Description</label>
                <textarea
                  value={newProduct.description}
                  onChange={(e) => setNewProduct(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 h-20 resize-none"
                  placeholder="Details about product specifications..."
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">Quantity</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newProduct.quantity}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, quantity: parseInt(e.target.value) || 0 }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                  />
                </div>
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">Min Threshold</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={newProduct.min_stock_level}
                    onChange={(e) => setNewProduct(prev => ({ ...prev, min_stock_level: parseInt(e.target.value) || 0 }))}
                    className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">Category</label>
                  {categories.length === 0 ? (
                    <p className="text-[10px] text-amber-400 mt-2 font-bold flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> No categories exist.</p>
                  ) : (
                    <select
                      value={newProduct.category_id}
                      onChange={(e) => setNewProduct(prev => ({ ...prev, category_id: e.target.value }))}
                      className="w-full premium-input px-3.5 py-2.5 text-xs text-neutral-300 bg-neutral-950"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </select>
                  )}
                </div>
                <div>
                  <label className="block text-neutral-400 font-bold mb-1.5">Shelf Location</label>
                  {shelves.length === 0 ? (
                    <p className="text-[10px] text-amber-400 mt-2 font-bold flex items-center gap-1"><AlertTriangle className="h-3 w-3" /> No shelf placements configured.</p>
                  ) : (
                    <select
                      value={newProduct.shelf_id}
                      onChange={(e) => setNewProduct(prev => ({ ...prev, shelf_id: e.target.value }))}
                      className="w-full premium-input px-3.5 py-2.5 text-xs text-neutral-300 bg-neutral-950"
                    >
                      <option value="">No Placement (None)</option>
                      {shelves.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.zone} - {s.row_label} (Shelf {s.shelf_number})
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsProductModalOpen(false)}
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
                  Submit Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Category Modal */}
      {isCategoryModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel border border-white/10 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-bold text-white text-lg flex items-center gap-2">
                <Boxes className="h-5 w-5 text-purple-400" /> Create Product Category
              </h3>
              <button
                onClick={() => setIsCategoryModalOpen(false)}
                className="text-neutral-400 hover:text-white p-1 rounded-lg hover:bg-white/5 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <form onSubmit={handleCreateCategory} className="p-6 space-y-4 text-xs font-medium">
              <div>
                <label className="block text-neutral-400 font-bold mb-1.5">Category Name</label>
                <input
                  type="text"
                  required
                  value={newCategory.name}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600"
                  placeholder="e.g. Heavy Duty Hardware"
                />
              </div>

              <div>
                <label className="block text-neutral-400 font-bold mb-1.5">Description</label>
                <textarea
                  value={newCategory.description}
                  onChange={(e) => setNewCategory(prev => ({ ...prev, description: e.target.value }))}
                  className="w-full premium-input px-3.5 py-2.5 text-xs text-white placeholder-neutral-600 h-24 resize-none"
                  placeholder="e.g. Steel structural frames, warehouse racking gear..."
                />
              </div>

              <div className="pt-4 border-t border-white/5 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsCategoryModalOpen(false)}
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
                  Submit Category
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
