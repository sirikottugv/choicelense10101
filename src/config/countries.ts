export interface CountryInfo {
  code: string;
  name: string;
  flag: string;
  defaultCurrency: string;
  supportedMarketplaces: string[];
  regionLabel: string;
}

export const SUPPORTED_COUNTRIES: CountryInfo[] = [
  {
    code: 'IN',
    name: 'India',
    flag: '🇮🇳',
    defaultCurrency: 'INR',
    supportedMarketplaces: ['Amazon India', 'Flipkart', 'Croma', 'Reliance Digital'],
    regionLabel: 'amazon.in · flipkart.com',
  },
  {
    code: 'US',
    name: 'United States',
    flag: '🇺🇸',
    defaultCurrency: 'USD',
    supportedMarketplaces: ['Amazon US', 'Best Buy', 'Walmart', 'eBay'],
    regionLabel: 'amazon.com · bestbuy.com',
  },
  {
    code: 'GB',
    name: 'United Kingdom',
    flag: '🇬🇧',
    defaultCurrency: 'GBP',
    supportedMarketplaces: ['Amazon GB', 'eBay'],
    regionLabel: 'amazon.co.uk · ebay.co.uk',
  },
  {
    code: 'CA',
    name: 'Canada',
    flag: '🇨🇦',
    defaultCurrency: 'CAD',
    supportedMarketplaces: ['Amazon CA', 'Best Buy', 'Walmart', 'eBay'],
    regionLabel: 'amazon.ca · bestbuy.ca',
  },
  {
    code: 'AU',
    name: 'Australia',
    flag: '🇦🇺',
    defaultCurrency: 'AUD',
    supportedMarketplaces: ['Amazon AU', 'eBay'],
    regionLabel: 'amazon.com.au',
  },
  {
    code: 'DE',
    name: 'Germany',
    flag: '🇩🇪',
    defaultCurrency: 'EUR',
    supportedMarketplaces: ['Amazon DE', 'eBay'],
    regionLabel: 'amazon.de',
  },
  {
    code: 'FR',
    name: 'France',
    flag: '🇫🇷',
    defaultCurrency: 'EUR',
    supportedMarketplaces: ['Amazon FR', 'eBay'],
    regionLabel: 'amazon.fr',
  },
  {
    code: 'JP',
    name: 'Japan',
    flag: '🇯🇵',
    defaultCurrency: 'JPY',
    supportedMarketplaces: ['Amazon JP'],
    regionLabel: 'amazon.co.jp',
  },
  {
    code: 'SG',
    name: 'Singapore',
    flag: '🇸🇬',
    defaultCurrency: 'SGD',
    supportedMarketplaces: ['Amazon SG'],
    regionLabel: 'amazon.sg',
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    defaultCurrency: 'AED',
    supportedMarketplaces: ['Amazon AE'],
    regionLabel: 'amazon.ae',
  },
];

export const COUNTRY_MAP: Record<string, CountryInfo> = Object.fromEntries(
  SUPPORTED_COUNTRIES.map((c) => [c.code, c])
);

export function getCountryInfo(code: string): CountryInfo {
  return COUNTRY_MAP[code.toUpperCase()] || SUPPORTED_COUNTRIES[0];
}
