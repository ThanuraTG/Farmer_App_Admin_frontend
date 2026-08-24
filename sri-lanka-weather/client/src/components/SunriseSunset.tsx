import React from 'react';
import { SunInfo } from '../types/weather';
import { Sunrise, Sunset } from 'lucide-react';

interface SunriseSunsetProps {
  sun: SunInfo;
}

export const SunriseSunset: React.FC<SunriseSunsetProps> = ({ sun }) => {
  return (
    <div className="glass-card p-5 space-y-4">
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
        <span>Sun & Daylight</span>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Sunrise */}
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
          <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400">
            <Sunrise className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Sunrise</span>
            <span className="text-base sm:text-lg font-bold text-slate-100">{sun.sunrise}</span>
          </div>
        </div>

        {/* Sunset */}
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-950/40 border border-slate-800/60">
          <div className="p-2.5 rounded-lg bg-orange-500/10 border border-orange-500/20 text-orange-400">
            <Sunset className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 block font-medium">Sunset</span>
            <span className="text-base sm:text-lg font-bold text-slate-100">{sun.sunset}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
