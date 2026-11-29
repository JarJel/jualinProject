/**
 * Jualin API Client & Bearer Token Handler
 * Mengelola request ke Laravel REST API dengan header Authorization: Bearer <token>
 */

interface RequestOptions extends RequestInit {
  params?: Record<string, string | number | boolean | undefined>;
}

class ApiClient {
  private baseURL: string;

  constructor(baseURL: string = '/api') {
    this.baseURL = baseURL;
  }

  /**
   * Mengambil token dari localStorage
   */
  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('jualin_token');
  }

  /**
   * Menyimpan token ke localStorage
   */
  setToken(token: string): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem('jualin_token', token);
    }
  }

  /**
   * Menghapus token dari localStorage saat logout
   */
  clearToken(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('jualin_token');
      localStorage.removeItem('jualin_user');
    }
  }

  /**
   * Menyimpan cache user object di localStorage
   */
  getUser(): any | null {
    if (typeof window === 'undefined') return null;
    try {
      const data = localStorage.getItem('jualin_user');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  setUser(user: any): void {
    if (typeof window !== 'undefined') {
      if (user) {
        localStorage.setItem('jualin_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('jualin_user');
      }
    }
  }

  /**
   * Request wrapper dengan interceptor Authorization Bearer Token
   */
  async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { params, headers = {}, ...customConfig } = options;

    const method = (customConfig.method || 'GET').toUpperCase();

    // Build URL dengan query parameter
    let url = endpoint.startsWith('http') ? endpoint : `${this.baseURL}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;
    if (params) {
      const searchParams = new URLSearchParams();
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) searchParams.append(key, String(value));
      });
      const queryString = searchParams.toString();
      if (queryString) {
        url += (url.includes('?') ? '&' : '?') + queryString;
      }
    }

    const token = this.getToken();

    const defaultHeaders: Record<string, string> = {
      'Accept': 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
      ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    };

    if (!(customConfig.body instanceof FormData)) {
      defaultHeaders['Content-Type'] = 'application/json';
    }

    const config: RequestInit = {
      method,
      headers: {
        ...defaultHeaders,
        ...(headers as Record<string, string>),
      },
      ...customConfig,
    };

    const response = await fetch(url, config);

    // Global Response Interceptor
    if (!response.ok) {
      if (response.status === 401) {
        // Token tidak valid atau kedaluwarsa
        this.clearToken();
        console.warn('Sesi telah berakhir atau belum login. Token dibersihkan.');
      }

      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: response.statusText || 'Terjadi kesalahan sistem' };
      }

      throw {
        status: response.status,
        data: errorData,
      };
    }

    if (response.status === 204) {
      return {} as T;
    }

    return response.json();
  }

  get<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'GET' });
  }

  post<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'POST',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  put<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PUT',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  patch<T>(endpoint: string, data?: unknown, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, {
      ...options,
      method: 'PATCH',
      body: data instanceof FormData ? data : JSON.stringify(data),
    });
  }

  delete<T>(endpoint: string, options?: RequestOptions): Promise<T> {
    return this.request<T>(endpoint, { ...options, method: 'DELETE' });
  }
}

export const api = new ApiClient();
export default api;
