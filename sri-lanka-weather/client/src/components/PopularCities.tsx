import React from 'react';
import { MapPin } from 'lucide-react';

interface PopularCitiesProps {
  currentCity: string;
  onSelectCity: (city: string) => void;
  disabled?: boolean;
}

const POPULAR_CITIES = [
  'Colombo',
  'Kandy',
  'Galle',
  'Jaffna',
  'Trincomalee',
  'Anuradhapura',
  'Negombo',
  'Nuwara Eliya'
];

export const PopularCities: React.FC<PopularCitiesProps> = ({
  currentCity,
  onSelectCity,
  disabled = false
}) => {
  return (
    <div className="w-full space-y-2.5">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
        <MapPin className="w-3.5 h-3.5 text-cyan-400" />
        <span>Popular Sri Lankan Cities</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {POPULAR_CITIES.map((city) => {
          const isActive = currentCity.toLowerCase() === city.toLowerCase();

          return (
            <button
              key={city}
              onClick={() => onSelectCity(city)}
              disabled={disabled}
              className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 border flex items-center gap-1.5 ${
                isActive
                  ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/50 shadow-md shadow-cyan-950/40 ring-1 ring-cyan-500/30 font-semibold'
                  : 'bg-slate-900/60 text-slate-300 border-slate-800 hover:bg-slate-800 hover:border-slate-700 hover:text-white'
              }`}
            >
              <span>{city}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
