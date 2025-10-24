/**
 * Simple in-memory cache with TTL support
 */

import { CacheEntry } from './types.js';

export class Cache {
  private cache: Map<string, CacheEntry<any>> = new Map();

  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      return null;
    }

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  set<T>(key: string, data: T, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  clear(): void {
    this.cache.clear();
  }

  delete(key: string): void {
    this.cache.delete(key);
  }

  // Clean up expired entries
  cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
      }
    }
  }
}

// Cache TTLs in milliseconds
export const CacheTTL = {
  EVENTS: 5 * 60 * 1000,        // 5 minutes
  ARTISTS: 15 * 60 * 1000,      // 15 minutes
  FAQS: 60 * 60 * 1000,         // 1 hour
  PAGES: 30 * 60 * 1000,        // 30 minutes
  HOMEPAGE: 5 * 60 * 1000,      // 5 minutes
  ANNOUNCEMENTS: 2 * 60 * 1000, // 2 minutes
  ARTICLES: 15 * 60 * 1000,     // 15 minutes
  HOTELS: 60 * 60 * 1000,       // 1 hour
  PARTNERS: 60 * 60 * 1000,     // 1 hour
  TAGS: 30 * 60 * 1000,         // 30 minutes
  PRODUCERS: 30 * 60 * 1000,    // 30 minutes
} as const;
