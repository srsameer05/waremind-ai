import React, { useState } from "react"
import { useAuth } from "@/hooks/useAuth"
import { useNavigate } from "react-router-dom"
import { Loader2, AlertCircle, X } from "lucide-react"

export const GoogleSignInButton: React.FC = () => {
  const { loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  
  const [isOpen, setIsOpen] = useState(false)
  const [email, setEmail] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleDemoSignIn = async (selectedEmail: string, fName: string, lName: string) => {
    setError(null)
    setLoading(true)
    try {
      await loginWithGoogle(selectedEmail, fName, lName)
      setIsOpen(false)
      navigate("/dashboard")
    } catch (err: any) {
      setError(err.message || "Failed to authenticate via Google account")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!email || !email.includes("@")) {
      setError("Please enter a valid Gmail address")
      return
    }
    handleDemoSignIn(email, firstName, lastName)
  }

  return (
    <>
      {/* Brand Google SSO Button */}
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        className="w-full flex items-center justify-center gap-3 bg-white hover:bg-neutral-100 text-neutral-800 font-semibold text-sm py-2.5 rounded-lg transition-all border border-neutral-300 shadow-sm cursor-pointer"
      >
        <svg className="h-5 w-5" viewBox="0 0 24 24">
          <path
            fill="#EA4335"
            d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745 1.055 15.045 0 12 0 7.354 0 3.307 2.68 1.282 6.582l3.984 3.183z"
          />
          <path
            fill="#4285F4"
            d="M23.771 12.273c0-.818-.073-1.609-.209-2.373H12v4.582h6.6c-.282 1.518-1.127 2.809-2.4 3.664l3.773 2.927c2.2-2.036 3.8-5.036 3.8-8.8z"
          />
          <path
            fill="#FBBC05"
            d="M5.266 14.235L1.282 17.42C3.307 21.32 7.354 24 12 24c3.082 0 5.673-1.018 7.564-2.773l-3.773-2.927c-1.055.709-2.4 1.136-3.791 1.136-2.791 0-5.155-1.891-6-4.445l-3.984 3.183v-.004z"
          />
          <path
            fill="#34A853"
            d="M12 4.909c-1.391 0-2.736.427-3.791 1.136L4.436 2.536C6.327.782 8.918 0 12 0c4.645 0 8.691 2.68 10.718 6.582l-3.984 3.183c-.845-2.554-3.209-4.445-6-4.445z"
            transform="rotate(180 12 12)"
          />
        </svg>
        Continue with Google
      </button>

      {/* Mock Google Consent Modal Overlay */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm overflow-hidden text-neutral-900 border border-neutral-200 animate-in fade-in-50 zoom-in-95 duration-200">
            {/* Google Header Accent */}
            <div className="h-1 bg-gradient-to-r from-blue-500 via-red-500 to-yellow-500" />
            
            <div className="p-6 relative">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 text-neutral-400 hover:text-neutral-600 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>

              <div className="text-center mb-6">
                {/* Google Logo */}
                <span className="text-xl font-bold tracking-tight">
                  <span className="text-blue-500">G</span>
                  <span className="text-red-500">o</span>
                  <span className="text-yellow-500">o</span>
                  <span className="text-blue-500">g</span>
                  <span className="text-green-500">l</span>
                  <span className="text-red-500">e</span>
                </span>
                <h3 className="text-lg font-bold text-neutral-800 mt-2">Sign in to WareMind AI</h3>
                <p className="text-xs text-neutral-500 mt-1">
                  Choose a demo account or sign in with your Gmail address
                </p>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-2.5 text-xs mb-4 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                  <span>{error}</span>
                </div>
              )}

              {/* Quick Select accounts */}
              <div className="space-y-2 mb-4">
                <span className="block text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                  Quick Select Demo Accounts
                </span>
                <button
                  type="button"
                  onClick={() => handleDemoSignIn("owner@waremind.io", "Oliver", "Owner")}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-neutral-200 hover:bg-neutral-50 text-left text-xs transition-colors cursor-pointer"
                >
                  <div className="h-6 w-6 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold">
                    O
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-700">Oliver Owner (Demo)</p>
                    <p className="text-neutral-400 text-[10px]">owner@waremind.io</p>
                  </div>
                </button>
                
                <button
                  type="button"
                  onClick={() => handleDemoSignIn("clara.clerk@gmail.com", "Clara", "Clerk")}
                  className="w-full flex items-center gap-3 px-3 py-2 rounded-lg border border-neutral-200 hover:bg-neutral-50 text-left text-xs transition-colors cursor-pointer"
                >
                  <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                    C
                  </div>
                  <div>
                    <p className="font-semibold text-neutral-700">Clara Clerk (Auto-Provision)</p>
                    <p className="text-neutral-400 text-[10px]">clara.clerk@gmail.com</p>
                  </div>
                </button>
              </div>

              {/* Form Input */}
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-neutral-200"></div>
                <span className="flex-shrink mx-3 text-[10px] text-neutral-400 font-bold uppercase">Or use custom Gmail</span>
                <div className="flex-grow border-t border-neutral-200"></div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3 mt-2">
                <div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg px-3 py-2 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    placeholder="Enter Gmail Address (e.g. user@gmail.com)"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg px-3 py-2 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    placeholder="First Name (optional)"
                  />
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full bg-neutral-50 border border-neutral-300 rounded-lg px-3 py-2 text-xs text-neutral-800 placeholder-neutral-400 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-200 transition-all"
                    placeholder="Last Name (optional)"
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white font-semibold text-xs py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <>
                      <Loader2 className="h-3 w-3 animate-spin" />
                      Connecting...
                    </>
                  ) : (
                    "Authorize and Continue"
                  )}
                </button>
              </form>
            </div>
            
            {/* Footer */}
            <div className="bg-neutral-50 px-6 py-3 border-t border-neutral-100 text-center">
              <span className="text-[10px] text-neutral-400">
                To configure production Google SSO, update VITE_GOOGLE_CLIENT_ID inside .env
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
