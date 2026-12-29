import { Router } from 'express';
import { getAdaptersForCountry } from '../adapters/registry.js';
import { env } from '../config/env.js';

export const platformsRouter = Router();

platformsRouter.get('/', (req, res) => {
  const country = String(req.query.country || 'IN').toUpperCase();
  const adapters = getAdaptersForCountry(country);

  res.json({
    countryCode: country,
    geminiConfigured: Boolean(env.geminiApiKey),
    geminiModel: env.geminiModel,
    platforms: adapters.map((adapter) => ({
      platformId: adapter.id,
      platformName: adapter.getDisplayName(country),
      connectionStatus: adapter.getConnectionStatus(country),
      message: adapter.getStatusMessage(country),
      docsUrl: adapter.docsUrl,
      requiredEnvVars: adapter.requiredEnvVars || [],
    })),
  });
});
