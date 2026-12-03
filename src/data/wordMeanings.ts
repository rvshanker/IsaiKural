/**
 * சொற்பொருள் (word meanings) for each Kural, in simple Tamil.
 * Stored per 100 Kurals in src/data/words/<n>.json (1 = Kurals 1–100, 2 = 101–200 …)
 * as { "<kural number>": [["word", "meaning"], ...] } and loaded only when a Kural is opened.
 */
const groups = import.meta.glob<{ default: Record<string, [string, string][]> }>('./words/*.json');

export async function loadWordMeanings(n: number): Promise<[string, string][] | null> {
  const g = Math.ceil(n / 100);
  const load = groups[`./words/${g}.json`];
  if (!load) return null;
  try {
    const mod = await load();
    return mod.default[String(n)] ?? null;
  } catch {
    return null;
  }
}
