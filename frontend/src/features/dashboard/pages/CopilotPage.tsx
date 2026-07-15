import React, { useState, useEffect, useRef } from "react"
import { api } from "@/services/api"
import {
  Bot,
  Send,
  Loader2,
  HelpCircle,
  CornerDownLeft,
  Cpu
} from "lucide-react"

interface ProductItem {
  sku: string
  name: string
  price: number
  quantity: number
  min_stock_level: number
  shelf_id: string | null
}

interface ShelfItem {
  id: string
  zone: string
  row_label: string
  shelf_number: number
}

interface Message {
  id: string
  sender: "user" | "copilot"
  text: string
  timestamp: Date
}

export const CopilotPage: React.FC = () => {
  const [products, setProducts] = useState<ProductItem[]>([])
  const [shelves, setShelves] = useState<ShelfItem[]>([])
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      sender: "copilot",
      text: "Hello! I am your WareMind AI Inventory Copilot. I analyze live database counts, shelf placements, and alert statistics to provide instant answers. Ask me anything about stock metrics!",
      timestamp: new Date()
    }
  ])
  
  const [inputVal, setInputVal] = useState("")
  const [loading, setLoading] = useState(false)
  const chatEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const prodList = await api.get<ProductItem[]>("/inventory/")
        const shelfList = await api.get<ShelfItem[]>("/shelves/")
        setProducts(prodList)
        setShelves(shelfList)
      } catch (err) {
        console.error("Failed to load Copilot reference data:", err)
      }
    }
    fetchData()
  }, [])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const processCopilotQuery = (query: string): string => {
    const normalized = query.toLowerCase()
    
    // 1. Low Stock Query
    if (normalized.includes("low stock") || normalized.includes("replenish") || normalized.includes("under-stocked")) {
      const lowItems = products.filter(p => p.quantity <= p.min_stock_level)
      if (lowItems.length === 0) {
        return "All inventory items are currently above their minimum threshold. No replenishment needed!"
      }
      const listStr = lowItems.map(p => `• **${p.name}** (SKU: ${p.sku}) — currently ${p.quantity} units left (Min threshold: ${p.min_stock_level})`).join("\n")
      return `I found **${lowItems.length}** item(s) running low in stock:\n\n${listStr}`
    }

    // 2. Total value/valuation query
    if (normalized.includes("value") || normalized.includes("valuation") || normalized.includes("worth")) {
      const totalVal = products.reduce((acc, p) => acc + (p.price * p.quantity), 0)
      return `Based on live inventory count, the total valuation of your warehouse stock is **$${totalVal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}**.`
    }

    // 3. Count products query
    if (normalized.includes("how many") || normalized.includes("count") || normalized.includes("amount of")) {
      // Check if user specifically requested a product name
      const matchingProduct = products.find(p => normalized.includes(p.name.toLowerCase()) || normalized.includes(p.sku.toLowerCase()))
      if (matchingProduct) {
        return `We currently have **${matchingProduct.quantity}** unit(s) of **${matchingProduct.name}** (SKU: ${matchingProduct.sku}) in stock.`
      }
      
      const totalQty = products.reduce((acc, p) => acc + p.quantity, 0)
      return `The total inventory contains **${products.length}** unique product lines, summing to **${totalQty.toLocaleString()}** total items.`
    }

    // 4. Shelf layout / placement query
    if (normalized.includes("shelf") || normalized.includes("location") || normalized.includes("placed") || normalized.includes("where is")) {
      const matchingProduct = products.find(p => normalized.includes(p.name.toLowerCase()) || normalized.includes(p.sku.toLowerCase()))
      if (matchingProduct) {
        if (!matchingProduct.shelf_id) {
          return `**${matchingProduct.name}** (SKU: ${matchingProduct.sku}) is currently registered, but has not been assigned to a physical shelf rack location.`
        }
        const shelf = shelves.find(s => s.id === matchingProduct.shelf_id)
        if (shelf) {
          return `**${matchingProduct.name}** is stored in **${shelf.zone}**, on **Row ${shelf.row_label}**, **Position ${shelf.shelf_number}**.`
        }
      }
      return "To find an item's location, ask me specifically about a SKU or name. For example: 'Where is SKU-ELE-09 located?'"
    }

    // 5. Help info
    return "I can help you audit stock quantities, check low-level warnings, verify item rack coordinates, or calculate total financial valuation. Try asking:\n\n• *\"Which items are running low in stock?\"*\n• *\"What is the valuation of our warehouse inventory?\"*\n• *\"Where is SKU-ELE-09 stored?\"*"
  }

  const handleSend = () => {
    if (!inputVal.trim()) return

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: "user",
      text: inputVal,
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMsg])
    setInputVal("")
    setLoading(true)

    // Simulate thinking delay
    setTimeout(() => {
      const copilotResponse = processCopilotQuery(userMsg.text)
      const copilotMsg: Message = {
        id: Math.random().toString(),
        sender: "copilot",
        text: copilotResponse,
        timestamp: new Date()
      }
      setMessages(prev => [...prev, copilotMsg])
      setLoading(false)
    }, 750)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSend()
    }
  }

  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] max-w-4xl mx-auto border border-white/5 bg-[#0b0b0f]/80 backdrop-blur-md rounded-2xl overflow-hidden shadow-2xl">
      {/* Copilot Header */}
      <div className="p-4 border-b border-white/5 bg-[#0e0e14]/90 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-purple-600/10 border border-purple-500/20">
            <Bot className="h-5 w-5 text-purple-400 glow-text-purple" />
          </div>
          <div>
            <h3 className="font-bold text-white text-sm">Inventory Copilot</h3>
            <span className="text-[9px] text-purple-400 font-extrabold tracking-widest uppercase flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" /> Live Analysis Agent
            </span>
          </div>
        </div>

        <div className="flex gap-2 text-[9px] text-neutral-400 font-bold uppercase tracking-widest items-center bg-neutral-900 border border-white/5 rounded-full px-3 py-1.5 font-mono">
          <Cpu className="h-3.5 w-3.5 text-purple-400" /> SYS_QUERY: SQLITE_NODE
        </div>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 p-6 overflow-y-auto space-y-5 custom-scrollbar">
        {messages.map((msg) => {
          const isCopilot = msg.sender === "copilot"
          return (
            <div
              key={msg.id}
              className={`flex gap-3.5 max-w-[85%] ${isCopilot ? "" : "ml-auto flex-row-reverse"}`}
            >
              {isCopilot ? (
                <div className="h-9 w-9 rounded-full bg-purple-600/10 border border-purple-500/20 flex items-center justify-center shrink-0 shadow-md">
                  <Bot className="h-4.5 w-4.5 text-purple-400" />
                </div>
              ) : (
                <div className="h-9 w-9 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 border border-purple-400/20 flex items-center justify-center shrink-0 font-extrabold text-[10px] text-white shadow-md">
                  U
                </div>
              )}
              
              <div className={`rounded-2xl p-4 text-xs leading-relaxed border shadow-md ${
                isCopilot
                  ? "bg-neutral-900/50 border-white/5 text-neutral-200"
                  : "bg-purple-600 border-purple-500 text-white font-medium"
              }`}>
                <div className="whitespace-pre-line">
                  {/* Parse basic markdown bold blocks */}
                  {msg.text.split("**").map((part, i) => i % 2 === 1 ? <strong key={i} className="font-extrabold">{part}</strong> : part)}
                </div>
                <span className={`block text-[9px] mt-2.5 text-right font-mono ${isCopilot ? "text-neutral-500" : "text-purple-200"}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            </div>
          )
        })}
        {loading && (
          <div className="flex gap-3.5 max-w-[80%]">
            <div className="h-9 w-9 rounded-full bg-purple-600/10 border border-purple-500/20 flex items-center justify-center shrink-0 animate-pulse">
              <Bot className="h-4.5 w-4.5 text-purple-400" />
            </div>
            <div className="bg-neutral-900/50 border border-white/5 rounded-2xl px-4 py-3 flex items-center gap-2.5 shadow-md">
              <Loader2 className="h-4 w-4 animate-spin text-purple-500" />
              <span className="text-[10px] text-neutral-400 font-bold tracking-wider font-mono">AUDITING QUANTITIES...</span>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {/* Input box */}
      <div className="p-4 border-t border-white/5 bg-[#0e0e14]/90">
        <div className="relative flex items-center">
          <input
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a question (e.g. Which items are low in stock?)..."
            className="w-full premium-input py-3 pl-4 pr-20 text-xs text-white placeholder-neutral-500"
          />
          <div className="absolute right-2 flex items-center gap-2">
            <span className="text-[8px] text-neutral-500 font-mono flex items-center gap-0.5 bg-neutral-900 border border-white/5 px-2 py-0.5 rounded-lg select-none hidden sm:flex">
              Enter <CornerDownLeft className="h-2 w-2" />
            </span>
            <button
              onClick={handleSend}
              className="p-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl transition-all cursor-pointer shadow-md shadow-purple-600/20"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
