import { useEffect, useState } from 'react';

// பரிமேலழகர் உரை is loaded on demand from /data/parimelazhagar.json (see seo/kuralDataSplit.ts),
// so the main bundle stays small. The file is fetched once and shared by every component.
let cache: Record<string, string> | null = null;
let pending: Promise<Record<string, string>> | null = null;

export function loadParimelazhagar(): Promise<Record<string, string>> {
  if (cache) return Promise.resolve(cache);
  if (!pending) {
    pending = fetch('/data/parimelazhagar.json')
      .then((r) => (r.ok ? r.json() : {}))
      .then((d) => (cache = d))
      .catch(() => {
        pending = null;
        return {};
      });
  }
  return pending;
}

/** Returns the Parimelazhagar commentary for a kural ('' while loading). Pass enabled=false to skip loading. */
export function useParimelazhagar(num: number | undefined, enabled = true): string {
  const [text, setText] = useState(() => (num && cache ? cache[num] || '' : ''));
  useEffect(() => {
    if (!num || !enabled) return;
    if (cache) { setText(cache[num] || ''); return; }
    let live = true;
    setText('');
    loadParimelazhagar().then((d) => { if (live) setText(d[num] || ''); });
    return () => { live = false; };
  }, [num, enabled]);
  return text;
}
