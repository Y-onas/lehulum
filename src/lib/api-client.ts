/**
 * Admin API Client with Clerk Authentication
 * For authenticated admin dashboard requests
 */

import { useMemo } from 'react';
import { useAuth } from '@clerk/clerk-react';
import { ApiValidationError } from '@/lib/api-errors';
import { getAdminAuthToken } from '@/lib/adminAuthToken';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

interface RequestOptions extends RequestInit {
  token?: string;
}

class AdminAPIClient {
  private async request<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
    const { token, ...fetchOptions } = options;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(fetchOptions.headers as Record<string, string> | undefined),
    };

    // Add Clerk token if provided
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...fetchOptions,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ error: 'Request failed' }));
      if (Array.isArray(error.details)) {
        throw new ApiValidationError(
          error.error || 'Validation error',
          response.status,
          error.details
        );
      }
      throw new Error(error.error || error.message || `Request failed with status ${response.status}`);
    }

    return response.json();
  }

  // Generic CRUD methods
  async get<T>(endpoint: string, token?: string): Promise<T> {
    return this.request<T>(endpoint, { token });
  }

  async post<T, B = unknown>(endpoint: string, data: B, token?: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
      token,
    });
  }

  async put<T, B = unknown>(endpoint: string, data: B, token?: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: JSON.stringify(data),
      token,
    });
  }

  async patch<T, B = unknown>(endpoint: string, data: B, token?: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'PATCH',
      body: JSON.stringify(data),
      token,
    });
  }

  async delete<T>(endpoint: string, token?: string): Promise<T> {
    return this.request<T>(endpoint, {
      method: 'DELETE',
      token,
    });
  }
}

export const adminAPI = new AdminAPIClient();
export { ApiValidationError } from '@/lib/api-errors';

// Hook to get authenticated API client
export function useAdminAPI() {
  const { getToken } = useAuth();

  return useMemo(
    () => ({
      get: async <T,>(endpoint: string) => {
        const token = await getAdminAuthToken(getToken);
        return adminAPI.get<T>(endpoint, token || undefined);
      },
      post: async <T, B = unknown>(endpoint: string, data: B) => {
        const token = await getAdminAuthToken(getToken);
        return adminAPI.post<T, B>(endpoint, data, token || undefined);
      },
      put: async <T, B = unknown>(endpoint: string, data: B) => {
        const token = await getAdminAuthToken(getToken);
        return adminAPI.put<T, B>(endpoint, data, token || undefined);
      },
      patch: async <T, B = unknown>(endpoint: string, data: B) => {
        const token = await getAdminAuthToken(getToken);
        return adminAPI.patch<T, B>(endpoint, data, token || undefined);
      },
      delete: async <T,>(endpoint: string) => {
        const token = await getAdminAuthToken(getToken);
        return adminAPI.delete<T>(endpoint, token || undefined);
      },
    }),
    [getToken]
  );
}
