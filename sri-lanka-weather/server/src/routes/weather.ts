import { Router, Request, Response, NextFunction } from 'express';
import { fetchWeatherForCity } from '../services/weatherService';
import { AppError } from '../utils/errors';

const router = Router();

router.get('/weather', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const city = req.query.city as string;

    if (!city || city.trim() === '') {
      throw new AppError('City query parameter is required.', 400);
    }

    const weatherData = await fetchWeatherForCity(city);
    res.status(200).json(weatherData);
  } catch (error) {
    next(error);
  }
});

export default router;
