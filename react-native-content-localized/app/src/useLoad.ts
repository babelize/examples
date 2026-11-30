import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { timingOf, type LoadTiming } from './api';

/**
 * Load data, with a refresh for pull-to-refresh. Reloads when the language
 * changes, since the API translates content into it.
 */
export function useLoad<T>(load: () => Promise<T>, deps: unknown[] = []) {
  const { i18n } = useTranslation();
  const [data, setData] = useState<T | null>(null);
  const [timing, setTiming] = useState<LoadTiming | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(load, [...deps, i18n.language]);

  const refresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const result = await run();
      setData(result);
      setTiming(timingOf(result));
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setRefreshing(false);
    }
  }, [run]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { data, timing, error, refreshing, refresh };
}
