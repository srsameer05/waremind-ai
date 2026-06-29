import React, { createContext, useContext, useState, useEffect } from "react"
import { api, setAccessToken, setStoredRefreshToken, getStoredRefreshToken } from "@/services/api"

export interface UserProfile {
  id: string
  tenant_id: string
  email: string
  first_name: string | null
  last_name: string | null
  role: string
  status: string
  created_at: string
}

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signUp: (tenantName: string, email: string, password: string, firstName?: string, lastName?: string) => Promise<void>
  loginWithGoogle: (email: string, firstName?: string, lastName?: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState<boolean>(true)

  const fetchProfile = async () => {
    try {
      const profile = await api.get<UserProfile>("/users/me")
      setUser(profile)
    } catch (err) {
      setUser(null)
    }
  }

  // Restore session on mount
  useEffect(() => {
    const initializeAuth = async () => {
      const storedToken = getStoredRefreshToken()
      if (storedToken) {
        try {
          // Trigger a silent refresh to verify/rotate token
          const data = await api.post<{ access_token: string; refresh_token: string }>("/auth/refresh", {
            refresh_token: storedToken,
          })
          setAccessToken(data.access_token)
          setStoredRefreshToken(data.refresh_token)
          await fetchProfile()
        } catch (err) {
          // Token expired or invalid
          setAccessToken(null)
          setStoredRefreshToken(null)
        }
      }
      setLoading(false)
    }

    initializeAuth()

    // Listen to global logout events triggered by API client 401s
    const handleUnauthorized = () => {
      setUser(null)
    }
    window.addEventListener("waremind_unauthorized", handleUnauthorized)
    return () => window.removeEventListener("waremind_unauthorized", handleUnauthorized)
  }, [])

  const login = async (email: string, password: string) => {
    setLoading(true)
    try {
      const data = await api.post<{ access_token: string; refresh_token: string }>("/auth/login", {
        email,
        password,
      })
      setAccessToken(data.access_token)
      setStoredRefreshToken(data.refresh_token)
      await fetchProfile()
    } catch (err) {
      setAccessToken(null)
      setStoredRefreshToken(null)
      throw err
    } finally {
      setLoading(false)
    }
  }

  const signUp = async (
    tenantName: string,
    email: string,
    password: string,
    firstName?: string,
    lastName?: string
  ) => {
    setLoading(true)
    try {
      // Register tenant + user owner
      await api.post("/auth/register", {
        tenant_name: tenantName,
        email,
        password,
        first_name: firstName || null,
        last_name: lastName || null,
      })
      // Login automatically
      await login(email, password)
    } catch (err) {
      throw err
    } finally {
      setLoading(false)
    }
  }

  const logout = async () => {
    const storedToken = getStoredRefreshToken()
    if (storedToken) {
      try {
        await api.post("/auth/logout", { refresh_token: storedToken })
      } catch (err) {
        // Suppress logout API failures
      }
    }
    setAccessToken(null)
    setStoredRefreshToken(null)
    setUser(null)
  }

  const loginWithGoogle = async (email: string, firstName?: string, lastName?: string) => {
    setLoading(true)
    try {
      const data = await api.post<{ access_token: string; refresh_token: string }>("/auth/google", {
        credential: email,
        first_name: firstName || null,
        last_name: lastName || null,
      })
      setAccessToken(data.access_token)
      setStoredRefreshToken(data.refresh_token)
      await fetchProfile()
    } catch (err) {
      setAccessToken(null)
      setStoredRefreshToken(null)
      throw err
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signUp, loginWithGoogle, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
