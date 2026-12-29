import { Router } from 'express';
import { getExchangeRates } from '../services/exchangeRates.js';

export const fxRouter = Router();

fxRouter.get('/', async (req, res) => {
  const base = String(req.query.base || 'USD').toUpperCase();
  if (!/^[A-Z]{3}$/.test(base)) {
    res.status(400).json({ error: 'Invalid 3-letter currency code.' });
    return;
  }

  const snapshot = await getExchangeRates(base);
  res.json(snapshot);
});
