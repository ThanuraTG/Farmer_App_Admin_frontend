import { Router, Request, Response, NextFunction } from 'express';
import { fetchWeatherForCity } from '../services/weatherService';
import { AppError } from '../utils/errors';

const router = Router();

const monitoredLocations = [
  'Colombo',
  'Kandy',
  'Galle',
  'Jaffna',
  'Trincomalee',
  'Anuradhapura',
  'Negombo',
  'Nuwara Eliya',
  'Batticaloa',
  'Matara'
];

router.get('/weather/all', async (_req: Request, res: Response, next: NextFunction) => {
  try {
    // A failed provider lookup for one city should not hide all other locations.
    const results = await Promise.allSettled(
      monitoredLocations.map((city) => fetchWeatherForCity(city))
    );

    const weatherByLocation = results
      .filter((result): result is PromiseFulfilledResult<Awaited<ReturnType<typeof fetchWeatherForCity>>> =>
        result.status === 'fulfilled'
      )
      .map((result) => result.value);

    if (weatherByLocation.length === 0) {
      throw new AppError('Unable to load weather information for the monitored locations.', 503);
    }

    res.status(200).json(weatherByLocation);
  } catch (error) {
    next(error);
  }
});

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
