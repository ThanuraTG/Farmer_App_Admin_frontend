import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import weatherRouter from './routes/weather';
import { AppError } from './utils/errors';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable CORS
app.use(cors());
app.use(express.json());

// Routes
app.use('/api', weatherRouter);

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
  res.status(200).json({ status: 'ok', service: 'Sri Lanka Weather API Proxy' });
});

// Global Error Handler
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Server side logging only
  console.error(`[Error] ${statusCode} - ${err.stack || message}`);

  res.status(statusCode).json({
    error: message,
    status: statusCode
  });
});

app.listen(PORT, () => {
  console.log(`Sri Lanka Weather Backend API listening on port ${PORT}`);
});
