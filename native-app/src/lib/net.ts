/** fetch that gives up after `ms`, so a weak network shows an error and Retry instead of loading forever. */
export function timedFetch(input: RequestInfo | URL, init: RequestInit = {}, ms = 20000): Promise<Response> {
  const ctrl = new AbortController();
  const outer = init.signal;
  if (outer) {
    if (outer.aborted) ctrl.abort();
    else outer.addEventListener("abort", () => ctrl.abort(), { once: true });
  }
  const timer = setTimeout(() => ctrl.abort(), ms);
  return fetch(input, { ...init, signal: ctrl.signal }).finally(() => clearTimeout(timer));
}
