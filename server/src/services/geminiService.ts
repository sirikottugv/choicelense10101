import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import type {
  AIAnalysisRequest,
  AIAnalysisResponse,
} from '../types/index.js';

export async function analyzeProductsWithGemini(
  req: AIAnalysisRequest
): Promise<AIAnalysisResponse> {
  const generatedAt = new Date().toISOString();

  if (!env.geminiApiKey) {
    return {
      configured: false,
      generatedAt,
      executiveSummary:
        'Google Gemini AI is not configured yet on the backend server. Add GEMINI_API_KEY in server/.env to enable real-time AI comparisons of your selected products.',
      keyDifferences: [],
      priceAndCurrencyNotes: '',
      itemBreakdowns: [],
      limitationsAndCaveats: [
        'No fabricated AI verdict was generated because GEMINI_API_KEY is missing.',
      ],
      error: 'GEMINI_API_KEY not configured on server.',
    };
  }

  const ai = new GoogleGenAI({ apiKey: env.geminiApiKey });

  const promptPayload = {
    countryCode: req.countryCode,
    preferredDisplayCurrency: req.displayCurrency,
    userPriority: req.userPriority || 'Balanced overall value, specs, and reliability',
    products: req.items.map((item) => ({
      id: item.id,
      title: item.title,
      brand: item.brand,
      model: item.model,
      platformName: item.platformName,
      originalPrice: item.originalPrice,
      originalCurrency: item.originalCurrency,
      convertedDisplayPrice: item.convertedPrice ?? null,
      displayCurrency: item.displayCurrency || req.displayCurrency,
      exchangeRate: item.exchangeRate ?? null,
      conversionDate: item.conversionDate ?? null,
      rating: item.rating ?? 'Not provided',
      reviewCount: item.reviewCount ?? 'Not provided',
      availability: item.availability ?? 'Not provided',
      variant: item.variant || {},
      specs: item.specs,
      sourceType: item.sourceType || 'live_api',
    })),
  };

  const systemInstruction = `You are ChoiceLens AI, an objective, transparent shopping comparison analyst.
STRICT RULES:
1. Analyze ONLY the product information provided in the JSON input. Never invent prices, ratings, specs, discounts, warranties, or availability.
2. Always distinguish between a retailer's original price + currency and any converted display estimate (note exchange rate/date when present).
3. If two items have different storage, RAM, size, or model numbers, explicitly highlight that they are different variants before comparing prices.
4. If key specs or ratings are missing, mention them honestly in limitationsAndCaveats.
5. Respond with ONLY valid JSON matching this exact schema (no markdown fences):
{
  "executiveSummary": "2-3 concise, neutral sentences comparing the options in the user's currency context.",
  "recommendedPick": { "id": "exact product id", "title": "exact title", "platformName": "platform", "reason": "clear reason grounded in provided data" },
  "bestValuePick": { "id": "exact product id", "title": "exact title", "platformName": "platform", "reason": "clear value reason grounded in provided prices/specs" },
  "keyDifferences": ["bullet 1", "bullet 2", "bullet 3"],
  "priceAndCurrencyNotes": "explicit note on original currencies vs converted estimates",
  "itemBreakdowns": [
    {
      "id": "exact product id",
      "title": "exact title",
      "platformName": "platform",
      "strengths": ["..."],
      "weaknesses": ["..."],
      "bestFor": "short phrase"
    }
  ],
  "limitationsAndCaveats": ["any missing data, variant differences, or conversion caveats"]
}`;

  try {
    const response = await ai.models.generateContent({
      model: env.geminiModel,
      contents: [
        {
          role: 'user',
          parts: [
            { text: systemInstruction },
            {
              text: `Analyze these products objectively:\n${JSON.stringify(promptPayload, null, 2)}`,
            },
          ],
        },
      ],
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2,
      },
    });

    const rawText = response.text?.trim() || '';
    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    const parsed = JSON.parse(cleaned) as Partial<AIAnalysisResponse>;

    return {
      configured: true,
      model: env.geminiModel,
      generatedAt,
      executiveSummary:
        parsed.executiveSummary || 'Analysis completed from the provided listings.',
      recommendedPick: parsed.recommendedPick,
      bestValuePick: parsed.bestValuePick,
      keyDifferences: Array.isArray(parsed.keyDifferences)
        ? parsed.keyDifferences
        : [],
      priceAndCurrencyNotes:
        parsed.priceAndCurrencyNotes ||
        `Prices evaluated in ${req.displayCurrency} while preserving each retailer's original currency.`,
      itemBreakdowns: Array.isArray(parsed.itemBreakdowns)
        ? parsed.itemBreakdowns
        : [],
      limitationsAndCaveats: Array.isArray(parsed.limitationsAndCaveats)
        ? parsed.limitationsAndCaveats
        : [],
    };
  } catch (err) {
    return {
      configured: true,
      model: env.geminiModel,
      generatedAt,
      executiveSummary: 'Gemini AI analysis failed to complete.',
      keyDifferences: [],
      priceAndCurrencyNotes: '',
      itemBreakdowns: [],
      limitationsAndCaveats: [],
      error:
        err instanceof Error
          ? err.message
          : 'Unexpected error while calling Gemini API.',
    };
  }
}
