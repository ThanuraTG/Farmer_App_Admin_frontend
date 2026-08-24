import React from 'react';
import { ForecastDay } from '../types/weather';
import { ForecastCard } from './ForecastCard';
import { CalendarDays } from 'lucide-react';

interface ForecastProps {
  forecast: ForecastDay[];
}

export const Forecast: React.FC<ForecastProps> = ({ forecast }) => {
  if (!forecast || forecast.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-sm font-bold text-slate-200 uppercase tracking-wider">
        <CalendarDays className="w-4 h-4 text-cyan-400" />
        <span>7-Day Weather Forecast</span>
      </div>

      {/* Horizontal scroll container on mobile, grid on desktop */}
      <div className="flex overflow-x-auto gap-3 pb-3 pt-1 custom-scrollbar sm:grid sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 sm:overflow-x-visible">
        {forecast.map((day, index) => (
          <ForecastCard key={day.date} day={day} isToday={index === 0} />
        ))}
      </div>
    </div>
  );
};
