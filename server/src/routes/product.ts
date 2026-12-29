import { Router } from 'express';
import { getAdapterById } from '../adapters/registry.js';
import { getAmazonVariations } from '../adapters/amazonCreators.js';
import { convertWithSnapshot, getExchangeRates } from '../services/exchangeRates.js';

export const productRouter = Router();

productRouter.get('/:platformId/:itemId', async (req, res) => {
  const { platformId, itemId } = req.params;
  const countryCode = String(req.query.country || 'IN').toUpperCase();
  const displayCurrency = String(req.query.displayCurrency || '').toUpperCase();

  const adapter = getAdapterById(platformId);
  if (!adapter || !adapter.getProductDetails) {
    res.status(404).json({
      error: `Direct product detail lookup is not available for provider "${platformId}".`,
    });
    return;
  }

  if (adapter.getConnectionStatus(countryCode) !== 'connected') {
    res.status(503).json({
      error: adapter.getStatusMessage(countryCode),
    });
    return;
  }

  try {
    const product = await adapter.getProductDetails(itemId, countryCode);
    if (!product) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }

    if (
      displayCurrency &&
      product.originalCurrency.toUpperCase() !== displayCurrency
    ) {
      const fx = await getExchangeRates(displayCurrency);
      product.convertedPrice = convertWithSnapshot(
        product.originalPrice,
        product.originalCurrency,
        displayCurrency,
        fx
      );
    }

    let variations: unknown[] = [];
    if (platformId === 'amazon') {
      variations = await getAmazonVariations(itemId, countryCode).catch(() => []);
    }

    res.json({ product, variations });
  } catch (err) {
    res.status(500).json({
      error: err instanceof Error ? err.message : 'Failed to fetch product details.',
    });
  }
});
