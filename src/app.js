import authRoutes from './routes/auth.routes.js';
import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import morgan from 'morgan';
import { config } from './config/index.js';
import { pool } from './db/pool.js';
import bookRoutes from './routes/book.routes.js';
import { notFoundHandler, errorHandler } from './middlewares/errorHandler.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: config.corsOrigins, exposedHeaders: ['X-Total-Count', 'Location'] }));
app.use(morgan('dev'));
app.use(express.json({ limit: '100kb' }));

app.get('/health', async (req, res) => {
  try {
    await pool.query('SELECT 1');
    res.status(200).json({ status: 'ok', db: 'up' });
  } catch {
    res.status(503).json({ status: 'error', db: 'down' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
