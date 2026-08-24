import React, { useState, useEffect, useCallback } from 'react';
import { WeatherResponse } from '../types/weather';
import { getWeather, getLastSearchedCity } from '../services/weatherApi';
import { SearchBar } from '../components/SearchBar';
import { PopularCities } from '../components/PopularCities';
import { CurrentWeather } from '../components/CurrentWeather';
import { WeatherMetrics } from '../components/WeatherMetrics';
import { Forecast } from '../components/Forecast';
import { SunriseSunset } from '../components/SunriseSunset';
import { LoadingSkeleton } from '../components/LoadingSkeleton';
import { ErrorMessage } from '../components/ErrorMessage';

export const Home: React.FC = () => {
  const [city, setCity] = useState<string>(() => getLastSearchedCity());
  const [weatherData, setWeatherData] = useState<WeatherResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchWeatherData = useCallback(async (targetCity: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await getWeather(targetCity);
      setWeatherData(data);
      setCity(targetCity);
    } catch (err: any) {
      console.error('Failed to load weather data:', err);
      setError(err.message || 'Unable to load weather information. Please check the city name and try again.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWeatherData(city);
  }, []);

  const handleSearch = (searchCity: string) => {
    fetchWeatherData(searchCity);
  };

  const handleSelectPopularCity = (popularCity: string) => {
    fetchWeatherData(popularCity);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      
      {/* Top Bar: Search & Quick Select */}
      <section className="space-y-4 max-w-4xl mx-auto">
        <SearchBar onSearch={handleSearch} isLoading={isLoading} />
        <PopularCities
          currentCity={weatherData?.location.name || city}
          onSelectCity={handleSelectPopularCity}
          disabled={isLoading}
        />
      </section>

      {/* Main Content Area */}
      <section className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
        {isLoading ? (
          <LoadingSkeleton />
        ) : error ? (
          <ErrorMessage message={error} onRetry={() => fetchWeatherData(city)} />
        ) : weatherData ? (
          <>
            {/* Prominent Current Weather Card */}
            <CurrentWeather location={weatherData.location} current={weatherData.current} />

            {/* Weather Metrics & Sunrise/Sunset Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <div className="lg:col-span-3">
                <WeatherMetrics current={weatherData.current} />
              </div>
              <div className="lg:col-span-1">
                <SunriseSunset sun={weatherData.sun} />
              </div>
            </div>

            {/* 7-Day Forecast */}
            <Forecast forecast={weatherData.forecast} />
          </>
        ) : null}
      </section>

    </div>
  );
};
