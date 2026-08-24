import React, { useState, useEffect } from 'react';
import { Search, Sprout, Star, RefreshCw, FileText, Calendar, BookOpen } from 'lucide-react';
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
  const [cropDetail, setCropDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const fetchCrops = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/crops');
      setCrops(response.data);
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
    setCropDetail(null);
    setIsModalOpen(true);
    setLoadingDetail(true);

    try {
      const response = await API.get(`/crops/${crop.id || crop.crop_id}/details`);
      setCropDetail(response.data);
    } catch (err) {
      console.error('Error fetching crop cultivation guides:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  // Filter crops by active tab and search query
  const filteredCrops = crops.filter((crop) => {
    const matchesTab = activeTab === 'ALL' || crop.category?.toUpperCase() === activeTab.toUpperCase();
    const query = searchQuery.toLowerCase();
    const matchesSearch = crop.name.toLowerCase().includes(query) || 
      (crop.season && crop.season.toLowerCase().includes(query)) ||
      (crop.description && crop.description.toLowerCase().includes(query));
    
    return matchesTab && matchesSearch;
  });

  // Unique categories derived dynamically for tabs
  const categories = ['ALL', ...new Set(crops.map(c => c.category).filter(Boolean))];

  const categoryTranslations = {
    'Food Crops': 'ආහාර බෝග (Food Crops)',
    'Export & Commercial': 'අපනයන සහ වාණිජ බෝග (Export & Commercial)',
    'Spice Crops': 'කුළුබඩු බෝග (Spice Crops)',
    'Vegetables': 'එළවළු බෝග (Vegetables)',
    'Fruits': 'පලතුරු බෝග (Fruits)'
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
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search crops, seasons, or growing details..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-white shadow-sm transition-all"
          />
        </div>

        {/* Tab Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveTab(cat)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                activeTab === cat
                  ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/10'
                  : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 shadow-sm'
              }`}
            >
              {cat === 'ALL' ? 'සියල්ල (All Crops)' : (categoryTranslations[cat] || cat)}
            </button>
          ))}
        </div>
      </div>

      {/* Crops Catalog Grid */}
      {loading && crops.length === 0 ? (
        <div className="p-12 flex flex-col items-center justify-center text-gray-400 bg-white border border-gray-100 rounded-3xl shadow-sm">
          <RefreshCw size={24} className="animate-spin mb-2" />
          <span className="text-xs font-medium">Loading catalog crops...</span>
        </div>
      ) : filteredCrops.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredCrops.map((crop) => (
            <div 
              key={crop.id || crop.crop_id} 
              className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between group"
            >
              <div>
                {/* Crop Image Header */}
                <div className="h-44 w-full bg-gray-50 relative overflow-hidden">
                  {crop.image_url ? (
                    <img 
                      src={crop.image_url} 
                      alt={crop.name} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      onError={(e) => { e.target.src = 'https://placehold.co/400x300?text=Digital+Agriculture' }}
                    />
                  ) : (
                    <div className="w-full h-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <Sprout size={32} />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 bg-white/95 backdrop-blur-sm border border-gray-100 text-[9px] font-black tracking-wider text-emerald-800 uppercase px-2 py-0.5 rounded-md shadow-sm">
                    {crop.category}
                  </span>
                </div>

                {/* Content body */}
                <div className="p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <h3 className="font-bold text-sm text-gray-800 leading-tight group-hover:text-emerald-700 transition-colors">
                      {crop.name}
                    </h3>
                  </div>
                  
                  {crop.season && (
                    <div className="flex items-center gap-1 text-[10px] text-gray-400 font-bold uppercase tracking-wider">
                      <Calendar size={12} className="text-emerald-500" />
                      <span>Season: {crop.season}</span>
                    </div>
                  )}
                  
                  <p className="text-[11px] text-gray-400 leading-relaxed font-semibold line-clamp-3">
                    {crop.description || 'Harvest guidance and real-time market prices logged at Sri Lankan economic centers.'}
                  </p>
                </div>
              </div>

              {/* Action Footer */}
              <div className="px-5 pb-5 pt-3 border-t border-gray-50 flex items-center justify-between">
                <span className="text-[9px] text-gray-300 font-bold uppercase tracking-wider">Cultivation Guide</span>
                <button
                  onClick={() => handleOpenDetails(crop)}
                  className="px-3.5 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 hover:text-emerald-800 border border-emerald-100 rounded-xl text-[10px] font-black transition-colors flex items-center gap-1"
                >
                  <BookOpen size={10} />
                  <span>Inspect Tips</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white border border-gray-100 rounded-3xl p-12 text-center max-w-md mx-auto">
          <Sprout size={48} className="text-gray-300 mx-auto stroke-[1.5] mb-3.5 text-emerald-500 animate-bounce" />
          <h3 className="text-sm font-bold text-gray-700">No Crops Found</h3>
          <p className="text-xs text-gray-400 mt-1">We couldn't find any crop entries matching your filters in the database.</p>
        </div>
      )}

      {/* View Crop Details Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedCrop ? `${selectedCrop.name} Cultivation Guide` : 'Guidelines'}
        widthClass="max-w-xl"
      >
        {loadingDetail ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2 text-emerald-500" />
            <span className="text-xs font-semibold">Fetching farming guidelines...</span>
          </div>
        ) : cropDetail ? (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                <span className="text-[9px] font-black text-emerald-800 uppercase tracking-widest block mb-1">Recommended Soil</span>
                <span className="text-xs font-bold text-gray-700">{cropDetail.soil_type || 'Sandy loam with rich humus'}</span>
              </div>
              <div className="p-3 bg-emerald-50/50 border border-emerald-100 rounded-xl">
                <span className="text-[9px] font-black text-emerald-800 uppercase tracking-widest block mb-1">Harvesting Period</span>
                <span className="text-xs font-bold text-gray-700">{cropDetail.harvest_duration_days || '90'} Days</span>
              </div>
            </div>

            <div className="space-y-1 bg-gray-50 border border-gray-100 p-4 rounded-2xl">
              <h4 className="text-[10px] font-black text-gray-400 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                <FileText size={12} className="text-emerald-500" />
                <span>Growing & Sowing Tips</span>
              </h4>
              <p className="text-xs text-gray-600 font-semibold leading-relaxed whitespace-pre-line">
                {cropDetail.growing_tips || 'Keep beds adequately moist. Ensure adequate drainage and weeding.'}
              </p>
            </div>

            <div className="space-y-1 bg-rose-50/30 border border-rose-100/50 p-4 rounded-2xl">
              <h4 className="text-[10px] font-black text-rose-500/80 uppercase tracking-wider flex items-center gap-1 mb-1.5">
                <Sprout size={12} className="text-rose-500" />
                <span>Pest & Disease Management</span>
              </h4>
              <p className="text-xs text-gray-600 font-semibold leading-relaxed whitespace-pre-line">
                {cropDetail.pest_management || 'Monitor for leaf thrips and early blight. Apply bio-pesticides or organic formulations.'}
              </p>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10 hover:shadow-lg transition-all"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 text-center text-gray-400">
            No cultivation guidelines recorded for this crop.
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CropList;
