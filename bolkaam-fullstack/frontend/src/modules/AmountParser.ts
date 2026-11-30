const HINDI_NUMBERS: Record<string, number> = {
  ek: 1, do: 2, teen: 3, char: 4, chaar: 4, paanch: 5, panch: 5, chhe: 6, saat: 7, aath: 8, nau: 9, das: 10,
  gyarah: 11, barah: 12, pandrah: 15, bees: 20, pachees: 25, tees: 30, chalees: 40, pachaas: 50, saath: 60,
  sattar: 70, assi: 80, nabbe: 90, sau: 100, dhai: 250, dedh: 150, saade: 0.5, hazaar: 1000, hajar: 1000,
};

export function parseRelativeDate(text: string, baseDate = new Date()): string | null {
  const t = text.toLowerCase();
  const d = new Date(baseDate);
  if (/\bkal\b/.test(t)) { d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10); }
  if (/\bparso\b/.test(t)) { d.setDate(d.getDate() + 2); return d.toISOString().slice(0, 10); }
  const dayMatch = t.match(/(\d+|ek|do|teen|char|chaar|paanch|saat|das)\s*din\s*(baad|aage)?/);
  if (dayMatch) {
    const n = /^\d+$/.test(dayMatch[1]) ? parseInt(dayMatch[1], 10) : (HINDI_NUMBERS[dayMatch[1]] || 1);
    d.setDate(d.getDate() + n);
    return d.toISOString().slice(0, 10);
  }
  if (/agle\s*(monday|somwar)/.test(t)) {
    const diff = (1 + 7 - d.getDay()) % 7 || 7;
    d.setDate(d.getDate() + diff);
    return d.toISOString().slice(0, 10);
  }
  return null;
}

export function extractFirstAmount(text: string): number | null {
  const numMatch = text.match(/(?:₹|rs\.?|rupaye|rupees?)?\s*(\d[\d,]*)/i);
  if (numMatch) return parseFloat(numMatch[1].replace(/,/g, ''));
  const words = text.toLowerCase().split(/\s+/);
  for (const w of words) {
    if (HINDI_NUMBERS[w] !== undefined && HINDI_NUMBERS[w] >= 10) return HINDI_NUMBERS[w];
  }
  return null;
}
