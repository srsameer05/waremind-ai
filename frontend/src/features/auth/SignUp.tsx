import React, { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "@/hooks/useAuth"
import { Shield, Eye, EyeOff, Loader2, Warehouse, Activity, Cpu } from "lucide-react"
import { GoogleSignInButton } from "@/components/GoogleSignInButton"

const signUpSchema = z.object({
  tenant_name: z.string().min(2, "Company name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(8, "Password must be at least 8 characters long"),
  first_name: z.string().max(100, "First name too long").optional(),
  last_name: z.string().max(100, "Last name too long").optional(),
})

type SignUpFormInputs = z.infer<typeof signUpSchema>

export const SignUp: React.FC = () => {
  const { signUp } = useAuth()
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignUpFormInputs>({
    resolver: zodResolver(signUpSchema),
  })

  const onSubmit = async (data: SignUpFormInputs) => {
    setError(null)
    try {
      await signUp(
        data.tenant_name,
        data.email,
        data.password,
        data.first_name,
        data.last_name
      )
      navigate("/dashboard")
    } catch (err: any) {
      setError(err.message || "Failed to register. Email may already exist.")
    }
  }

  return (
    <div className="min-h-screen flex bg-[#050508] relative overflow-hidden tech-grid-bg">
      {/* Background Ambient Glows */}
      <div className="ambient-glow w-[600px] h-[600px] bg-purple-600 top-[-200px] left-[-200px] opacity-10 animate-float" />
      <div className="ambient-glow w-[500px] h-[500px] bg-indigo-600 bottom-[-150px] right-[-150px] opacity-15 animate-float-delayed" />

      {/* Left Visual Pane - Desktop Only */}
      <div className="hidden lg:flex lg:w-1/2 relative items-center justify-center border-r border-white/5 bg-black/35 backdrop-blur-sm">
        <div className="absolute inset-0 bg-radial-at-t from-purple-900/10 via-transparent to-transparent" />
        
        {/* Animated Warehouse Schematic Visualization */}
        <div className="absolute inset-0 flex items-center justify-center p-24 opacity-15 pointer-events-none">
          <div className="w-full h-full border border-dashed border-purple-500/20 rounded-2xl relative flex flex-col justify-between p-8">
            <div className="absolute top-4 left-4 font-mono text-[9px] text-purple-400 uppercase tracking-widest flex items-center gap-1.5">
              <Cpu className="h-3 w-3 animate-pulse" /> WMS_NODE_ACTIVE
            </div>
            <div className="grid grid-cols-4 gap-4 w-full h-4/5 my-auto">
              {[...Array(12)].map((_, i) => (
                <div 
                  key={i} 
                  className={`border border-white/5 rounded-lg flex flex-col justify-between p-2 relative overflow-hidden ${
                    i % 3 === 0 ? "bg-purple-900/10 border-purple-500/15" : "bg-neutral-950/20"
                  }`}
                >
                  <div className="h-1 w-2/3 bg-white/5 rounded" />
                  <div className="h-full w-full flex items-end justify-between mt-4">
                    <div className="h-1/2 w-1.5 bg-purple-500/20 rounded-full" />
                    <div className="h-2/3 w-1.5 bg-indigo-500/25 rounded-full" />
                    <div className="h-1/3 w-1.5 bg-neutral-500/10 rounded-full" />
                  </div>
                </div>
              ))}
            </div>
            <div className="absolute bottom-4 right-4 font-mono text-[9px] text-neutral-500">
              SYS_COORD_LATENCY: 1.2ms
            </div>
          </div>
        </div>

        <div className="relative z-10 px-12 text-center max-w-xl animate-float">
          <div className="flex items-center justify-center gap-3.5 mb-6">
            <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-2xl shadow-inner shadow-purple-500/5">
              <Warehouse className="h-10 w-10 text-purple-400 glow-text-purple" />
            </div>
            <span className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-white via-neutral-100 to-purple-400 bg-clip-text text-transparent">
              WareMind AI
            </span>
          </div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight leading-snug mb-4">
            Initialize Your <br />Automated WMS Hub
          </h2>
          <p className="text-neutral-400 text-sm leading-relaxed max-w-md mx-auto">
            Create your enterprise tenant account. You will become the primary administrator owner and can invite managers, operators, and view telemetry data.
          </p>
          <div className="mt-8 flex justify-center gap-6">
            <span className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
              <Activity className="h-3.5 w-3.5 text-purple-400" /> Multi-Tenant Isolation
            </span>
            <span className="flex items-center gap-2 text-xs text-neutral-500 font-medium">
              <Cpu className="h-3.5 w-3.5 text-indigo-400" /> Real-time Telemetry
            </span>
          </div>
        </div>
      </div>

      {/* Right Form Pane */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 md:px-12 z-10">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex items-center justify-center lg:hidden gap-3 mb-8">
            <div className="p-2.5 bg-purple-500/10 border border-purple-500/20 rounded-xl">
              <Warehouse className="h-6 w-6 text-purple-400" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">WareMind AI</span>
          </div>

          <div className="glass-panel rounded-2xl p-8 shadow-2xl relative border border-white/5 overflow-hidden">
            {/* Top decorative line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-purple-500/40 to-transparent" />

            <div className="mb-6">
              <h1 className="text-2xl font-bold text-white tracking-tight">Create Organization</h1>
              <p className="text-neutral-400 text-xs mt-1.5">
                Register your business and deploy your WMS workspace.
              </p>
            </div>

            {error && (
              <div className="bg-red-950/20 border border-red-500/20 text-red-400 rounded-xl p-3.5 text-xs mb-6 flex items-center gap-3 animate-pulse">
                <Shield className="h-4 w-4 shrink-0 text-red-400" />
                <span className="font-medium">{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                  Organization / Tenant Name
                </label>
                <input
                  type="text"
                  className="w-full premium-input px-4 py-2.5 text-sm text-white placeholder-neutral-600"
                  placeholder="e.g. Acme Warehouse Logistics"
                  {...register("tenant_name")}
                />
                {errors.tenant_name && (
                  <p className="text-red-400 text-[11px] mt-1 font-medium">{errors.tenant_name.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                    First Name
                  </label>
                  <input
                    type="text"
                    className="w-full premium-input px-4 py-2.5 text-sm text-white placeholder-neutral-600"
                    placeholder="John"
                    {...register("first_name")}
                  />
                  {errors.first_name && (
                    <p className="text-red-400 text-[11px] mt-1 font-medium">{errors.first_name.message}</p>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                    Last Name
                  </label>
                  <input
                    type="text"
                    className="w-full premium-input px-4 py-2.5 text-sm text-white placeholder-neutral-600"
                    placeholder="Doe"
                    {...register("last_name")}
                  />
                  {errors.last_name && (
                    <p className="text-red-400 text-[11px] mt-1 font-medium">{errors.last_name.message}</p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                  Owner Email Address
                </label>
                <input
                  type="email"
                  className="w-full premium-input px-4 py-2.5 text-sm text-white placeholder-neutral-600"
                  placeholder="admin@company.com"
                  {...register("email")}
                />
                {errors.email && (
                  <p className="text-red-400 text-[11px] mt-1 font-medium">{errors.email.message}</p>
                )}
              </div>

              <div>
                <label className="block text-[10px] font-bold text-neutral-400 uppercase tracking-widest mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="w-full premium-input pl-4 pr-10 py-2.5 text-sm text-white placeholder-neutral-600"
                    placeholder="Min. 8 characters"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-400 text-[11px] mt-1 font-medium">{errors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full btn-primary disabled:opacity-50 text-white font-semibold text-sm py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer mt-6"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Registering Organization...
                  </>
                ) : (
                  "Create Tenant Organization"
                )}
              </button>
            </form>

            <div className="relative flex py-4 items-center">
              <div className="flex-grow border-t border-white/5"></div>
              <span className="flex-shrink mx-4 text-[9px] text-neutral-500 font-extrabold uppercase tracking-widest">Or continue with</span>
              <div className="flex-grow border-t border-white/5"></div>
            </div>

            <div className="space-y-3">
              <GoogleSignInButton />
            </div>

            <div className="mt-6 border-t border-white/5 pt-4 text-center">
              <span className="text-neutral-500 text-xs">Already registered? </span>
              <Link to="/login" className="text-purple-400 hover:text-purple-300 text-xs font-semibold transition-colors">
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
