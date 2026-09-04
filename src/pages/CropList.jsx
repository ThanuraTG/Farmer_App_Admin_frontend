import React, { useState, useEffect } from 'react';
import { 
  Search, Sprout, RefreshCw, FileText, Calendar, BookOpen, 
  TrendingUp, TrendingDown, Sun, CloudRain, Thermometer, Droplets,
  DollarSign, CheckCircle2, AlertTriangle, ShieldCheck, MapPin, Layers, Award
} from 'lucide-react';
import API from '../api/axios';
import Modal from '../components/Modal';

const CropList = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');

  // Detail Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [decisionData, setDecisionData] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activeMethodTab, setActiveMethodTab] = useState('land');
  const [weatherCity, setWeatherCity] = useState('Colombo');

  const fetchCrops = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/crops');
      const data = response.data?.data ?? response.data;
      setCrops(Array.isArray(data) ? data : (data.items || []));
    } catch (err) {
      console.error(err);
      setError('Failed to fetch crops catalog. Please check connection.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const handleOpenDetails = async (crop) => {
    setSelectedCrop(crop);
    setDecisionData(null);
    setIsModalOpen(true);
    setLoadingDetail(true);
    setActiveMethodTab('land');

    try {
      const cropId = crop.id || crop.crop_id || crop._id;
      const response = await API.get(`/crops/${cropId}/decision-support`, { params: { city: weatherCity.trim() || 'Colombo' } });
      if (response.data && response.data.success) {
        setDecisionData(normalizeDecisionData(response.data.data));
      } else {
        // Fallback fetch
        const detailRes = await API.get(`/crops/${cropId}/details`);
        setDecisionData({ crop, detail: detailRes.data?.data ?? detailRes.data });
      }
    } catch (err) {
      console.error('Error fetching crop decision support:', err);
      // Reactive fallback
      try {
        const cropId = crop.id || crop.crop_id || crop._id;
        const detailRes = await API.get(`/crops/${cropId}/details`);
        setDecisionData({ crop, detail: detailRes.data?.data ?? detailRes.data });
      } catch (fallbackErr) {
        setDecisionData(null);
      }
    } finally {
      setLoadingDetail(false);
    }
  };

  const normalizeDecisionData = (data) => {
    const market = data?.marketDecision || data?.marketPriceInfo || {};
    const overall = data?.overallRecommendation || {};
    const financial = data?.financialEstimate || {};
    const currentPrice = Number(market.currentPrice ?? market.avgPrice ?? 0);
    return {
      ...data,
      marketPriceInfo: {
        ...market,
        isAvailable: currentPrice > 0,
        avgPrice: currentPrice,
        minPrice: Number(market.minPrice ?? currentPrice),
        maxPrice: Number(market.maxPrice ?? currentPrice),
        demandIndicator: market.demandLevel || market.demandIndicator || 'Normal',
      },
      overallRecommendation: {
        ...overall,
        verdict: overall.verdict || overall.status || 'Review forecast',
        badge: overall.badge || overall.status || 'Review forecast',
        description: overall.description || overall.reason || 'Review local weather and market information before planting.',
        checklist: overall.checklist || [],
      },
      financialEstimate: {
        ...financial,
        costBreakdownPerAcre: financial.costBreakdownPerAcre || { totalCost: Number(financial.costPerAcre || 0) },
        estimatedGrossRevenueRs: financial.estimatedGrossRevenueRs ?? financial.estimatedRevenue ?? 0,
        estimatedGrossProfitRs: financial.estimatedGrossProfitRs ?? financial.estimatedProfit ?? 0,
      }
    };
  };

  // Filter crops by active tab and search query
  const filteredCrops = crops.filter((crop) => {
    const matchesTab = activeTab === 'ALL' || crop.category?.toUpperCase() === activeTab.toUpperCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = crop.name.toLowerCase().includes(query) || 
      ((crop.nameSi || crop.name_si) && (crop.nameSi || crop.name_si).toLowerCase().includes(query)) ||
      (crop.season && crop.season.toLowerCase().includes(query)) ||
      (crop.description && crop.description.toLowerCase().includes(query));
    
    return matchesTab && matchesSearch;
  });

  const PREDEFINED_CATEGORIES = [
    'ALL',
    'Paddy / Cereals',
    'Field Crops / Other Food Crops',
    'Vegetables',
    'Fruits',
    'Plantation / Export Crops',
    'Spices / Medicinal Crops'
  ];

  // Unique categories derived dynamically for tabs while maintaining exact requested category order
  const categories = [
    'ALL',
    ...PREDEFINED_CATEGORIES.filter(c => c !== 'ALL' && crops.some(item => item.category === c)),
    ...new Set(crops.map(c => c.category).filter(c => c && !PREDEFINED_CATEGORIES.includes(c)))
  ];

  const categoryTranslations = {
    'Paddy / Cereals': '🌾 Paddy / Cereals (වී / ධාන්‍ය)',
    'Field Crops / Other Food Crops': '🥔 Field Crops / Other Food Crops (අනෙකුත් ක්ෂේත්‍ර බෝග)',
    'Vegetables': '🥬 Vegetables (එළවළු)',
    'Fruits': '🍌 Fruits (පලතුරු)',
    'Plantation / Export Crops': '🌴 Plantation / Export Crops (වැවිලි / අපනයන බෝග)',
    'Spices / Medicinal Crops': '🌿 Spices / Medicinal Crops (කුළුබඩු / ඖෂධීය බෝග)'
  };

  const getBadgeColorClass = (badgeText) => {
    const s = (badgeText || '').toLowerCase();
    if (s.includes('not suitable') || s.includes('unavailable')) {
      return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
    }
    if (s.includes('highly') || s.includes('suitable') || s.includes('good')) {
      return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
    }
    if (s.includes('moderate') || s.includes('caution')) {
      return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
    }
    return 'bg-rose-500/10 text-rose-400 border-rose-500/30';
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl text-xs font-bold leading-relaxed shadow-sm">
          {error}
        </div>
      )}

      {/* Search and Category Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full md:max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search crops, Sinhala names, seasons, or growing details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#1c1d25] border border-slate-800 focus:outline-none focus:border-emerald-400 text-xs font-semibold text-slate-100 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36]"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === cat
                  ? 'bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 font-black shadow-[3px_3px_8px_rgba(16,185,129,0.3)]'
                  : 'bg-[#1c1d25] border border-slate-800 text-slate-400 hover:text-white shadow-[inset_1px_1px_3px_#121318,inset_-1px_-1px_3px_#282a36]'
              }`}
            >
              {cat === 'ALL' ? 'සියල්ල (All Crops)' : (categoryTranslations[cat] || cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Crops Catalog Grid */}
      {loading && crops.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center text-slate-400 bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl">
          <RefreshCw size={24} className="animate-spin mb-2 text-emerald-400" />
          <span className="text-xs font-medium">Loading catalog crops...</span>
        </div>
      ) : filteredCrops.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCrops.map((crop) => (
            <div 
              key={crop.id || crop.crop_id || crop._id} 
              onClick={() => handleOpenDetails(crop)}
              className="bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl overflow-hidden hover:shadow-[8px_8px_18px_#101115,-8px_-8px_18px_#343747] transition-all duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div>
                {/* Crop Image Header */}
                <div className="h-44 w-full bg-[#1c1d25] relative overflow-hidden">
                  {crop.image_url ? (
                    <img 
                      src={crop.image_url} 
                      alt={crop.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?w=400&q=80' }}
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1c1d25] flex items-center justify-center text-emerald-400">
                      <Sprout size={32} />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-[#1c1d25]/90 backdrop-blur-sm border border-slate-800 text-[9px] font-black tracking-wider text-emerald-400 uppercase px-2.5 py-1 rounded-lg shadow-sm">
                    {crop.category}
                  </span>
                </div>

                {/* Content body */}
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="font-black text-base text-white group-hover:text-emerald-400 transition-colors">
                        {crop.name}
                      </h3>
                      {(crop.nameSi || crop.name_si) && (
                        <span className="text-xs font-semibold text-emerald-400 block mt-0.5">
                          {crop.nameSi || crop.name_si}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {crop.season && (
                    <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
                      <Calendar size={14} className="text-emerald-400 shrink-0" />
                      <span>Season: {crop.season}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="p-4 border-t border-slate-800/80 bg-[#1c1d25] flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold text-emerald-400 flex items-center gap-1">
                  <ShieldCheck size={12} />
                  <span>Decision Support</span>
                </span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenDetails(crop);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 font-bold text-xs transition-all flex items-center gap-1.5 shadow-sm"
                  title="View Crop Details"
                >
                  <BookOpen size={14} />
                  <span>Inspect</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl p-12 text-center max-w-md mx-auto">
          <Sprout size={48} className="text-emerald-500 mx-auto stroke-[1.5] mb-3.5 animate-bounce" />
          <h3 className="text-sm font-bold text-white">No Crops Found</h3>
          <p className="text-xs text-slate-400 mt-1">We couldn't find any crop entries matching your filters in the database.</p>
        </div>
      )}

      {/* View Integrated Crop Details & Decision Support Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCrop ? `${selectedCrop.name} - Crop Detail & Decision Support` : 'Crop Decision Support'}
        maxWidth="max-w-5xl"
      >
        {loadingDetail ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <RefreshCw size={28} className="animate-spin mb-3 text-emerald-400" />
            <span className="text-xs font-bold text-slate-200">Evaluating weather, market prices, and farming guidelines...</span>
          </div>
        ) : decisionData ? (
          <div className="space-y-6 text-slate-200 text-xs">

            {/* 1. Header Banner & Scientific Name */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-800 bg-[#1c1d25] p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-black text-white">{selectedCrop?.name}</h2>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 uppercase">
                    {selectedCrop?.category}
                  </span>
                </div>
                {decisionData.detail?.scientific_name && (
                  <p className="text-xs italic text-slate-400">
                    Scientific Name: <span className="font-semibold text-emerald-300">{decisionData.detail.scientific_name}</span>
                  </p>
                )}
                {decisionData.detail?.suitable_regions && decisionData.detail.suitable_regions.length > 0 && (
                  <div className="flex items-center gap-1.5 flex-wrap pt-1">
                    <MapPin size={12} className="text-emerald-400 shrink-0" />
                    <span className="text-[11px] font-bold text-slate-300">Suitable Regions:</span>
                    {decisionData.detail.suitable_regions.map((reg) => (
                      <span key={reg} className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 text-[10px] font-medium border border-slate-700">
                        {reg}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Overall Recommendation Verdict Badge */}
              {decisionData.overallRecommendation && (
                <div className={`p-3.5 rounded-2xl border ${getBadgeColorClass(decisionData.overallRecommendation.badge)} flex flex-col items-start md:items-end`}>
                  <span className="text-[9px] font-black tracking-wider uppercase opacity-75">Should I Grow This Crop?</span>
                  <span className="text-sm font-black mt-0.5">{decisionData.overallRecommendation.verdict}</span>
                </div>
              )}
            </div>

            {/* 2. Decision Support Summary Checklist */}
            {decisionData.overallRecommendation && (
              <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-3">
                <div className="flex items-center gap-2 text-white font-bold text-xs">
                  <Award size={16} className="text-emerald-400" />
                  <span>Pre-Cultivation Decision Evaluation</span>
                </div>
                <p className="text-slate-300 text-[11px] leading-relaxed">
                  {decisionData.overallRecommendation.description}
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
                  {decisionData.overallRecommendation.checklist?.map((chk) => (
                    <div key={chk.label} className="p-2.5 rounded-xl bg-[#22242e] border border-slate-800 flex items-center justify-between gap-2">
                      <span className="text-[11px] text-slate-400 font-semibold">{chk.label}</span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded-md ${chk.isPositive ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'}`}>
                        {chk.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Market Price & Weather Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Current Market Price Card */}
              <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-white text-xs">
                    <DollarSign size={16} className="text-emerald-400" />
                    <span>Market Price & Availability</span>
                  </div>
                  {decisionData.marketPriceInfo?.isAvailable && (
                    <span className="text-[10px] font-bold text-slate-400 bg-slate-800 px-2 py-0.5 rounded-md border border-slate-700">
                      {decisionData.marketPriceInfo.marketName}
                    </span>
                  )}
                </div>

                {!decisionData.marketPriceInfo?.isAvailable ? (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-300 rounded-xl text-[11px] font-semibold">
                    {decisionData.marketPriceInfo?.message || 'Market price data currently unavailable for this crop.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-baseline justify-between">
                      <div>
                        <span className="text-2xl font-black text-emerald-400">
                          Rs. {decisionData.marketPriceInfo.avgPrice}
                        </span>
                        <span className="text-xs text-slate-400 font-bold"> / {decisionData.marketPriceInfo.unit}</span>
                      </div>
                      <span className={`text-xs font-black px-2.5 py-1 rounded-xl flex items-center gap-1 ${
                        decisionData.marketPriceInfo.priceTrend?.includes('↑') 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30' 
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
                      }`}>
                        {decisionData.marketPriceInfo.priceTrend?.includes('↑') ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
                        <span>{decisionData.marketPriceInfo.priceTrend}</span>
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 bg-[#22242e] rounded-xl border border-slate-800">
                        <span className="text-[9px] font-bold text-slate-400 uppercase block">Min Price</span>
                        <span className="text-xs font-bold text-slate-200">Rs. {decisionData.marketPriceInfo.minPrice}</span>
                      </div>
                      <div className="p-2 bg-[#22242e] rounded-xl border border-slate-800">
                        <span className="text-[9px] font-bold text-slate-400 uppercase block">Max Price</span>
                        <span className="text-xs font-bold text-slate-200">Rs. {decisionData.marketPriceInfo.maxPrice}</span>
                      </div>
                      <div className="p-2 bg-[#22242e] rounded-xl border border-slate-800">
                        <span className="text-[9px] font-bold text-slate-400 uppercase block">Demand</span>
                        <span className="text-xs font-bold text-emerald-400">{decisionData.marketPriceInfo.demandIndicator}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Weather Suitability Card */}
              <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-white text-xs">
                    <Sun size={16} className="text-amber-400" />
                    <span>{decisionData.weatherSuitability?.location || 'Regional'} Weather Suitability</span>
                  </div>
                  {decisionData.weatherSuitability?.evaluation?.overallStatus && (
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md border ${getBadgeColorClass(decisionData.weatherSuitability.evaluation.overallStatus)}`}>
                      {decisionData.weatherSuitability.evaluation.overallStatus}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <div className="relative flex-1">
                    <MapPin size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-cyan-300" />
                    <input
                      value={weatherCity}
                      onChange={(event) => setWeatherCity(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === 'Enter' && selectedCrop) handleOpenDetails(selectedCrop);
                      }}
                      placeholder="Enter your area, e.g. Kandy"
                      className="w-full rounded-lg border border-slate-700 bg-[#22242e] py-2 pl-7 pr-2 text-[10px] font-semibold text-slate-100 outline-none focus:border-cyan-400"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => selectedCrop && handleOpenDetails(selectedCrop)}
                    className="rounded-lg bg-cyan-400/10 border border-cyan-300/30 px-2.5 py-2 text-[10px] font-bold text-cyan-200 hover:bg-cyan-400 hover:text-slate-950 transition-colors"
                  >
                    Compare
                  </button>
                </div>

                {decisionData.weatherSuitability && (
                  <div className="space-y-3">
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="p-2 bg-[#22242e] rounded-xl border border-slate-800 flex items-center justify-center gap-1.5">
                        <Thermometer size={14} className="text-amber-400 shrink-0" />
                        <span className="text-xs font-bold text-slate-200">{decisionData.weatherSuitability.current.temp_c}°C</span>
                      </div>
                      <div className="p-2 bg-[#22242e] rounded-xl border border-slate-800 flex items-center justify-center gap-1.5">
                        <Droplets size={14} className="text-blue-400 shrink-0" />
                        <span className="text-xs font-bold text-slate-200">{decisionData.weatherSuitability.current.humidity}%</span>
                      </div>
                      <div className="p-2 bg-[#22242e] rounded-xl border border-slate-800 flex items-center justify-center gap-1.5">
                        <CloudRain size={14} className="text-teal-400 shrink-0" />
                        <span className="text-xs font-bold text-slate-200">{decisionData.weatherSuitability.current.rainfall_mm ?? decisionData.weatherSuitability.current.precip_mm ?? 0} mm</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-300 bg-[#22242e] p-2.5 rounded-xl border border-slate-800/60 font-medium">
                      {decisionData.weatherSuitability.evaluation?.recommendationText}
                    </p>
                  </div>
                )}
                {!decisionData.weatherSuitability && (
                  <p className="text-[11px] text-amber-200 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl font-medium">
                    Weather data could not be loaded. Try another Sri Lankan city.
                  </p>
                )}
              </div>
            </div>

            {/* Crop-specific weather limits, separate from the live regional weather evaluation. */}
            {decisionData.detail?.weather_tolerance && (
              <div className="rounded-2xl overflow-hidden border border-cyan-400/20 bg-gradient-to-br from-[#102a3a] via-[#182d3a] to-[#1c1d25] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
                <div className="px-4 py-3 border-b border-cyan-400/15 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-white font-bold text-xs">
                    <CloudRain size={16} className="text-cyan-300" />
                    <span>Crop Weather Forecast Guide</span>
                  </div>
                  <span className="text-[9px] font-black tracking-wider uppercase text-cyan-200 bg-cyan-400/10 border border-cyan-300/20 px-2 py-0.5 rounded-md">
                    Ideal conditions
                  </span>
                </div>
                <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-3">
                    <span className="text-[9px] uppercase tracking-wide text-cyan-100/60 font-bold block">Minimum temp.</span>
                    <span className="mt-1 block text-lg text-white font-black">{decisionData.detail.weather_tolerance.min_temp ?? '--'} C</span>
                  </div>
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-3">
                    <span className="text-[9px] uppercase tracking-wide text-cyan-100/60 font-bold block">Maximum temp.</span>
                    <span className="mt-1 block text-lg text-white font-black">{decisionData.detail.weather_tolerance.max_temp ?? '--'} C</span>
                  </div>
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-3">
                    <span className="text-[9px] uppercase tracking-wide text-cyan-100/60 font-bold block">Optimum temp.</span>
                    <span className="mt-1 block text-sm text-amber-200 font-black">{decisionData.detail.weather_tolerance.optimal_temp || '--'}</span>
                  </div>
                  <div className="rounded-xl bg-slate-950/25 border border-white/10 p-3">
                    <span className="text-[9px] uppercase tracking-wide text-cyan-100/60 font-bold block">Humidity</span>
                    <span className="mt-1 block text-sm text-white font-black">{decisionData.detail.weather_tolerance.optimal_humidity || '--'}</span>
                  </div>
                  <div className="col-span-2 rounded-xl bg-slate-950/25 border border-white/10 p-3 flex items-center gap-2">
                    <CloudRain size={16} className="text-cyan-300 shrink-0" />
                    <div><span className="text-[9px] uppercase tracking-wide text-cyan-100/60 font-bold block">Annual rainfall requirement</span><span className="text-xs text-white font-bold">{decisionData.detail.weather_tolerance.rainfall_tolerance || '--'}</span></div>
                  </div>
                  <div className="col-span-2 rounded-xl bg-slate-950/25 border border-white/10 p-3 flex items-center gap-2">
                    <Sun size={16} className="text-amber-300 shrink-0" />
                    <div><span className="text-[9px] uppercase tracking-wide text-cyan-100/60 font-bold block">Sunlight</span><span className="text-xs text-white font-bold">{decisionData.detail.weather_tolerance.sunlight_requirement || '--'}</span></div>
                  </div>
                </div>
              </div>
            )}

            {/* 4. Cultivation & Harvesting Timeline */}
            <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-3">
              <div className="flex items-center gap-2 font-bold text-white text-xs">
                <Calendar size={16} className="text-emerald-400" />
                <span>Cultivation & Harvesting Timeline</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Best Season</span>
                  <span className="text-xs font-bold text-emerald-400">{decisionData.detail?.best_cultivation_period || selectedCrop?.season || 'Yala / Maha'}</span>
                </div>
                <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Germination</span>
                  <span className="text-xs font-bold text-slate-200">{decisionData.detail?.germination_period || '5-8 days'}</span>
                </div>
                <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">First Harvest</span>
                  <span className="text-xs font-bold text-slate-200">{decisionData.detail?.first_harvest_period || '70-90 days'}</span>
                </div>
                <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                  <span className="text-[9px] font-bold text-slate-400 uppercase block">Avg Maturity</span>
                  <span className="text-xs font-bold text-amber-400">{decisionData.detail?.avg_days_to_maturity || decisionData.detail?.harvest_duration_days || 90} Days</span>
                </div>
              </div>
            </div>

            {/* 5. Cultivation Method Tabs */}
            <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2 font-bold text-white text-xs">
                  <Layers size={16} className="text-emerald-400" />
                  <span>Cultivation Method & Guidelines</span>
                </div>

                {/* Sub tabs */}
                <div className="flex items-center gap-1 overflow-x-auto scrollbar-none">
                  {['land', 'planting', 'water', 'fertilizer', 'pests'].map((tabKey) => (
                    <button
                      key={tabKey}
                      onClick={() => setActiveMethodTab(tabKey)}
                      className={`px-3 py-1 rounded-lg text-[10px] font-bold transition-all capitalize ${
                        activeMethodTab === tabKey
                          ? 'bg-emerald-500 text-slate-950 shadow-sm'
                          : 'bg-[#22242e] text-slate-400 hover:text-white'
                      }`}
                    >
                      {tabKey === 'land' ? 'Land Prep' : tabKey === 'pests' ? 'Pests & Diseases' : tabKey}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tab Contents */}
              {activeMethodTab === 'land' && (
                <div className="space-y-2 text-xs">
                  <p><strong className="text-emerald-400">Soil Type:</strong> {decisionData.detail?.land_preparation?.soil_type || decisionData.detail?.soil_type || 'Sandy loam with organic humus'}</p>
                  <p><strong className="text-emerald-400">Soil pH:</strong> {decisionData.detail?.land_preparation?.soil_ph || '6.0 - 6.8'}</p>
                  <p><strong className="text-emerald-400">Preparation Steps:</strong> {decisionData.detail?.land_preparation?.soil_prep || 'Deep ploughing & harrowing to fine tilth.'}</p>
                  <p><strong className="text-emerald-400">Requirements:</strong> {decisionData.detail?.land_preparation?.land_prep_reqs || 'Incorporate organic compost 2 weeks prior to planting.'}</p>
                </div>
              )}

              {activeMethodTab === 'planting' && (
                <div className="space-y-2 text-xs">
                  <p><strong className="text-emerald-400">Seed Requirement:</strong> {decisionData.detail?.planting_info?.seed_requirement || 'DOA recommended seed rate'}</p>
                  <p><strong className="text-emerald-400">Planting Method:</strong> {decisionData.detail?.planting_info?.planting_method || 'Transplanting / Direct Sowing'}</p>
                  <p><strong className="text-emerald-400">Plant Spacing:</strong> {decisionData.detail?.planting_info?.plant_spacing || '45 cm'}</p>
                  <p><strong className="text-emerald-400">Row Spacing:</strong> {decisionData.detail?.planting_info?.row_spacing || '60 cm'}</p>
                  <p><strong className="text-emerald-400">Planting Depth:</strong> {decisionData.detail?.planting_info?.planting_depth || '1 cm'}</p>
                </div>
              )}

              {activeMethodTab === 'water' && (
                <div className="space-y-2 text-xs">
                  <p><strong className="text-emerald-400">Irrigation Requirement:</strong> {decisionData.detail?.water_requirement?.irrigation_requirement || '400 - 600 mm total requirement'}</p>
                  <p><strong className="text-emerald-400">Watering Frequency:</strong> {decisionData.detail?.water_requirement?.watering_frequency || 'Every 2-3 days in dry spell'}</p>
                  <p><strong className="text-emerald-400">Critical Irrigation Stages:</strong> {decisionData.detail?.water_requirement?.critical_periods || 'Flowering and fruit development stages'}</p>
                </div>
              )}

              {activeMethodTab === 'fertilizer' && (
                <div className="space-y-2 text-xs">
                  <p><strong className="text-emerald-400">Basal Fertilizer:</strong> {decisionData.detail?.fertilizer_info?.basal_fertilizer || 'DOA NPK Basal mixture'}</p>
                  <p><strong className="text-emerald-400">Organic Manure:</strong> {decisionData.detail?.fertilizer_info?.organic_fertilizer || 'Compost / Poultry manure'}</p>
                  <p><strong className="text-emerald-400">Key Nutrients:</strong> {decisionData.detail?.fertilizer_info?.key_nutrients || 'Nitrogen, Phosphorus, Potassium'}</p>
                  {decisionData.detail?.fertilizer_info?.stages && (
                    <div className="pt-1">
                      <strong className="text-emerald-400 block mb-1">Recommended Fertilizer Stages:</strong>
                      <ul className="list-disc list-inside space-y-0.5 text-slate-300">
                        {decisionData.detail.fertilizer_info.stages.map((st) => (
                          <li key={st}>{st}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              )}

              {activeMethodTab === 'pests' && (
                <div className="space-y-3 text-xs">
                  {decisionData.detail?.pest_info && decisionData.detail.pest_info.length > 0 && (
                    <div>
                      <h4 className="font-bold text-rose-400 mb-1">Major Pests & Prevention:</h4>
                      <div className="space-y-2">
                        {decisionData.detail.pest_info.map((p) => (
                          <div key={p.name} className="p-2.5 bg-[#22242e] rounded-xl border border-rose-500/20 space-y-1">
                            <span className="font-bold text-white block">{p.name}</span>
                            <p className="text-[11px] text-slate-400">Symptoms: {p.symptoms}</p>
                            <p className="text-[11px] text-emerald-400">Prevention: {p.prevention}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {decisionData.detail?.disease_info && decisionData.detail.disease_info.length > 0 && (
                    <div>
                      <h4 className="font-bold text-amber-400 mb-1">Major Diseases & Prevention:</h4>
                      <div className="space-y-2">
                        {decisionData.detail.disease_info.map((d) => (
                          <div key={d.name} className="p-2.5 bg-[#22242e] rounded-xl border border-amber-500/20 space-y-1">
                            <span className="font-bold text-white block">{d.name}</span>
                            <p className="text-[11px] text-slate-400">Symptoms: {d.symptoms}</p>
                            <p className="text-[11px] text-emerald-400">Prevention: {d.prevention}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {(!decisionData.detail?.pest_info || decisionData.detail.pest_info.length === 0) && (
                    <p className="text-slate-400 leading-relaxed">
                      {decisionData.detail?.pest_management || 'Monitor crops regularly for pest infestations and apply safe IPM controls.'}
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* 6. Yield & Post Harvest Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Expected Yield Card */}
              <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-white text-xs">
                  <Sprout size={16} className="text-emerald-400" />
                  <span>Expected Yield</span>
                </div>
                <p><strong className="text-slate-400">Per Acre:</strong> <span className="font-bold text-emerald-400">{decisionData.detail?.yield_info?.yield_per_acre || '8,000 - 12,000 kg / acre'}</span></p>
                <p><strong className="text-slate-400">Per Hectare:</strong> <span className="font-bold text-slate-200">{decisionData.detail?.yield_info?.yield_per_hectare || '20,000 - 30,000 kg / ha'}</span></p>
              </div>

              {/* Post Harvest Loss Prevention */}
              <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-2.5">
                <div className="flex items-center gap-2 font-bold text-white text-xs">
                  <CheckCircle2 size={16} className="text-emerald-400" />
                  <span>Post-Harvest Guidelines</span>
                </div>
                <p><strong className="text-slate-400">Packaging:</strong> <span className="text-slate-200">{decisionData.detail?.post_harvest_info?.packaging || 'Plastic crates max 3 layers deep'}</span></p>
                <p><strong className="text-slate-400">Shelf Life:</strong> <span className="font-bold text-amber-400">{decisionData.detail?.post_harvest_info?.shelf_life || '7 - 14 days'}</span></p>
              </div>
            </div>

            {/* 7. Estimated Financial Profitability */}
            {decisionData.financialEstimate && (
              <div className="p-4 rounded-2xl bg-[#1c1d25] border border-slate-800/80 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 font-bold text-white text-xs">
                    <DollarSign size={16} className="text-emerald-400" />
                    <span>Estimated Financial Feasibility (per acre)</span>
                  </div>
                  <span className="text-[9px] font-black bg-amber-500/10 text-amber-400 border border-amber-500/30 px-2 py-0.5 rounded-md uppercase">
                    ESTIMATED
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-center">
                  <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Est. Cost / Acre</span>
                    <span className="text-xs font-bold text-rose-400">Rs. {decisionData.financialEstimate.costBreakdownPerAcre?.totalCost?.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Est. Revenue</span>
                    <span className="text-xs font-bold text-slate-200">Rs. {decisionData.financialEstimate.estimatedGrossRevenueRs?.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-[#22242e] rounded-xl border border-slate-800">
                    <span className="text-[9px] font-bold text-slate-400 uppercase block">Est. Gross Profit</span>
                    <span className="text-xs font-black text-emerald-400">Rs. {decisionData.financialEstimate.estimatedGrossProfitRs?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            )}

            {/* 8. Source Credibility Footer */}
            <div className="p-3.5 rounded-xl bg-[#1c1d25] border border-slate-800 text-center text-slate-400 text-[11px] flex items-center justify-between">
              <span>Source: <strong className="text-slate-200">{decisionData.detail?.source_info?.source_name || 'Department of Agriculture, Sri Lanka (DOA)'}</strong></span>
              <span>Last Updated: <strong className="text-slate-200">{decisionData.detail?.source_info?.last_updated ? decisionData.detail.source_info.last_updated.split('T')[0] : '2026-08-20'}</strong></span>
            </div>

          </div>
        ) : (
          <div className="p-8 text-center text-slate-400 text-xs font-semibold">
            No integrated decision support guidelines recorded for this crop.
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CropList;
