export function isAbortError(err: unknown): boolean {
  return err instanceof Error && err.name === "AbortError";
}

export function useApi() {
  const base = useRuntimeConfig().public.apiBase;
  const controller = new AbortController();

  onUnmounted(() => controller.abort());

  function buildQuery(
    query: Record<string, string | number | undefined>,
  ): Record<string, string | number> {
    return Object.fromEntries(
      Object.entries(query).filter(
        (e): e is [string, string | number] => e[1] !== undefined,
      ),
    );
  }

  function extractMessage(err: unknown): string {
    if (err && typeof err === "object" && "data" in err) {
      const data = (err as {data?: {error?: string; message?: string}}).data;
      if (data?.error) return data.error;
      if (data?.message) return data.message;
    }
    if (err instanceof Error) return err.message;
    return "An unexpected error occurred";
  }

  async function request<T>(
    path: string,
    options?: Parameters<typeof $fetch>[1],
  ): Promise<T> {
    try {
      return await $fetch<T>(`${base}${path}`, {
        signal: controller.signal,
        ...options,
      });
    } catch (err) {
      if (isAbortError(err)) return new Promise<never>(() => {});
      throw new Error(extractMessage(err));
    }
  }

  function get<T>(
    path: string,
    query?: Record<string, string | number | undefined>,
  ): Promise<T> {
    return request<T>(path, {query: query ? buildQuery(query) : undefined});
  }

  function post<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return request<T>(path, {method: "POST", body});
  }

  function patch<T>(path: string, body: Record<string, unknown>): Promise<T> {
    return request<T>(path, {method: "PATCH", body});
  }

  return {get, post, patch};
}
