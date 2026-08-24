import React from 'react';
import { ExternalLink, Heart } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/80 mt-16 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
        
        <div>
          <p className="font-medium text-slate-300">
            Sri Lanka Weather Dashboard © {new Date().getFullYear()}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Designed for precise live weather monitoring across Sri Lanka.
          </p>
        </div>

        <div className="flex items-center gap-2 bg-slate-900/80 px-3 py-2 rounded-xl border border-slate-800">
          <span>Weather data provided by</span>
          <a
            href="https://www.weatherapi.com/"
            target="_blank"
            rel="noopener noreferrer"
            title="Free Weather API"
            className="text-cyan-400 font-semibold hover:underline inline-flex items-center gap-1"
          >
            <span>WeatherAPI.com</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </div>

      </div>
    </footer>
  );
};
