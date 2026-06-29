import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Shield, Eye, EyeOff, Loader2, Warehouse } from "lucide-react"
import { GoogleSignInButton } from "@/components/GoogleSignInButton"

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
})

type LoginFormInputs = z.infer<typeof loginSchema>

export const Login: React.FC = () => {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormInputs>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormInputs) => {
    setError(null)
    try {
      await login(data.email, data.password)
      navigate("/dashboard")
    } catch (err: any) {
      setError(err.message || "Failed to sign in. Please verify your credentials.")
    }
  }

  return (
    <div className="min-h-screen flex bg-[#060609]">
      {/* Left Visual Pane - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center border-r border-white/5">
        <div className="absolute inset-0 bg-radial-at-t from-purple-900/20 via-black/40 to-black z-0" />
        {/* Glow Element */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-600/10 rounded-full blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 px-12 text-center max-w-lg">
          <div className="flex items-center justify-center gap-3 mb-6">
            <Warehouse className="h-10 w-10 text-purple-500" />
            <span className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-purple-400 bg-clip-text text-transparent">
              WareMind AI
            </span>
          </div>
          <h2 className="text-2xl font-bold text-neutral-200 mb-4">
            Next-Gen Autonomous Warehouse Management
          </h2>
          <p className="text-neutral-400 text-sm leading-relaxed">
            Harness the power of neural picking routing, predictive demand forecasting, and real-time layout heatmaps. Scaling operations for over 100,000 businesses worldwide.
          </p>
        </div>
      </div>

      {/* Right Form Pane */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 md:px-12">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center justify-center lg:hidden gap-2 mb-8">
            <Warehouse className="h-8 w-8 text-purple-500" />
            <span className="text-2xl font-bold text-white">WareMind AI</span>
          </div>

          <div className="glass-panel rounded-2xl p-8 shadow-2xl relative border border-white/5">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h1>
              <p className="text-neutral-400 text-sm mt-1">
                Enter your credentials to access your warehouse dashboard.
              </p>
            </div>

            {error && (
              <div className="bg-red-950/40 border border-red-500/30 text-red-400 rounded-lg p-3 text-xs mb-4 flex items-center gap-2">
                <Shield className="h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  className="w-full bg-neutral-900/50 border border-neutral-800 rounded-lg px-4 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/30 transition-all"
                  placeholder="name@company.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-red-400 text-[11px] mt-1">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-300 uppercase tracking-wider mb-2">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full bg-neutral-900/50 border border-neutral-800 rounded-lg pl-4 pr-10 py-2.5 text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-purple-500/80 focus:ring-1 focus:ring-purple-500/30 transition-all"
                    placeholder="••••••••"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-400 text-[11px] mt-1">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-medium text-sm py-2.5 rounded-lg transition-all shadow-lg hover:shadow-purple-600/10 cursor-pointer flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Authenticating...
                  </>
                ) : (
                  "Sign In to Dashboard"
                )}
              </button>
            </form>

            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-3 text-[10px] text-neutral-500 font-bold uppercase tracking-wider">Or continue with</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <div className="space-y-3">
              <GoogleSignInButton />
            </div>

            <div className="mt-6 border-t border-white/5 pt-4 text-center">
              <span className="text-neutral-500 text-xs">Don't have an organization? </span>
              <Link to="/signup" className="text-purple-400 hover:text-purple-300 text-xs font-medium transition-colors">
                Register Tenant Owner
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
