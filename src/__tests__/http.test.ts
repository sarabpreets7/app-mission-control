import { requestJson } from '@/src/lib/api/http';

describe('requestJson', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('deduplicates in-flight requests', async () => {
    const fetchMock = jest.fn(async () => ({
      ok: true,
      json: async () => ({ ok: true }),
    }));

    global.fetch = fetchMock as unknown as typeof fetch;

    const [a, b] = await Promise.all([
      requestJson<{ ok: boolean }>('https://example.com/data', { dedupeKey: 'same' }),
      requestJson<{ ok: boolean }>('https://example.com/data', { dedupeKey: 'same' }),
    ]);

    expect(a.ok).toBe(true);
    expect(b.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('retries and eventually succeeds', async () => {
    const fetchMock = jest
      .fn()
      .mockRejectedValueOnce(new Error('network fail'))
      .mockResolvedValue({ ok: true, json: async () => ({ success: true }) });

    global.fetch = fetchMock as unknown as typeof fetch;

    const result = await requestJson<{ success: boolean }>('https://example.com/retry', {
      retries: 2,
      backoffMs: 1,
      dedupeKey: 'retry-key',
    });

    expect(result.success).toBe(true);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
