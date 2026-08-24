import React from 'react';
import { ExternalLink, ShieldCheck, Server, Globe2, CloudSun } from 'lucide-react';

export const About: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-8 py-4">
      
      {/* Hero Header */}
      <div className="glass-card p-8 text-center space-y-4 relative overflow-hidden">
        <div className="w-16 h-16 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mx-auto shadow-xl">
          <CloudSun className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100">About Sri Lanka Weather</h1>
        <p className="text-slate-400 max-w-xl mx-auto text-sm sm:text-base">
          A modern, responsive full-stack weather application providing live meteorological data for cities and districts across Sri Lanka.
        </p>
      </div>

      {/* WeatherAPI Attribution Card */}
      <div className="glass-card p-6 sm:p-8 space-y-4 border-cyan-500/30">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <Globe2 className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-100">Weather API Integration</h2>
            <p className="text-xs text-slate-400">Powered by WeatherAPI.com</p>
          </div>
        </div>
        <p className="text-slate-300 text-sm leading-relaxed">
          All weather measurements, current conditions, 7-day forecast data, precipitation probabilities, and astronomical data (sunrise & sunset) displayed in this application are retrieved live from <a href="https://www.weatherapi.com/" target="_blank" rel="noopener noreferrer" className="text-cyan-400 hover:underline inline-flex items-center gap-1 font-semibold">WeatherAPI.com <ExternalLink className="w-3 h-3" /></a>.
        </p>
      </div>

      {/* Security & Features Architecture */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Backend Proxy & Security</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            The frontend never communicates directly with third-party weather endpoints. An Express API server proxies requests securely, normalizing responses and preventing API key exposure.
          </p>
        </div>

        <div className="glass-card p-6 space-y-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <Server className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-100">Performance & Caching</h3>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
            Includes in-memory TTL caching on the client service to eliminate duplicate network requests and persist search history seamlessly across user sessions.
          </p>
        </div>

      </div>

    </div>
  );
};
