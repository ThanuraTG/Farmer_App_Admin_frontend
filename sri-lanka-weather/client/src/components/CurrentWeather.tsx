import React, { useState } from 'react';
import { LocationInfo, CurrentWeather as CurrentWeatherType } from '../types/weather';
import { MapPin, Calendar, Sun, CloudRain, Cloud, CloudSun } from 'lucide-react';

interface CurrentWeatherProps {
  location: LocationInfo;
  current: CurrentWeatherType;
}

export const CurrentWeather: React.FC<CurrentWeatherProps> = ({ location, current }) => {
  const [imageError, setImageError] = useState(false);

  // Fallback weather icon selector if image fails
  const renderFallbackIcon = () => {
    const cond = current.condition.toLowerCase();
    if (cond.includes('rain') || cond.includes('drizzle')) {
      return <CloudRain className="w-16 h-16 text-cyan-400 animate-pulse" />;
    }
    if (cond.includes('cloud')) {
      return <Cloud className="w-16 h-16 text-slate-300" />;
    }
    if (cond.includes('clear') || cond.includes('sun')) {
      return <Sun className="w-16 h-16 text-amber-400 animate-spin-slow" />;
    }
    return <CloudSun className="w-16 h-16 text-cyan-300" />;
  };

  return (
    <div className="glass-card glass-card-hover p-6 sm:p-8 bg-gradient-to-br from-slate-900/90 via-slate-900/70 to-slate-950/90 relative overflow-hidden">
      {/* Subtle Background Glow */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
        
        {/* Left Column: Location & Main Info */}
        <div className="space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800/80 border border-slate-700/60 text-xs font-medium text-slate-300">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span>{location.name}, {location.region !== location.name ? `${location.region}, ` : ''}{location.country}</span>
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-6xl sm:text-7xl font-extrabold tracking-tight bg-gradient-to-br from-white via-slate-100 to-slate-300 bg-clip-text text-transparent">
              {current.temperatureC}°<span className="text-4xl sm:text-5xl font-semibold text-slate-400">C</span>
            </span>
          </div>

          <div className="space-y-1">
            <p className="text-lg sm:text-xl font-semibold text-slate-200 capitalize">
              {current.condition}
            </p>
            <p className="text-xs sm:text-sm text-slate-400 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <span>Local time: {location.localTime}</span>
            </p>
          </div>
        </div>

        {/* Right Column: Prominent Weather Icon & Status */}
        <div className="flex flex-col items-center md:items-end justify-center">
          <div className="p-4 rounded-2xl bg-slate-800/40 border border-slate-700/40 backdrop-blur-sm flex items-center justify-center min-w-[120px] min-h-[120px]">
            {current.icon && !imageError ? (
              <img
                src={current.icon}
                alt={current.condition}
                onError={() => setImageError(true)}
                className="w-24 h-24 sm:w-28 sm:h-28 object-contain filter drop-shadow-[0_8px_16px_rgba(6,182,212,0.3)] transition-transform hover:scale-110"
              />
            ) : (
              renderFallbackIcon()
            )}
          </div>
          <div className="mt-2 text-center md:text-right">
            <span className="text-xs text-slate-400">
              Feels like <strong className="text-slate-200 font-semibold">{current.feelsLikeC}°C</strong>
            </span>
          </div>
        </div>

      </div>
    </div>
  );
};
