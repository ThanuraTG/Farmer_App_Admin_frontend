import axios from 'axios';
import { WeatherResponse } from '../types/weather';

const LAST_SEARCHED_KEY = 'sl_weather_last_city';
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutes cache

interface CacheItem {
  data: WeatherResponse;
  timestamp: number;
}

const memoryCache = new Map<string, CacheItem>();

export const getLastSearchedCity = (): string => {
  try {
    const saved = localStorage.getItem(LAST_SEARCHED_KEY);
    if (saved && saved.trim() !== '') {
      return saved.trim();
    }
  } catch (err) {
    console.warn('Unable to access localStorage', err);
  }
  return 'Colombo';
};

export const saveLastSearchedCity = (city: string): void => {
  try {
    localStorage.setItem(LAST_SEARCHED_KEY, city);
  } catch (err) {
    console.warn('Unable to save to localStorage', err);
  }
};

export const getWeather = async (city: string): Promise<WeatherResponse> => {
  const normalizedCity = city.trim().toLowerCase();
  const now = Date.now();

  // Check in-memory cache
  const cached = memoryCache.get(normalizedCity);
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data;
  }

  try {
    const response = await axios.get<WeatherResponse>('/api/weather', {
      params: { city }
    });

    const data = response.data;
    memoryCache.set(normalizedCity, { data, timestamp: now });
    saveLastSearchedCity(city);

    return data;
  } catch (error: any) {
    if (error.response?.data?.error) {
      throw new Error(error.response.data.error);
    }
    throw new Error('Unable to connect to weather service. Please check your internet connection.');
  }
};
