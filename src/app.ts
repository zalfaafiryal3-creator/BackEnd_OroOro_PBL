
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';

import authRoutes from './routes/authRoutes';
import categoryRoutes from './routes/categoryRoutes';
import storeRoutes from './routes/storeRoutes';
import {
  marketReviewListRouter,
  marketReviewRoutes,
  storeReviewRoutes,
} from './routes/reviewRoutes';
import cloudinaryRoutes from './routes/cloudinaryRoutes';
import uploadRoutes from './routes/uploadRoutes';
import visitPlannerRoutes from './routes/visitPlannerRoutes';
import recommendationRoutes from './routes/recommendationRoutes';
import bookmarkRoutes from './routes/bookmarkRoutes';
import promotionRoutes from './routes/promotionRoutes';
import userRoutes from './routes/userRoutes';
import sellerRoutes from './routes/sellerRoutes';

import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import { requestLogger } from './middleware/requestLogger';

export const app = express();

app.use(helmet());
app.use(requestLogger);

const isProduction = process.env.NODE_ENV === 'production';
const allowedOrigins = (process.env.CORS_ORIGIN ?? 'http://localhost:3000')
  .split(',')
  .map((o) => o.trim().replace(/\/$/, ''))
  .filter(Boolean);
const vercelOriginPattern = /^https:\/\/([a-z0-9-]+\.)+vercel\.app$/i;

app.use(
  cors({
    origin(origin, callback) {
      // Tanpa origin = aplikasi mobile / Thunder Client / curl: diizinkan
      if (!origin) return callback(null, true);

      const normalizedOrigin = origin.replace(/\/$/, '');
      const localhost = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(normalizedOrigin);

      if (
        allowedOrigins.includes(normalizedOrigin) ||
        vercelOriginPattern.test(normalizedOrigin) ||
        (!isProduction && localhost)
      ) {
        return callback(null, true);
      }

      return callback(null, false);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  }),
);

app.use(express.json({ limit: '50kb' }));
app.use(cookieParser());

// Cek server hidup
app.get('/', (_req, res) =>
  res.status(200).json({ status: 'ok', message: 'Pasar Oro Oro Dowo API is running' }),
);

app.use('/api/auth', authRoutes);
app.use('/api/store-reviews', storeReviewRoutes);
app.use('/api/market-reviews', marketReviewRoutes);
app.use('/api/markets', marketReviewListRouter);
app.use('/api/categories', categoryRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/cloudinary', cloudinaryRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/visit-planner', visitPlannerRoutes);
app.use('/api/recommendations', recommendationRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/promotions', promotionRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sellers', sellerRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
