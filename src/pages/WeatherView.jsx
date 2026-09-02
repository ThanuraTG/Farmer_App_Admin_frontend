import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Wind, 
  Droplets, 
  Eye, 
  Gauge, 
  Sun, 
  Sunrise, 
  Sunset, 
  CloudRain, 
  Compass, 
  RefreshCw, 
  Sprout, 
  ExternalLink,
  Sparkles,
  AlertCircle,
  Thermometer,
  ShieldCheck,
  Building2
} from 'lucide-react';
import API from '../api/axios';
import { SRI_LANKA_LOCATIONS } from '../data/sriLankaLocations';

const WeatherView = () => {
  const [searchCity, setSearchCity] = useState('');
  const [activeCity, setActiveCity] = useState('Colombo');
  const [weatherData, setWeatherData] = useState(null);
  const [allDivisionsWeather, setAllDivisionsWeather] = useState([]);
  const [loading, setLoading] = useState(false);
  const [allLoading, setAllLoading] = useState(false);
  const [error, setError] = useState(null);
  const [divisionsSearchTerm, setDivisionsSearchTerm] = useState('');
  const [selectedProvince, setSelectedProvince] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedDivision, setSelectedDivision] = useState('');

  // Initial load: Fetch weather for default city (Colombo) and all divisions
  useEffect(() => {
    fetchWeather(activeCity);
    fetchAllDivisionsWeather();
  }, []);

  const fetchWeather = async (cityQuery) => {
    if (!cityQuery || cityQuery.trim() === '') return;
    setLoading(true);
    setError(null);
    try {
      const res = await API.get('/weather', { params: { city: cityQuery } });
      setWeatherData(res.data);
      setActiveCity(res.data.location?.name || cityQuery);
    } catch (err) {
      console.error('Error fetching weather:', err);
      const errMsg = err.response?.data?.message || 'Unable to load weather information. Please check the city name and try again.';
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const fetchAllDivisionsWeather = async () => {
    setAllLoading(true);
    try {
      const res = await API.get('/weather/all');
      setAllDivisionsWeather(res.data);
    } catch (err) {
      console.error('Error fetching all divisions weather:', err);
    } finally {
      setAllLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchCity.trim()) {
      fetchWeather(searchCity.trim());
    }
  };

  const handleDivisionSelect = (cityName) => {
    setSearchCity('');
    setActiveCity(cityName);
    fetchWeather(cityName);
  };

  const handleProvinceChange = (event) => {
    setSelectedProvince(event.target.value);
    setSelectedDistrict('');
    setSelectedDivision('');
  };

  const handleDistrictChange = (event) => {
    setSelectedDistrict(event.target.value);
    setSelectedDivision('');
  };

  const handleDivisionChange = (event) => {
    const division = event.target.value;
    setSelectedDivision(division);
    if (division) handleDivisionSelect(division);
  };

  const districts = selectedProvince ? Object.keys(SRI_LANKA_LOCATIONS[selectedProvince]) : [];
  const divisions = selectedProvince && selectedDistrict
    ? SRI_LANKA_LOCATIONS[selectedProvince][selectedDistrict]
    : [];

  const filteredDivisions = allDivisionsWeather.filter(item => {
    const name = item.location?.name || item.division?.name || '';
    const region = item.location?.region || item.division?.province || '';
    const term = divisionsSearchTerm.toLowerCase();
    return name.toLowerCase().includes(term) || region.toLowerCase().includes(term);
  });

  return (
    <div className="space-y-6 text-slate-100 bg-[#181920]">
      {/* Header Banner */}
      <div className="p-6 bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xl">🇱🇰</span>
            <span className="text-xs font-black uppercase tracking-wider text-emerald-400 bg-emerald-500/15 px-3 py-1 rounded-full border border-emerald-500/30">
              Live Sri Lanka Weather
            </span>
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">
            Sri Lanka Weather Dashboard
          </h2>
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            Live atmospheric telemetry, 7-day forecast, and agricultural insights powered by WeatherAPI.com
          </p>
        </div>

        {/* Search Bar Component */}
        <form onSubmit={handleSearchSubmit} className="flex items-center gap-2 max-w-md w-full">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search city in Sri Lanka... (e.g. Nuwara Eliya)"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              className="w-full pl-11 pr-4 py-2.5 bg-[#1c1d25] border border-slate-800 rounded-2xl text-xs font-semibold text-slate-100 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36] placeholder:text-slate-500"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 rounded-2xl text-xs font-black transition-all shadow-[4px_4px_12px_rgba(16,185,129,0.35)] active:scale-95 disabled:opacity-50 shrink-0"
          >
            Search
          </button>
        </form>
      </div>

      {/* Location-aware weather selector */}
      <div className="p-4 bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl">
        <div className="flex flex-col xl:flex-row xl:items-center gap-3">
          <div className="text-xs font-black text-slate-400 uppercase tracking-wider shrink-0 flex items-center gap-1.5">
            <Building2 size={14} className="text-emerald-400" />
            Location selector
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Province
              <select
                value={selectedProvince}
                onChange={handleProvinceChange}
                className="mt-1.5 w-full appearance-none rounded-xl bg-[#1c1d25] border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-100 outline-none focus:border-emerald-400"
              >
                <option value="">Select province</option>
                {Object.keys(SRI_LANKA_LOCATIONS).map((province) => (
                  <option key={province} value={province}>{province} Province</option>
                ))}
              </select>
            </label>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              District
              <select
                value={selectedDistrict}
                onChange={handleDistrictChange}
                disabled={!selectedProvince}
                className="mt-1.5 w-full appearance-none rounded-xl bg-[#1c1d25] border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-100 outline-none focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <option value="">Select district</option>
                {districts.map((district) => (
                  <option key={district} value={district}>{district} District</option>
                ))}
              </select>
            </label>
            <label className="text-[10px] font-black uppercase tracking-wider text-slate-500">
              Division
              <select
                value={selectedDivision}
                onChange={handleDivisionChange}
                disabled={!selectedDistrict}
                className="mt-1.5 w-full appearance-none rounded-xl bg-[#1c1d25] border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-100 outline-none focus:border-emerald-400 disabled:cursor-not-allowed disabled:opacity-45"
              >
                <option value="">Select division</option>
                {divisions.map((division) => (
                  <option key={division} value={division}>{division}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </div>

      {/* Error Message Alert */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl flex items-center justify-between gap-3 text-rose-700 text-xs font-bold">
          <div className="flex items-center gap-2">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error}</span>
          </div>
          <button onClick={() => fetchWeather('Colombo')} className="underline hover:text-rose-900 shrink-0">
            Reset to Colombo
          </button>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-8 bg-gray-100 rounded-3xl animate-pulse h-80 flex flex-col justify-between" />
          <div className="p-6 bg-gray-100 rounded-3xl animate-pulse h-80" />
        </div>
      ) : weatherData ? (
        <>
          {/* Main Weather Display & Advisory Section */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Prominent Main Current Weather Card */}
            <div className="lg:col-span-2 p-8 rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-700 to-indigo-900 text-white shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[340px]">
              {/* Background Glass Orbs */}
              <div className="absolute -right-10 -bottom-10 w-72 h-72 bg-white/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute right-20 top-0 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />

              {/* Header inside Card */}
              <div className="flex items-center justify-between z-10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold uppercase tracking-widest text-white/80">LIVE WEATHER TELEMETRY</span>
                    <span className="text-[10px] bg-white/20 backdrop-blur-md text-white font-black px-2.5 py-0.5 rounded-full">
                      WeatherAPI.com
                    </span>
                  </div>
                  <h3 className="text-3xl font-black tracking-tight text-white flex items-center gap-2">
                    <MapPin size={24} className="text-emerald-300" />
                    {weatherData.location?.name}, {weatherData.location?.country || 'Sri Lanka'}
                  </h3>
                  <p className="text-xs font-semibold text-white/80 flex items-center gap-2 mt-1">
                    <Compass size={12} /> {weatherData.location?.region}
                    <span className="text-white/60">• Local time: {weatherData.location?.localTime || new Date().toLocaleTimeString()}</span>
                  </p>
                </div>

                <div className="flex flex-col items-end">
                  {(weatherData.condition?.icon || weatherData.current?.icon) ? (
                    <img 
                      src={weatherData.condition?.icon || weatherData.current?.icon} 
                      alt={typeof weatherData.condition === 'object' ? weatherData.condition.text : (weatherData.condition || 'Weather')} 
                      className="w-16 h-16 drop-shadow-md"
                    />
                  ) : (
                    <Sun size={48} className="text-amber-300 animate-spin-slow" />
                  )}
                  <span className="text-sm font-extrabold capitalize tracking-wide text-white/95 mt-1">
                    {typeof weatherData.condition === 'object' ? weatherData.condition.text : (typeof weatherData.current?.condition === 'object' ? weatherData.current.condition.text : (weatherData.condition || 'Sunny'))}
                  </span>
                </div>
              </div>

              {/* Main Temperature & Feels-Like */}
              <div className="my-6 flex items-baseline gap-6 z-10">
                <span className="text-6xl font-black tracking-tight drop-shadow-md">
                  {weatherData.temp_c ?? weatherData.current?.temp_c ?? weatherData.current?.temperatureC ?? 28}°C
                </span>
                <div className="space-y-1">
                  <span className="text-xs font-extrabold text-amber-200 block bg-white/10 px-3 py-1 rounded-xl backdrop-blur-md">
                    Feels like {weatherData.feelslike_c ?? weatherData.current?.feelslike_c ?? weatherData.current?.feelsLikeC ?? 28}°C
                  </span>
                  <span className="text-[11px] text-white/70 block">
                    Cloud Cover: <strong className="text-white">{weatherData.cloud ?? weatherData.current?.cloud ?? 20}%</strong> • UV: <strong className="text-white">{weatherData.uv ?? weatherData.current?.uv ?? 5}</strong>
                  </span>
                </div>
              </div>

              {/* Bottom 11 Telemetry Fields Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10 z-10">
                {/* 1. temp_c */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Thermometer size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">temp_c</span>
                    <span className="text-sm font-black text-white">{weatherData.temp_c ?? weatherData.current?.temp_c ?? 28}°C</span>
                  </div>
                </div>

                {/* 2. condition */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    {weatherData.condition?.icon || weatherData.current?.condition?.icon ? (
                      <img 
                        src={weatherData.condition?.icon || weatherData.current?.condition?.icon} 
                        alt="condition" 
                        className="w-5 h-5"
                      />
                    ) : (
                      <Sun size={16} />
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">condition</span>
                    <span className="text-xs font-black text-white truncate max-w-[90px] block">
                      {weatherData.condition?.text || weatherData.current?.condition?.text || weatherData.current?.condition || 'Sunny'}
                    </span>
                  </div>
                </div>

                {/* 3. humidity */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Droplets size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">humidity</span>
                    <span className="text-sm font-black text-white">{weatherData.humidity ?? weatherData.current?.humidity}%</span>
                  </div>
                </div>

                {/* 4. chance_of_rain */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <CloudRain size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">chance_of_rain</span>
                    <span className="text-sm font-black text-white">{weatherData.chance_of_rain ?? weatherData.current?.chance_of_rain ?? 0}%</span>
                  </div>
                </div>

                {/* 5. wind_kph */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Wind size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">wind_kph</span>
                    <span className="text-sm font-black text-white">{weatherData.wind_kph ?? weatherData.current?.wind_kph ?? 12} km/h</span>
                  </div>
                </div>

                {/* 6. feelslike_c */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Thermometer size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">feelslike_c</span>
                    <span className="text-sm font-black text-white">{weatherData.feelslike_c ?? weatherData.current?.feelslike_c ?? 28}°C</span>
                  </div>
                </div>

                {/* 7. precip_mm */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <CloudRain size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">precip_mm</span>
                    <span className="text-sm font-black text-white">{weatherData.precip_mm ?? weatherData.current?.precip_mm ?? 0} mm</span>
                  </div>
                </div>

                {/* 8. cloud */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Eye size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">cloud</span>
                    <span className="text-sm font-black text-white">{weatherData.cloud ?? weatherData.current?.cloud ?? 20}%</span>
                  </div>
                </div>

                {/* 9. wind_dir */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Compass size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">wind_dir</span>
                    <span className="text-sm font-black text-white">{weatherData.wind_dir ?? weatherData.current?.wind_dir ?? 'N'}</span>
                  </div>
                </div>

                {/* 10. gust_kph */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Wind size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">gust_kph</span>
                    <span className="text-sm font-black text-white">{weatherData.gust_kph ?? weatherData.current?.gust_kph ?? 15} km/h</span>
                  </div>
                </div>

                {/* 11. uv */}
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-xl bg-white/10 text-white">
                    <Sun size={16} />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-white/70 block">uv</span>
                    <span className="text-sm font-black text-white">{weatherData.uv ?? weatherData.current?.uv ?? 5}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Side Card: Sunrise / Sunset & Agricultural Recommendation */}
            <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm flex flex-col justify-between space-y-4">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-gray-100 mb-4">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
                      <Sprout size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black uppercase tracking-wider text-gray-800">Agricultural Advisory</h4>
                      <span className="text-[10px] text-gray-400 font-medium">Smart crop decision support</span>
                    </div>
                  </div>
                  <Sparkles size={16} className="text-amber-500" />
                </div>

                <div className="p-4 bg-emerald-50/70 border border-emerald-100 rounded-2xl mb-4">
                  <p className="text-xs font-semibold text-emerald-950 leading-relaxed">
                    "{weatherData.agricultural_recommendation || 'Ideal conditions for crop growth and field maintenance.'}"
                  </p>
                </div>

                {/* Sunrise & Sunset Display */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-amber-50/50 border border-amber-100 rounded-2xl">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                      <Sunrise size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 block uppercase">Sunrise</span>
                      <span className="text-xs font-black text-gray-800">{weatherData.sun?.sunrise || '06:05 AM'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                      <Sunset size={18} />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 block uppercase">Sunset</span>
                      <span className="text-xs font-black text-gray-800">{weatherData.sun?.sunset || '06:20 PM'}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* WeatherAPI Attribution Requirement */}
              <div className="pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-400 font-medium">
                <span>Weather data provided by</span>
                <a 
                  href="https://www.weatherapi.com/" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="text-emerald-600 font-extrabold hover:underline flex items-center gap-1"
                >
                  WeatherAPI.com <ExternalLink size={10} />
                </a>
              </div>
            </div>
          </div>

          {/* 7-Day Forecast Section */}
          {weatherData.forecast && weatherData.forecast.length > 0 && (
            <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <div>
                  <h3 className="text-base font-black text-gray-800 tracking-tight flex items-center gap-2">
                    <CloudRain size={18} className="text-emerald-600" />
                    7-Day Weather Forecast — {weatherData.location?.name}
                  </h3>
                  <p className="text-xs text-gray-400 font-medium">
                    Daily forecast telemetry including temperature bounds and rain probability
                  </p>
                </div>
                <span className="text-[10px] font-extrabold bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full uppercase">
                  7 Days Ahead
                </span>
              </div>

              {/* Forecast Cards Container (Responsive Grid / Mobile Scroll) */}
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 overflow-x-auto no-scrollbar pb-1">
                {weatherData.forecast.map((day, idx) => (
                  <div 
                    key={day.date || idx}
                    className="p-4 bg-gray-50/80 hover:bg-emerald-50/40 border border-gray-100 hover:border-emerald-200 rounded-2xl transition-all duration-200 flex flex-col items-center text-center justify-between space-y-2 min-w-[120px]"
                  >
                    <div>
                      <span className="text-xs font-black text-gray-800 block">{idx === 0 ? 'Today' : day.dayName}</span>
                      <span className="text-[10px] text-gray-400 font-medium block">{day.date}</span>
                    </div>

                    {day.icon ? (
                      <img src={day.icon} alt={day.condition} className="w-12 h-12 my-1" />
                    ) : (
                      <Sun size={28} className="text-amber-500 my-1" />
                    )}

                    <span className="text-[11px] font-bold text-gray-600 leading-tight line-clamp-2 h-7">
                      {day.condition}
                    </span>

                    <div className="w-full pt-2 border-t border-gray-200/60 flex items-center justify-between text-xs">
                      <span className="font-black text-gray-900">{day.maxTempC}°</span>
                      <span className="font-semibold text-gray-400">{day.minTempC}°</span>
                    </div>

                    <div className="text-[10px] font-extrabold text-blue-600 flex items-center gap-1">
                      <CloudRain size={10} /> {day.chanceOfRain}% Rain
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      ) : null}

      {/* Sri Lanka Regional Divisions Grid */}
      <div className="p-6 bg-white border border-gray-100 rounded-3xl shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-gray-100">
          <div>
            <h3 className="text-base font-black text-gray-800 tracking-tight">
              Sri Lanka Regional Divisions Atmospheric Telemetry
            </h3>
            <p className="text-xs text-gray-400 font-medium">
              Comparative live weather conditions across all monitored agricultural divisions in Sri Lanka
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search division..."
                value={divisionsSearchTerm}
                onChange={(e) => setDivisionsSearchTerm(e.target.value)}
                className="pl-9 pr-4 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700 focus:outline-none focus:border-emerald-500 w-52"
              />
            </div>

            <button
              onClick={fetchAllDivisionsWeather}
              disabled={allLoading}
              className="p-2 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl text-gray-600 transition-colors"
              title="Refresh all divisions"
            >
              <RefreshCw size={14} className={allLoading ? 'animate-spin text-emerald-600' : ''} />
            </button>
          </div>
        </div>

        {/* Divisions Cards Grid */}
        {filteredDivisions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDivisions.map((item, idx) => {
              const divName = item.location?.name || item.division?.name || 'Division';
              const provName = item.location?.region || item.division?.province || 'Sri Lanka';
              const temp = item.temp_c ?? item.current?.temp_c ?? item.temperature_celsius ?? 28;
              const condObj = item.condition || item.current?.condition;
              const condText = typeof condObj === 'object' ? condObj.text : (typeof item.weather_condition === 'string' ? item.weather_condition : (typeof condObj === 'string' ? condObj : 'Sunny'));
              const icon = typeof condObj === 'object' ? condObj.icon : (item.current?.icon || '');
              const humidity = item.humidity ?? item.current?.humidity ?? item.humidity_percentage ?? 70;
              const rain = item.precip_mm ?? item.current?.precip_mm ?? item.rainfall_mm ?? 0;

              return (
                <div
                  key={idx}
                  onClick={() => handleDivisionSelect(divName)}
                  className="p-4 bg-white hover:bg-emerald-50/40 border border-gray-100 hover:border-emerald-300 rounded-2xl transition-all duration-200 cursor-pointer flex flex-col justify-between hover:shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {provName}
                      </span>
                      <h4 className="text-sm font-black text-gray-800 mt-1">{divName}</h4>
                    </div>

                    {icon ? (
                      <img src={icon} alt={condText} className="w-10 h-10 drop-shadow-sm" />
                    ) : (
                      <Sun size={24} className="text-amber-500" />
                    )}
                  </div>

                  <div className="mt-4 flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-black text-gray-900">{temp}°C</span>
                      <span className="text-xs font-bold text-gray-400 capitalize block">{condText}</span>
                    </div>

                    <div className="text-right space-y-0.5">
                      <div className="text-[11px] font-semibold text-gray-500 flex items-center gap-1 justify-end">
                        <Droplets size={12} className="text-blue-500" /> {humidity}%
                      </div>
                      <div className="text-[11px] font-semibold text-gray-500 flex items-center gap-1 justify-end">
                        <CloudRain size={12} className="text-indigo-500" /> {rain} mm
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="p-8 text-center text-gray-400">
            <span className="text-xs font-semibold">No division weather records match query</span>
          </div>
        )}
      </div>

      {/* Footer WeatherAPI Attribution */}
      <footer className="text-center py-4 border-t border-gray-100 text-xs text-gray-400 font-medium">
        Sri Lanka Weather Dashboard • Weather data provided by{' '}
        <a 
          href="https://www.weatherapi.com/" 
          target="_blank" 
          rel="noopener noreferrer" 
          className="text-emerald-600 font-bold hover:underline"
        >
          WeatherAPI.com
        </a>
      </footer>
    </div>
  );
};

export default WeatherView;
