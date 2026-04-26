const inFlightRequests = new Map<string, Promise<unknown>>();

interface RequestOptions {
  retries?: number;
  backoffMs?: number;
  dedupeKey?: string;
}

const DEFAULT_RETRIES = 3;
const DEFAULT_BACKOFF = 300;

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function performRequest<T>(url: string, retries: number, backoffMs: number): Promise<T> {
  let attempt = 0;

  while (attempt <= retries) {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} for ${url}`);
      }
      const parsed = (await response.json()) as T;
      return parsed;
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      const jitter = Math.floor(Math.random() * 100);
      await wait(backoffMs * 2 ** attempt + jitter);
      attempt += 1;
    }
  }

  throw new Error('Request failed unexpectedly.');
}

export async function requestJson<T>(url: string, options?: RequestOptions): Promise<T> {
  const retries = options?.retries ?? DEFAULT_RETRIES;
  const backoffMs = options?.backoffMs ?? DEFAULT_BACKOFF;
  const dedupeKey = options?.dedupeKey ?? url;

  const existingRequest = inFlightRequests.get(dedupeKey);
  if (existingRequest) {
    return existingRequest as Promise<T>;
  }

  const request = performRequest<T>(url, retries, backoffMs)
    .finally(() => {
      inFlightRequests.delete(dedupeKey);
    });

  inFlightRequests.set(dedupeKey, request);

  return request;
}
