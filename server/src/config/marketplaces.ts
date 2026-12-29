export interface CountryMarketplaceMeta {
  countryCode: string;
  countryName: string;
  defaultCurrency: string;
  languageCode: string;
  amazonDomain?: string;
  amazonTokenEndpoint?: string;
  serpapiLocation: string;
}

export const COUNTRY_MARKETPLACE_META: Record<string, CountryMarketplaceMeta> = {
  IN: {
    countryCode: 'IN',
    countryName: 'India',
    defaultCurrency: 'INR',
    languageCode: 'en',
    amazonDomain: 'www.amazon.in',
    amazonTokenEndpoint: 'https://api.amazon.co.uk/auth/o2/token',
    serpapiLocation: 'India',
  },
  US: {
    countryCode: 'US',
    countryName: 'United States',
    defaultCurrency: 'USD',
    languageCode: 'en',
    amazonDomain: 'www.amazon.com',
    amazonTokenEndpoint: 'https://api.amazon.com/auth/o2/token',
    serpapiLocation: 'United States',
  },
  GB: {
    countryCode: 'GB',
    countryName: 'United Kingdom',
    defaultCurrency: 'GBP',
    languageCode: 'en',
    amazonDomain: 'www.amazon.co.uk',
    amazonTokenEndpoint: 'https://api.amazon.co.uk/auth/o2/token',
    serpapiLocation: 'United Kingdom',
  },
  CA: {
    countryCode: 'CA',
    countryName: 'Canada',
    defaultCurrency: 'CAD',
    languageCode: 'en',
    amazonDomain: 'www.amazon.ca',
    amazonTokenEndpoint: 'https://api.amazon.com/auth/o2/token',
    serpapiLocation: 'Canada',
  },
  AU: {
    countryCode: 'AU',
    countryName: 'Australia',
    defaultCurrency: 'AUD',
    languageCode: 'en',
    amazonDomain: 'www.amazon.com.au',
    amazonTokenEndpoint: 'https://api.amazon.co.jp/auth/o2/token',
    serpapiLocation: 'Australia',
  },
  DE: {
    countryCode: 'DE',
    countryName: 'Germany',
    defaultCurrency: 'EUR',
    languageCode: 'de',
    amazonDomain: 'www.amazon.de',
    amazonTokenEndpoint: 'https://api.amazon.co.uk/auth/o2/token',
    serpapiLocation: 'Germany',
  },
  FR: {
    countryCode: 'FR',
    countryName: 'France',
    defaultCurrency: 'EUR',
    languageCode: 'fr',
    amazonDomain: 'www.amazon.fr',
    amazonTokenEndpoint: 'https://api.amazon.co.uk/auth/o2/token',
    serpapiLocation: 'France',
  },
  JP: {
    countryCode: 'JP',
    countryName: 'Japan',
    defaultCurrency: 'JPY',
    languageCode: 'ja',
    amazonDomain: 'www.amazon.co.jp',
    amazonTokenEndpoint: 'https://api.amazon.co.jp/auth/o2/token',
    serpapiLocation: 'Japan',
  },
  SG: {
    countryCode: 'SG',
    countryName: 'Singapore',
    defaultCurrency: 'SGD',
    languageCode: 'en',
    amazonDomain: 'www.amazon.sg',
    amazonTokenEndpoint: 'https://api.amazon.co.jp/auth/o2/token',
    serpapiLocation: 'Singapore',
  },
  AE: {
    countryCode: 'AE',
    countryName: 'United Arab Emirates',
    defaultCurrency: 'AED',
    languageCode: 'en',
    amazonDomain: 'www.amazon.ae',
    amazonTokenEndpoint: 'https://api.amazon.co.uk/auth/o2/token',
    serpapiLocation: 'United Arab Emirates',
  },
};

export function getCountryMeta(countryCode: string): CountryMarketplaceMeta {
  const code = countryCode.toUpperCase();
  return COUNTRY_MARKETPLACE_META[code] || COUNTRY_MARKETPLACE_META.IN;
}
