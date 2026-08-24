import React from 'react';
import { CurrentWeather } from '../types/weather';
import { Thermometer, Droplets, Wind, Gauge, Eye, Sun, CloudRain } from 'lucide-react';

interface WeatherMetricsProps {
  current: CurrentWeather;
}

export const WeatherMetrics: React.FC<WeatherMetricsProps> = ({ current }) => {
  const metrics = [
    {
      title: 'Feels Like',
      value: `${current.feelsLikeC}°C`,
      subtitle: current.feelsLikeC > current.temperatureC ? 'Warmer than actual' : 'Cooler or equal',
      icon: Thermometer,
      color: 'text-amber-400',
      bgColor: 'bg-amber-500/10 border-amber-500/20'
    },
    {
      title: 'Humidity',
      value: `${current.humidity}%`,
      subtitle: current.humidity > 70 ? 'High humidity' : 'Moderate humidity',
      icon: Droplets,
      color: 'text-cyan-400',
      bgColor: 'bg-cyan-500/10 border-cyan-500/20'
    },
    {
      title: 'Wind',
      value: `${current.windKph} km/h`,
      subtitle: `Direction: ${current.windDirection}`,
      icon: Wind,
      color: 'text-emerald-400',
      bgColor: 'bg-emerald-500/10 border-emerald-500/20'
    },
    {
      title: 'Pressure',
      value: `${current.pressureMb} mb`,
      subtitle: 'Atmospheric pressure',
      icon: Gauge,
      color: 'text-indigo-400',
      bgColor: 'bg-indigo-500/10 border-indigo-500/20'
    },
    {
      title: 'Visibility',
      value: `${current.visibilityKm} km`,
      subtitle: current.visibilityKm >= 10 ? 'Clear visibility' : 'Reduced visibility',
      icon: Eye,
      color: 'text-sky-400',
      bgColor: 'bg-sky-500/10 border-sky-500/20'
    },
    {
      title: 'UV Index',
      value: `${current.uv}`,
      subtitle: current.uv >= 8 ? 'Very High UV' : current.uv >= 6 ? 'High UV' : 'Moderate UV',
      icon: Sun,
      color: 'text-orange-400',
      bgColor: 'bg-orange-500/10 border-orange-500/20'
    },
    {
      title: 'Rainfall',
      value: `${current.precipitationMm} mm`,
      subtitle: 'Precipitation',
      icon: CloudRain,
      color: 'text-blue-400',
      bgColor: 'bg-blue-500/10 border-blue-500/20'
    }
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
      {metrics.map((item) => {
        const IconComponent = item.icon;
        return (
          <div
            key={item.title}
            className="glass-card glass-card-hover p-4 sm:p-5 flex flex-col justify-between"
          >
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                {item.title}
              </span>
              <div className={`p-2 rounded-xl border ${item.bgColor}`}>
                <IconComponent className={`w-4 h-4 ${item.color}`} />
              </div>
            </div>

            <div>
              <div className="text-xl sm:text-2xl font-bold text-slate-100">
                {item.value}
              </div>
              <p className="text-[11px] sm:text-xs text-slate-400 mt-1 truncate">
                {item.subtitle}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
};
