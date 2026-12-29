import { Router } from 'express';
import { analyzeProductsWithGemini } from '../services/geminiService.js';
import type { AIAnalysisRequest } from '../types/index.js';

export const aiRouter = Router();

aiRouter.post('/analyze', async (req, res) => {
  const body = req.body as Partial<AIAnalysisRequest>;

  if (!Array.isArray(body.items) || body.items.length < 2) {
    res.status(400).json({
      error: 'Please select at least 2 products to run an AI comparison.',
    });
    return;
  }

  if (body.items.length > 6) {
    res.status(400).json({
      error: 'You can analyse up to 6 products at a time.',
    });
    return;
  }

  const payload: AIAnalysisRequest = {
    items: body.items,
    countryCode: String(body.countryCode || 'IN').toUpperCase(),
    displayCurrency: String(body.displayCurrency || 'INR').toUpperCase(),
    userPriority: body.userPriority ? String(body.userPriority).slice(0, 200) : undefined,
  };

  const result = await analyzeProductsWithGemini(payload);
  res.json(result);
});
