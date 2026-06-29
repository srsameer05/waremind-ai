// In-memory access token storage
let _accessToken: string | null = null

export const setAccessToken = (token: string | null) => {
  _accessToken = token
}

export const getAccessToken = () => _accessToken

// Helper to get refresh token
export const getStoredRefreshToken = () => {
  return localStorage.getItem("waremind_refresh_token")
}

export const setStoredRefreshToken = (token: string | null) => {
  if (token) {
    localStorage.setItem("waremind_refresh_token", token)
  } else {
    localStorage.removeItem("waremind_refresh_token")
  }
}

interface RequestOptions extends RequestInit {
  json?: any
}

class ApiClient {
  private baseUrl = "/api/v1"
  private isRefreshing = false
  private refreshSubscribers: ((token: string) => void)[] = []

  private subscribeTokenRefresh(cb: (token: string) => void) {
    this.refreshSubscribers.push(cb)
  }

  private onRefreshed(token: string) {
    this.refreshSubscribers.map((cb) => cb(token))
    this.refreshSubscribers = []
  }

  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`

    // Set default headers
    const headers = new Headers(options.headers)
    if (options.json && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json")
      options.body = JSON.stringify(options.json)
    }

    // Add Authorization header
    const token = getAccessToken()
    if (token) {
      headers.set("Authorization", `Bearer ${token}`)
    }

    options.headers = headers

    try {
      const response = await fetch(url, options)

      if (response.status === 401) {
        // If the endpoint is already refresh or login, don't try to refresh
        if (endpoint.includes("/auth/refresh") || endpoint.includes("/auth/login")) {
          throw await this.handleError(response)
        }

        // Attempt refresh
        const newAccessToken = await this.handleTokenRefresh()
        if (newAccessToken) {
          // Retry original request with new token
          const retryHeaders = new Headers(options.headers)
          retryHeaders.set("Authorization", `Bearer ${newAccessToken}`)
          options.headers = retryHeaders
          const retryResponse = await fetch(url, options)
          if (!retryResponse.ok) {
            throw await this.handleError(retryResponse)
          }
          return (await retryResponse.json()) as T
        }
      }

      if (!response.ok) {
        throw await this.handleError(response)
      }

      // Check if endpoint returns no content
      if (response.status === 204) {
        return {} as T
      }

      return (await response.json()) as T
    } catch (error) {
      throw error
    }
  }

  private async handleTokenRefresh(): Promise<string | null> {
    if (this.isRefreshing) {
      return new Promise((resolve) => {
        this.subscribeTokenRefresh((token) => {
          resolve(token)
        })
      })
    }

    const refreshToken = getStoredRefreshToken()
    if (!refreshToken) {
      this.logout()
      return null
    }

    this.isRefreshing = true

    try {
      const refreshResponse = await fetch(`${this.baseUrl}/auth/refresh`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: refreshToken }),
      })

      if (!refreshResponse.ok) {
        throw new Error("Refresh failed")
      }

      const data = await refreshResponse.json()
      setAccessToken(data.access_token)
      setStoredRefreshToken(data.refresh_token)
      
      this.isRefreshing = false
      this.onRefreshed(data.access_token)
      return data.access_token
    } catch (err) {
      this.isRefreshing = false
      this.logout()
      return null
    }
  }

  private logout() {
    setAccessToken(null)
    setStoredRefreshToken(null)
    // Dispatch custom event to redirect to login if auth context is not listening
    window.dispatchEvent(new Event("waremind_unauthorized"))
  }

  private async handleError(response: Response): Promise<Error> {
    try {
      const errorData = await response.json()
      return new Error(errorData.detail || "Something went wrong")
    } catch {
      return new Error(`Request failed with status ${response.status}`)
    }
  }

  get<T>(endpoint: string, options?: RequestOptions) {
    return this.request<T>(endpoint, { ...options, method: "GET" })
  }

  post<T>(endpoint: string, json?: any, options?: RequestOptions) {
    return this.request<T>(endpoint, { ...options, method: "POST", json })
  }

  put<T>(endpoint: string, json?: any, options?: RequestOptions) {
    return this.request<T>(endpoint, { ...options, method: "PUT", json })
  }

  delete<T>(endpoint: string, options?: RequestOptions) {
    return this.request<T>(endpoint, { ...options, method: "DELETE" })
  }
}

export const api = new ApiClient()
