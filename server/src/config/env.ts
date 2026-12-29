import dotenv from 'dotenv';

dotenv.config();

export const env = {
  port: Number(process.env.PORT || 3001),
  allowedOrigins: (process.env.ALLOWED_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),

  geminiApiKey: process.env.GEMINI_API_KEY?.trim() || '',
  geminiModel: process.env.GEMINI_MODEL?.trim() || 'gemini-2.5-flash',

  amazonCreators: {
    credentialId: process.env.AMAZON_CREATORS_CREDENTIAL_ID?.trim() || '',
    credentialSecret: process.env.AMAZON_CREATORS_CREDENTIAL_SECRET?.trim() || '',
    region: (process.env.AMAZON_CREATORS_REGION?.trim() || 'eu-in') as 'na' | 'eu-in' | 'fe',
    partnerTags: {
      IN: process.env.AMAZON_PARTNER_TAG_IN?.trim() || '',
      US: process.env.AMAZON_PARTNER_TAG_US?.trim() || '',
      GB: process.env.AMAZON_PARTNER_TAG_GB?.trim() || '',
      CA: process.env.AMAZON_PARTNER_TAG_CA?.trim() || '',
      AU: process.env.AMAZON_PARTNER_TAG_AU?.trim() || '',
      DE: process.env.AMAZON_PARTNER_TAG_DE?.trim() || '',
      FR: process.env.AMAZON_PARTNER_TAG_FR?.trim() || '',
      JP: process.env.AMAZON_PARTNER_TAG_JP?.trim() || '',
      SG: process.env.AMAZON_PARTNER_TAG_SG?.trim() || '',
      AE: process.env.AMAZON_PARTNER_TAG_AE?.trim() || '',
    } as Record<string, string>,
  },

  flipkart: {
    affiliateId: process.env.FLIPKART_AFFILIATE_ID?.trim() || '',
    affiliateToken: process.env.FLIPKART_AFFILIATE_TOKEN?.trim() || '',
  },

  serpapiKey: process.env.SERPAPI_KEY?.trim() || '',
  fxApiUrl: process.env.FX_API_URL?.trim() || 'https://api.frankfurter.dev/v1/latest',
};
