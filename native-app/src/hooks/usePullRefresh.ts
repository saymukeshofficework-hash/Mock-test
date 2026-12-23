import { useCallback, useRef, useState } from "react";

/** Pull-to-refresh spinner that shows only when the student pulls, not on every background refresh. */
export function usePullRefresh(load: () => Promise<unknown>) {
  const [refreshing, setRefreshing] = useState(false);
  const latest = useRef(load);
  latest.current = load;
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    void latest.current().catch(() => undefined).finally(() => setRefreshing(false));
  }, []);
  return { refreshing, onRefresh };
}
