import { Router } from 'express';
import { runMultiPlatformSearch } from '../services/searchService.js';

export const searchRouter = Router();

searchRouter.get('/', async (req, res) => {
  const query = String(req.query.q || '').trim();
  const countryCode = String(req.query.country || 'IN').toUpperCase();
  const displayCurrency = String(
    req.query.displayCurrency || req.query.currency || 'INR'
  ).toUpperCase();

  if (!query || query.length < 2) {
    res.status(400).json({
      error: 'Please enter at least 2 characters for your product search.',
    });
    return;
  }

  try {
    const result = await runMultiPlatformSearch({
      query,
      countryCode,
      displayCurrency,
    });
    res.json(result);
  } catch (err) {
    console.error('Search error:', err);
    res.status(500).json({
      error:
        err instanceof Error
          ? err.message
          : 'Multi-platform search encountered a server error.',
    });
  }
});
