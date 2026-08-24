import axios from 'axios';
import { AppError } from '../utils/errors';

export interface NormalizedLocation {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  localTime: string;
}

export interface NormalizedCurrentWeather {
  temperatureC: number;
  feelsLikeC: number;
  condition: string;
  icon: string;
  humidity: number;
  windKph: number;
  windDirection: string;
  pressureMb: number;
  visibilityKm: number;
  uv: number;
  precipitationMm: number;
}

export interface NormalizedForecastDay {
  date: string;
  dayName: string;
  icon: string;
  condition: string;
  maxTempC: number;
  minTempC: number;
  chanceOfRain: number;
  totalPrecipitationMm: number;
}

export interface NormalizedSunInfo {
  sunrise: string;
  sunset: string;
}

export interface NormalizedWeatherResponse {
  location: NormalizedLocation;
  current: NormalizedCurrentWeather;
  forecast: NormalizedForecastDay[];
  sun: NormalizedSunInfo;
}

function formatIconUrl(url: string | undefined): string {
  if (!url) return '';
  if (url.startsWith('//')) {
    return `https:${url}`;
  }
  return url;
}

function getDayName(dateStr: string): string {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long' });
}

export const fetchWeatherForCity = async (city: string): Promise<NormalizedWeatherResponse> => {
  const apiKey = process.env.WEATHER_API_KEY;

  if (!apiKey || apiKey.trim() === '') {
    throw new AppError('Weather service is not configured.', 500);
  }

  const cleanCity = city.trim();
  if (!cleanCity) {
    throw new AppError('City name is required.', 400);
  }

  // Prefer Sri Lanka location search if not already explicitly specified
  let searchQuery = cleanCity;
  if (!cleanCity.toLowerCase().includes('sri lanka')) {
    searchQuery = `${cleanCity}, Sri Lanka`;
  }

  try {
    const url = 'https://api.weatherapi.com/v1/forecast.json';
    const response = await axios.get(url, {
      params: {
        key: apiKey,
        q: searchQuery,
        days: 7,
        aqi: 'no',
        alerts: 'yes'
      },
      timeout: 10000
    });

    const data = response.data;

    if (!data || !data.location || !data.current || !data.forecast) {
      throw new AppError('Invalid response structure received from weather provider.', 502);
    }

    const forecastDays: NormalizedForecastDay[] = (data.forecast.forecastday || []).map((item: any) => ({
      date: item.date,
      dayName: getDayName(item.date),
      icon: formatIconUrl(item.day?.condition?.icon),
      condition: item.day?.condition?.text || 'Unknown',
      maxTempC: Math.round(item.day?.maxtemp_c ?? 0),
      minTempC: Math.round(item.day?.mintemp_c ?? 0),
      chanceOfRain: item.day?.daily_chance_of_rain ?? 0,
      totalPrecipitationMm: item.day?.totalprecip_mm ?? 0
    }));

    const firstAstro = data.forecast.forecastday?.[0]?.astro || {};

    const normalized: NormalizedWeatherResponse = {
      location: {
        name: data.location.name,
        region: data.location.region || 'Sri Lanka',
        country: data.location.country || 'Sri Lanka',
        lat: data.location.lat,
        lon: data.location.lon,
        localTime: data.location.localtime
      },
      current: {
        temperatureC: Math.round(data.current.temp_c ?? 0),
        feelsLikeC: Math.round(data.current.feelslike_c ?? 0),
        condition: data.current.condition?.text || 'Unknown',
        icon: formatIconUrl(data.current.condition?.icon),
        humidity: data.current.humidity ?? 0,
        windKph: Math.round(data.current.wind_kph ?? 0),
        windDirection: data.current.wind_dir || 'N/A',
        pressureMb: data.current.pressure_mb ?? 0,
        visibilityKm: data.current.vis_km ?? 0,
        uv: data.current.uv ?? 0,
        precipitationMm: data.current.precip_mm ?? 0
      },
      forecast: forecastDays,
      sun: {
        sunrise: firstAstro.sunrise || '06:00 AM',
        sunset: firstAstro.sunset || '06:15 PM'
      }
    };

    return normalized;
  } catch (error: any) {
    if (error instanceof AppError) {
      throw error;
    }

    if (error.response) {
      const status = error.response.status;
      const apiErrorMsg = error.response.data?.error?.message;

      if (status === 400 || status === 404) {
        throw new AppError("Sorry, we couldn't find weather information for that location.", 404);
      }
      if (status === 401 || status === 403) {
        // Hide API key errors from client
        throw new AppError('Weather service is currently unavailable. Please check server configuration.', 500);
      }

      throw new AppError(apiErrorMsg || 'Failed to fetch weather data.', status);
    }

    if (error.code === 'ECONNABORTED') {
      throw new AppError('Weather service request timed out. Please try again.', 540);
    }

    throw new AppError('Unable to connect to weather service. Please check your connection.', 503);
  }
};
