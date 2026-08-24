import React, { useState } from 'react';
import { ForecastDay } from '../types/weather';
import { CloudRain, Sun, Cloud, CloudSun } from 'lucide-react';

interface ForecastCardProps {
  day: ForecastDay;
  isToday?: boolean;
}

export const ForecastCard: React.FC<ForecastCardProps> = ({ day, isToday = false }) => {
  const [imageError, setImageError] = useState(false);

  const renderFallbackIcon = () => {
    const cond = day.condition.toLowerCase();
    if (cond.includes('rain') || cond.includes('drizzle')) {
      return <CloudRain className="w-8 h-8 text-cyan-400" />;
    }
    if (cond.includes('cloud')) {
      return <Cloud className="w-8 h-8 text-slate-300" />;
    }
    if (cond.includes('clear') || cond.includes('sun')) {
      return <Sun className="w-8 h-8 text-amber-400" />;
    }
    return <CloudSun className="w-8 h-8 text-cyan-300" />;
  };

  return (
    <div
      className={`glass-card glass-card-hover p-4 flex flex-col justify-between min-w-[150px] sm:min-w-0 ${
        isToday ? 'border-cyan-500/40 bg-slate-900/90 ring-1 ring-cyan-500/20' : ''
      }`}
    >
      {/* Day header */}
      <div className="text-center pb-2 border-b border-slate-800/60">
        <span className={`text-sm font-bold block ${isToday ? 'text-cyan-400' : 'text-slate-200'}`}>
          {isToday ? 'Today' : day.dayName}
        </span>
        <span className="text-[11px] text-slate-400 block font-medium">
          {day.date}
        </span>
      </div>

      {/* Weather Icon & Condition */}
      <div className="flex flex-col items-center justify-center my-3 text-center">
        <div className="w-12 h-12 flex items-center justify-center mb-1">
          {day.icon && !imageError ? (
            <img
              src={day.icon}
              alt={day.condition}
              onError={() => setImageError(true)}
              className="w-10 h-10 object-contain drop-shadow"
            />
          ) : (
            renderFallbackIcon()
          )}
        </div>
        <span className="text-xs text-slate-300 font-medium line-clamp-2 h-8 flex items-center justify-center">
          {day.condition}
        </span>
      </div>

      {/* Temperature Max / Min */}
      <div className="flex items-center justify-between text-xs py-1.5 px-2 bg-slate-950/40 rounded-xl mb-2">
        <span className="font-bold text-slate-100">{day.maxTempC}°</span>
        <span className="text-slate-500">/</span>
        <span className="font-semibold text-slate-400">{day.minTempC}°</span>
      </div>

      {/* Chance of Rain */}
      <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-800/40">
        <span className="flex items-center gap-1 text-cyan-400">
          <CloudRain className="w-3 h-3" />
          <span>{day.chanceOfRain}%</span>
        </span>
        <span>{day.totalPrecipitationMm}mm</span>
      </div>
    </div>
  );
};
