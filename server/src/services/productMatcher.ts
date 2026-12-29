import type {
  MatchConfidenceLevel,
  NormalizedProductListing,
  ProductGroup,
  VariantAttributes,
} from '../types/index.js';

const KNOWN_BRANDS = [
  'samsung',
  'apple',
  'oneplus',
  'google',
  'xiaomi',
  'redmi',
  'realme',
  'vivo',
  'oppo',
  'nothing',
  'motorola',
  'sony',
  'bose',
  'sennheiser',
  'jbl',
  'audio-technica',
  'dell',
  'hp',
  'lenovo',
  'asus',
  'acer',
  'msi',
  'lg',
  'panasonic',
  'whirlpool',
  'bosch',
  'dyson',
  'philips',
  'nike',
  'adidas',
  'puma',
  'garmin',
  'fitbit',
  'amazfit',
  'casio',
];

const KNOWN_COLORS = [
  'titanium black',
  'titanium gray',
  'titanium grey',
  'titanium silver',
  'titanium blue',
  'titanium whitesilver',
  'natural titanium',
  'desert titanium',
  'black titanium',
  'white titanium',
  'midnight',
  'starlight',
  'space black',
  'space gray',
  'space grey',
  'obsidian',
  'porcelain',
  'graphite',
  'silver',
  'black',
  'white',
  'blue',
  'green',
  'red',
  'pink',
  'purple',
  'gold',
  'rose gold',
  'cream',
  'beige',
  'navy',
  'grey',
  'gray',
];

