export interface LocationInfo {
  name: string;
  region: string;
  country: string;
  lat: number;
  lon: number;
  localTime: string;
}

export interface CurrentWeather {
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

export interface ForecastDay {
  date: string;
  dayName: string;
  icon: string;
  condition: string;
  maxTempC: number;
  minTempC: number;
  chanceOfRain: number;
  totalPrecipitationMm: number;
}

export interface SunInfo {
  sunrise: string;
  sunset: string;
}

export interface WeatherResponse {
  location: LocationInfo;
  current: CurrentWeather;
  forecast: ForecastDay[];
  sun: SunInfo;
}
