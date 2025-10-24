/**
 * API client for Arkea Arena Strapi backend
 */

import { ArkeaConfig, StrapiResponse } from './types.js';
import { Cache, CacheTTL } from './cache.js';

export class ArkeaAPIClient {
  private config: ArkeaConfig;
  private cache: Cache;

  constructor(config: ArkeaConfig) {
    this.config = config;
    this.cache = new Cache();

    // Clean up expired cache entries every 5 minutes
    setInterval(() => this.cache.cleanup(), 5 * 60 * 1000);
  }

  private async fetchWithRetry(
    url: string,
    options: RequestInit = {},
    retries = 3
  ): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...(options.headers as Record<string, string>),
    };

    if (this.config.apiToken) {
      headers['Authorization'] = `Bearer ${this.config.apiToken}`;
    }

    for (let i = 0; i < retries; i++) {
      try {
        const response = await fetch(url, {
          ...options,
          headers,
        });

        if (!response.ok) {
          if (response.status >= 500 && i < retries - 1) {
            // Retry on server errors
            const delay = Math.pow(2, i) * 1000; // Exponential backoff
            await new Promise(resolve => setTimeout(resolve, delay));
            continue;
          }

          const errorText = await response.text();
          throw new Error(
            `HTTP ${response.status}: ${response.statusText}. ${errorText}`
          );
        }

        return response;
      } catch (error) {
        if (i === retries - 1) {
          throw error;
        }
        // Exponential backoff for network errors
        const delay = Math.pow(2, i) * 1000;
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }

    throw new Error('Max retries exceeded');
  }

  async get<T>(
    endpoint: string,
    params: Record<string, any> = {},
    cacheTTL?: number
  ): Promise<StrapiResponse<T>> {
    const searchParams = new URLSearchParams();

    // Build query parameters
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null) {
        if (Array.isArray(value)) {
          value.forEach(v => searchParams.append(key, String(v)));
        } else {
          searchParams.append(key, String(value));
        }
      }
    }

    const url = `${this.config.apiUrl}${endpoint}?${searchParams.toString()}`;

    // Check cache if TTL is specified
    if (cacheTTL) {
      const cached = this.cache.get<StrapiResponse<T>>(url);
      if (cached) {
        return cached;
      }
    }

    const response = await this.fetchWithRetry(url);
    const data = await response.json() as StrapiResponse<T>;

    // Store in cache if TTL is specified
    if (cacheTTL) {
      this.cache.set(url, data, cacheTTL);
    }

    return data;
  }

  async post<T>(
    endpoint: string,
    body: any
  ): Promise<StrapiResponse<T>> {
    const url = `${this.config.apiUrl}${endpoint}`;

    const response = await this.fetchWithRetry(url, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    return await response.json() as StrapiResponse<T>;
  }

  async delete<T>(endpoint: string): Promise<StrapiResponse<T>> {
    const url = `${this.config.apiUrl}${endpoint}`;

    const response = await this.fetchWithRetry(url, {
      method: 'DELETE',
    });

    return await response.json() as StrapiResponse<T>;
  }

  buildFilters(filters: Record<string, any>): Record<string, string> {
    const params: Record<string, string> = {};
    let filterIndex = 0;

    const addFilter = (path: string, operator: string, value: any) => {
      params[`filters[${path}][${operator}]`] = String(value);
    };

    const addNestedFilter = (basePath: string, nestedFilters: Record<string, any>) => {
      for (const [key, value] of Object.entries(nestedFilters)) {
        if (typeof value === 'object' && !Array.isArray(value)) {
          addNestedFilter(`${basePath}[${key}]`, value);
        } else {
          params[`${basePath}[${key}]`] = String(value);
        }
      }
    };

    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined && value !== null) {
        if (typeof value === 'object' && !Array.isArray(value)) {
          addNestedFilter(`filters[${key}]`, value);
        } else {
          addFilter(key, '$eq', value);
        }
      }
    }

    return params;
  }

  clearCache(): void {
    this.cache.clear();
  }
}