const STOP_WORDS = new Set([
  'with',
  'for',
  'and',
  'the',
  'new',
  'original',
  'unlocked',
  'smartphone',
  'mobile',
  'phone',
  'laptop',
  'edition',
  'warranty',
  'official',
  'india',
  'global',
  '5g',
  '4g',
  'wifi',
  'bluetooth',
  'inch',
  'inches',
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9\s.+/-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractVariantAttributes(
  listing: NormalizedProductListing
): VariantAttributes {
  const text = `${listing.title} ${Object.values(listing.specs).join(' ')}`;
  const lower = text.toLowerCase();

  let storage = listing.variant.storage?.toUpperCase().replace(/\s+/g, '');
  let ram = listing.variant.ram?.toUpperCase().replace(/\s+/g, '');
  let color = listing.variant.color?.toLowerCase();
  let size = listing.variant.size?.toUpperCase().replace(/\s+/g, '');
  let modelNumber = listing.variant.modelNumber?.toUpperCase();

  // Extract RAM + Storage pattern e.g. "12GB RAM 256GB", "12/256GB", "16GB/512GB"
  if (!ram) {
    const ramMatch = text.match(/\b(4|6|8|12|16|18|24|32|36|48|64)\s?GB\s*(?:RAM|Unified Memory|LPDDR\d\w*|DDR\d)/i);
    if (ramMatch) ram = `${ramMatch[1]}GB`;
  }

  if (!storage) {
    const storageMatches = [...text.matchAll(/\b(32|64|128|256|512)\s?GB\b|\b(1|2|4)\s?TB\b/gi)];
    // Filter out values already identified as RAM
    const candidates = storageMatches
      .map((m) => m[0].toUpperCase().replace(/\s+/g, ''))
      .filter((val) => val !== ram);
    if (candidates.length > 0) {
      // Pick the largest capacity as storage when multiple capacities appear (e.g. 16GB + 512GB -> 512GB)
      storage = candidates.sort((a, b) => {
        const toGb = (s: string) =>
          s.endsWith('TB') ? parseInt(s, 10) * 1024 : parseInt(s, 10);
        return toGb(b) - toGb(a);
      })[0];
    }
  }

  if (!color) {
    for (const c of KNOWN_COLORS) {
      if (lower.includes(c)) {
        color = c;
        break;
      }
    }
  }

  if (!size) {
    const sizeMatch = text.match(/\b(38|40|41|42|43|44|45|46|47|49)\s?mm\b|\b(13|13\.3|13\.6|14|14\.2|15|15\.3|15\.6|16|16\.2|17|24|27|32|43|50|55|65|75)\s?(?:inch|"|-inch)\b/i);
    if (sizeMatch) size = sizeMatch[0].replace(/\s+/g, '').toUpperCase();
  }

  if (!modelNumber) {
    const modelMatch = text.match(/\b([A-Z]{2,4}-[A-Z0-9]{4,10}|[A-Z]{1,3}\d{3,5}[A-Z0-9]{0,4})\b/);
    if (modelMatch) modelNumber = modelMatch[1].toUpperCase();
  }

  return {
    storage,
    ram,
    color,
    size,
    modelNumber,
    edition: listing.variant.edition,
  };
}

export function inferBrand(listing: NormalizedProductListing): string {
  if (listing.brand && listing.brand.trim()) return listing.brand.trim();
  const lower = listing.title.toLowerCase();
  for (const brand of KNOWN_BRANDS) {
    if (lower.startsWith(`${brand} `) || lower.includes(` ${brand} `)) {
      return brand.charAt(0).toUpperCase() + brand.slice(1);
    }
  }
  return listing.title.split(/\s+/)[0] || '';
}

function getCoreTokens(title: string, brand: string, variant: VariantAttributes): Set<string> {
  const normalized = normalizeText(title)
    .replace(/\b(4|6|8|12|16|18|24|32|36|48|64|128|256|512)\s?gb\b/g, ' ')
    .replace(/\b(1|2|4)\s?tb\b/g, ' ')
    .replace(/\b(ram|ssd|rom|storage|unified|memory)\b/g, ' ');

  let stripped = normalized;
  if (variant.color) stripped = stripped.replace(variant.color.toLowerCase(), ' ');

  const tokens = stripped
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  if (brand) tokens.push(brand.toLowerCase());
  return new Set(tokens);
}

function jaccard(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let intersection = 0;
  for (const item of a) {
    if (b.has(item)) intersection++;
  }
  const union = a.size + b.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

function buildVariantKey(variant: VariantAttributes): string {
  const parts = [
    variant.storage ? `st:${variant.storage}` : '',
    variant.ram ? `ram:${variant.ram}` : '',
    variant.size ? `sz:${variant.size}` : '',
  ].filter(Boolean);
  return parts.length > 0 ? parts.join('|') : 'default';
}

function formatVariantSummary(variant: VariantAttributes): string {
  const parts = [
    variant.storage,
    variant.ram ? `${variant.ram} RAM` : undefined,
    variant.size,
    variant.color ? variant.color.replace(/\b\w/g, (c) => c.toUpperCase()) : undefined,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(' · ') : 'Standard / Unspecified variant';
}

function hasCriticalVariantConflict(
  a: VariantAttributes,
  b: VariantAttributes
): string | null {
  if (a.storage && b.storage && a.storage !== b.storage) {
    return `Storage differs (${a.storage} vs ${b.storage})`;
  }
  if (a.ram && b.ram && a.ram !== b.ram) {
    return `RAM differs (${a.ram} vs ${b.ram})`;
  }
  if (a.size && b.size && a.size !== b.size) {
    return `Size differs (${a.size} vs ${b.size})`;
  }
  return null;
}

function deduplicateListings(
  listings: NormalizedProductListing[]
): NormalizedProductListing[] {
  const seen = new Map<string, NormalizedProductListing>();
  for (const item of listings) {
    const key = `${item.platformId}::${item.productUrl.split('?')[0].toLowerCase()}`;
    const altKey = `${item.platformId}::${normalizeText(item.title)}::${item.originalPrice ?? 'na'}`;
    if (!seen.has(key) && !seen.has(altKey)) {
      seen.set(key, item);
      seen.set(altKey, item);
    }
  }
  return [...new Set(seen.values())];
}

interface PairComparison {
  canGroup: boolean;
  confidenceScore: number;
  level: MatchConfidenceLevel;
  reasons: string[];
}

function compareListings(
  a: NormalizedProductListing,
  b: NormalizedProductListing,
  aTokens: Set<string>,
  bTokens: Set<string>
): PairComparison {
  const reasons: string[] = [];

  // Hard rule: never group different storage, RAM, or size variants together!
  if (hasCriticalVariantConflict(a.variant, b.variant)) {
    return { canGroup: false, confidenceScore: 0, level: 'single_listing', reasons: [] };
  }

  // Exact global identifier match (GTIN / EAN / UPC / MPN)
  const sharedId =
    (a.identifiers.gtin && a.identifiers.gtin === b.identifiers.gtin && 'GTIN') ||
    (a.identifiers.ean && a.identifiers.ean === b.identifiers.ean && 'EAN') ||
    (a.identifiers.upc && a.identifiers.upc === b.identifiers.upc && 'UPC') ||
    (a.identifiers.mpn && a.identifiers.mpn === b.identifiers.mpn && 'MPN');

  if (sharedId) {
    reasons.push(`Matching ${sharedId} identifier`);
    return { canGroup: true, confidenceScore: 98, level: 'exact', reasons };
  }

  // Brand mismatch prevents false merges
  const brandA = a.brand.toLowerCase();
  const brandB = b.brand.toLowerCase();
  if (brandA && brandB && brandA !== brandB) {
    return { canGroup: false, confidenceScore: 0, level: 'single_listing', reasons: [] };
  }
  if (brandA && brandB && brandA === brandB) {
    reasons.push(`Same brand (${a.brand})`);
  }

  const sim = jaccard(aTokens, bTokens);
  let score = Math.round(sim * 75);

  if (
    a.variant.modelNumber &&
    b.variant.modelNumber &&
    a.variant.modelNumber === b.variant.modelNumber
  ) {
    score += 25;
    reasons.push(`Same model number (${a.variant.modelNumber})`);
  }

  if (a.variant.storage && b.variant.storage && a.variant.storage === b.variant.storage) {
    score += 12;
    reasons.push(`Same storage (${a.variant.storage})`);
  }

  if (a.variant.ram && b.variant.ram && a.variant.ram === b.variant.ram) {
    score += 8;
    reasons.push(`Same RAM (${a.variant.ram})`);
  }

  if (a.variant.color && b.variant.color) {
    if (a.variant.color === b.variant.color) {
      score += 5;
      reasons.push(`Same color (${a.variant.color})`);
    } else {
      score -= 8;
      reasons.push(`Color may differ (${a.variant.color} vs ${b.variant.color})`);
    }
  }

  const clamped = Math.max(0, Math.min(99, score));
  if (clamped >= 86) {
    return { canGroup: true, confidenceScore: clamped, level: 'exact', reasons };
  }
  if (clamped >= 68) {
    return { canGroup: true, confidenceScore: clamped, level: 'high', reasons };
  }
  if (clamped >= 52 && brandA && brandB && brandA === brandB) {
    return { canGroup: true, confidenceScore: clamped, level: 'possible', reasons };
  }

  return { canGroup: false, confidenceScore: clamped, level: 'single_listing', reasons: [] };
}

/**
 * Enriches listings with extracted brand/variant attributes, deduplicates them,
 * groups identical variants across platforms, and flags related but distinct variants.
 */
export function matchAndGroupListings(
  rawListings: NormalizedProductListing[],
  displayCurrency: string
): { listings: NormalizedProductListing[]; groups: ProductGroup[] } {
  const enriched = rawListings.map((item) => {
    const brand = inferBrand(item);
    const variant = extractVariantAttributes(item);
    return {
      ...item,
      brand,
      model: item.model || variant.modelNumber || '',
      variant,
    };
  });

  const uniqueListings = deduplicateListings(enriched);
  const tokensMap = new Map<string, Set<string>>();
  for (const item of uniqueListings) {
    tokensMap.set(item.id, getCoreTokens(item.title, item.brand, item.variant));
  }

  const groups: Array<{
    representative: NormalizedProductListing;
    members: NormalizedProductListing[];
    scores: number[];
    reasons: Set<string>;
    levels: MatchConfidenceLevel[];
  }> = [];

  for (const item of uniqueListings) {
    const itemTokens = tokensMap.get(item.id)!;
    let bestGroupIdx = -1;
    let bestResult: PairComparison | null = null;

    for (let i = 0; i < groups.length; i++) {
      const rep = groups[i].representative;
      const cmp = compareListings(rep, item, tokensMap.get(rep.id)!, itemTokens);
      if (cmp.canGroup && (!bestResult || cmp.confidenceScore > bestResult.confidenceScore)) {
        bestGroupIdx = i;
        bestResult = cmp;
      }
    }

    if (bestGroupIdx >= 0 && bestResult) {
      groups[bestGroupIdx].members.push(item);
      groups[bestGroupIdx].scores.push(bestResult.confidenceScore);
      groups[bestGroupIdx].levels.push(bestResult.level);
      bestResult.reasons.forEach((r) => groups[bestGroupIdx].reasons.add(r));
    } else {
      groups.push({
        representative: item,
        members: [item],
        scores: [100],
        reasons: new Set<string>(),
        levels: ['single_listing'],
      });
    }
  }

  const productGroups: ProductGroup[] = groups.map((g, idx) => {
    const rep = g.representative;
    const isMulti = g.members.length > 1;
    const avgScore = isMulti
      ? Math.round(
          g.scores.slice(1).reduce((sum, v) => sum + v, 0) / (g.scores.length - 1)
        )
      : 100;

    let confidenceLevel: MatchConfidenceLevel = 'single_listing';
    if (isMulti) {
      if (g.levels.includes('possible')) confidenceLevel = 'possible';
      else if (g.levels.includes('high')) confidenceLevel = 'high';
      else confidenceLevel = 'exact';
    }

    // Warn about sibling groups with same brand + high title overlap but different storage/RAM/size
    const distinctVariantWarnings: string[] = [];
    const repTokens = tokensMap.get(rep.id)!;
    for (let j = 0; j < groups.length; j++) {
      if (j === idx) continue;
      const other = groups[j].representative;
      if (rep.brand && other.brand && rep.brand.toLowerCase() !== other.brand.toLowerCase()) {
        continue;
      }
      const conflict = hasCriticalVariantConflict(rep.variant, other.variant);
      if (conflict && jaccard(repTokens, tokensMap.get(other.id)!) >= 0.45) {
        if (!distinctVariantWarnings.includes(`Separate variant listed: ${conflict}`)) {
          distinctVariantWarnings.push(`Separate variant listed: ${conflict}`);
        }
      }
    }

    // Also note color variations inside the same group
    const colors = [
      ...new Set(g.members.map((m) => m.variant.color).filter(Boolean)),
    ];
    if (colors.length > 1) {
      distinctVariantWarnings.push(
        `Multiple colors in group (${colors.join(', ')}) — verify before purchase`
      );
    }

    // Determine lowest comparable price in display currency
    let lowest: ProductGroup['lowestOriginalPriceInDisplay'] = null;
    for (const member of g.members) {
      const sameCurrency =
        member.originalCurrency.toUpperCase() === displayCurrency.toUpperCase();
      const amount = sameCurrency
        ? member.originalPrice
        : member.convertedPrice?.amount ?? null;
      if (amount !== null && (!lowest || amount < lowest.amount)) {
        lowest = {
          amount,
          currency: displayCurrency.toUpperCase(),
          isConverted: !sameCurrency,
          platformName: member.platformName,
        };
      }
    }

    const platformCount = new Set(g.members.map((m) => m.platformName)).size;

    return {
      groupId: `grp-${idx + 1}-${rep.id}`,
      canonicalTitle: rep.title,
      brand: rep.brand,
      model: rep.model,
      variantKey: buildVariantKey(rep.variant),
      variantSummary: formatVariantSummary(rep.variant),
      imageUrl: g.members.find((m) => m.imageUrl)?.imageUrl,
      confidenceLevel,
      confidenceScore: avgScore,
      matchReasons: [...g.reasons],
      distinctVariantWarnings,
      listings: g.members,
      lowestOriginalPriceInDisplay: lowest,
      platformCount,
    };
  });

  // Sort groups: multi-platform groups first, then by confidence
  productGroups.sort((a, b) => {
    if (b.platformCount !== a.platformCount) return b.platformCount - a.platformCount;
    return b.listings.length - a.listings.length;
  });

  return { listings: uniqueListings, groups: productGroups };
}
