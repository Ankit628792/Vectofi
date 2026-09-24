import { OptimizationData } from '../../types/aeo-geo';

const CACHE_PREFIX = 'vectofi_aeo_geo_cache_';
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours TTL

interface CacheEntry {
  timestamp: number;
  data: OptimizationData;
  checksum: string;
}

/**
 * High-performance client memory & localStorage cache for AEO/GEO generated results.
 */
class AEOGEOCache {
  private memoryCache = new Map<string, CacheEntry>();

  private computeChecksum(input: string): string {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = (hash << 5) - hash + input.charCodeAt(i);
      hash |= 0;
    }
    return hash.toString(36);
  }

  get(key: string, currentContentChecksum: string): OptimizationData | null {
    // 1. Check Memory Cache
    const mem = this.memoryCache.get(key);
    if (mem) {
      if (Date.now() - mem.timestamp < CACHE_TTL_MS && mem.checksum === currentContentChecksum) {
        return mem.data;
      }
    }

    // 2. Check localStorage
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(`${CACHE_PREFIX}${key}`);
        if (stored) {
          const entry: CacheEntry = JSON.parse(stored);
          if (Date.now() - entry.timestamp < CACHE_TTL_MS && entry.checksum === currentContentChecksum) {
            this.memoryCache.set(key, entry);
            return entry.data;
          }
        }
      } catch {
        // ignore localStorage read error
      }
    }

    return null;
  }

  set(key: string, data: OptimizationData, contentForChecksum: string): void {
    const checksum = this.computeChecksum(contentForChecksum);
    const entry: CacheEntry = {
      timestamp: Date.now(),
      data,
      checksum,
    };

    this.memoryCache.set(key, entry);

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify(entry));
      } catch {
        // ignore localStorage write error
      }
    }
  }

  clear(): void {
    this.memoryCache.clear();
    if (typeof localStorage !== 'undefined') {
      try {
        const keys = Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX));
        keys.forEach(k => localStorage.removeItem(k));
      } catch {
        // ignore
      }
    }
  }
}

export const aeoGeoCache = new AEOGEOCache();
