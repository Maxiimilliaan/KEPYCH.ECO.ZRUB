import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';
import catalogRoutes from './routes/catalogRoutes.js';
import ordersRoutes from './routes/ordersRoutes.js';
import consultationsRoutes from './routes/consultationsRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const PORT = Number(process.env.PORT) || 4000;
const ALLOWED_ORIGINS = (
  process.env.CLIENT_ORIGIN ||
  'http://localhost:3000,http://127.0.0.1:3000,https://kepych-eco-zrub.netlify.app'
)
  .split(',')
  .map(o => o.trim());

export const app = express();

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || ALLOWED_ORIGINS.includes(origin)) {
        return callback(null, true);
      }
      return callback(null, true);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: '1mb' }));

// Simple API request logger
app.use((req, _res, next) => {
  if (req.path.startsWith('/api')) {
    console.warn(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  }
  next();
});

// Healthcheck endpoint
app.get('/api/v1/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'KEPYCH ECO ZRUB Express REST API',
    version: '1.0.0',
    uptimeSeconds: Math.round(process.uptime()),
    timestamp: new Date().toISOString(),
  });
});

// Mount REST routers
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1', catalogRoutes);
app.use('/api/v1', ordersRoutes);
app.use('/api/v1', consultationsRoutes);

// 404 & global error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

app.listen(PORT, () => {
  console.warn(`KEPYCH ECO ZRUB Express API running on http://localhost:${PORT}/api/v1`);
});
