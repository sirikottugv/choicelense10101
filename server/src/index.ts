import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { env } from './config/env.js';
import { platformsRouter } from './routes/platforms.js';
import { searchRouter } from './routes/search.js';
import { productRouter } from './routes/product.js';
import { fxRouter } from './routes/fx.js';
import { aiRouter } from './routes/ai.js';

const app = express();

app.use(helmet());
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || env.allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`Origin ${origin} not allowed by CORS`));
      }
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests. Please try again in a moment.' },
});

app.use('/api', limiter);

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ChoiceLens API',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(env.geminiApiKey),
  });
});

app.use('/api/platforms', platformsRouter);
app.use('/api/search', searchRouter);
app.use('/api/product', productRouter);
app.use('/api/fx', fxRouter);
app.use('/api/ai', aiRouter);

app.use((_req, res) => {
  res.status(404).json({ error: 'API endpoint not found.' });
});

app.listen(env.port, () => {
  console.log(`ChoiceLens API running on http://localhost:${env.port}`);
  console.log(`Gemini AI configured: ${Boolean(env.geminiApiKey)}`);
});
