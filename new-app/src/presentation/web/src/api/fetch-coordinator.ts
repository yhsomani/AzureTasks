export interface CoordinatedRequestOptions {
  ttlMs?: number;
  tags?: readonly string[];
  skipCache?: boolean;
}

interface RequestToken {
  epoch: number;
  keyVersion: number;
  tagVersions: ReadonlyArray<readonly [string, number]>;
}

interface CacheEntry {
  value: unknown;
  expiresAt: number;
  tags: string[];
}

interface InFlightEntry {
  promise: Promise<unknown>;
  tags: string[];
}

export interface FetchInvalidation {
  keyPattern?: string;
  tags?: readonly string[];
}

export class TaggedFetchCoordinator {
  private readonly cache = new Map<string, CacheEntry>();
  private readonly inFlight = new Map<string, InFlightEntry>();
  private readonly keyVersions = new Map<string, number>();
  private readonly tagVersions = new Map<string, number>();
  private epoch = 0;
  private requestSequence = 0;

  constructor(private readonly maxEntries = 50) {}

  async request<T>(
    key: string,
    load: () => Promise<T>,
    options: CoordinatedRequestOptions = {},
  ): Promise<T> {
    const tags = [...new Set(options.tags ?? [])];
    const now = Date.now();
    const coordinationKey = options.skipCache ? `${key}::refresh:${this.requestSequence++}` : key;

    if (!options.skipCache) {
      const cached = this.cache.get(key);
      if (cached && cached.expiresAt > now) {
        cached.tags = [...new Set([...cached.tags, ...tags])];
        this.cache.delete(key);
        this.cache.set(key, cached);
        return cached.value as T;
      }
      if (cached) this.cache.delete(key);

      const existing = this.inFlight.get(key);
      if (existing) {
        existing.tags = [...new Set([...existing.tags, ...tags])];
        return existing.promise as Promise<T>;
      }
    }

    const token = this.captureToken(coordinationKey, tags);
    let entry: InFlightEntry | undefined;
    const promise = (async () => {
      const value = await load();
      if (this.isCurrent(coordinationKey, token) && !options.skipCache) {
        this.setCache(key, value, options.ttlMs ?? 10_000, entry?.tags ?? tags);
      }
      return value;
    })();

    entry = { promise, tags };
    this.inFlight.set(coordinationKey, entry);
    try {
      return await promise;
    } finally {
      if (this.inFlight.get(coordinationKey) === entry) this.inFlight.delete(coordinationKey);
    }
  }

  invalidate(options: FetchInvalidation = {}): void {
    if (!options.keyPattern && (!options.tags || options.tags.length === 0)) {
      this.epoch += 1;
      this.cache.clear();
      this.inFlight.clear();
      return;
    }

    const tags = new Set(options.tags ?? []);
    for (const tag of tags) this.tagVersions.set(tag, (this.tagVersions.get(tag) ?? 0) + 1);

    const keys = new Set([...this.cache.keys(), ...this.inFlight.keys()]);
    for (const key of keys) {
      const entry = this.cache.get(key) ?? this.inFlight.get(key);
      const matchesKey = options.keyPattern ? key.includes(options.keyPattern) : false;
      const matchesTag = entry?.tags.some((tag) => tags.has(tag)) ?? false;
      if (!matchesKey && !matchesTag) continue;

      this.keyVersions.set(key, (this.keyVersions.get(key) ?? 0) + 1);
      this.cache.delete(key);
      this.inFlight.delete(key);
    }
  }

  cacheSize(): number {
    return this.cache.size;
  }

  generation(): number {
    return this.epoch;
  }

  private setCache(key: string, value: unknown, ttlMs: number, tags: readonly string[]): void {
    this.cache.delete(key);
    this.cache.set(key, { value, expiresAt: Date.now() + ttlMs, tags: [...tags] });
    while (this.cache.size > this.maxEntries) {
      const oldest = this.cache.keys().next().value as string | undefined;
      if (oldest === undefined) break;
      this.cache.delete(oldest);
    }
  }

  private captureToken(key: string, tags: readonly string[]): RequestToken {
    return {
      epoch: this.epoch,
      keyVersion: this.keyVersions.get(key) ?? 0,
      tagVersions: tags.map((tag) => [tag, this.tagVersions.get(tag) ?? 0] as const),
    };
  }

  private isCurrent(key: string, token: RequestToken): boolean {
    return (
      token.epoch === this.epoch &&
      token.keyVersion === (this.keyVersions.get(key) ?? 0) &&
      token.tagVersions.every(([tag, version]) => version === (this.tagVersions.get(tag) ?? 0))
    );
  }
}

export const fetchCoordinator = new TaggedFetchCoordinator(50);
