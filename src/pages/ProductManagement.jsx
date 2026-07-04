import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, Sprout, RefreshCw, FileText } from 'lucide-react';
import API from '../api/axios';
import Modal from '../components/Modal';

const ProductManagement = () => {
  const [crops, setCrops] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal forms state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedCropId, setSelectedCropId] = useState(null);
  
  // Fields state (aligned with Crop schema)
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Food Crops');
  const [description, setDescription] = useState('');
  const [season, setSeason] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Fields state (aligned with CropDetail schema)
  const [growingTips, setGrowingTips] = useState('');
  const [soilType, setSoilType] = useState('');
  const [pestManagement, setPestManagement] = useState('');
  const [harvestDuration, setHarvestDuration] = useState('90');

  // Modal tab selector (to partition basic vs cultivation tips)
  const [activeTab, setActiveTab] = useState('general');

  const fetchCrops = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/crops');
      setCrops(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch crops. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCrops();
  }, []);

  const clearForm = () => {
    setName('');
    setCategory('Food Crops');
    setDescription('');
    setSeason('');
    setImageUrl('');
    setGrowingTips('');
    setSoilType('');
    setPestManagement('');
    setHarvestDuration('90');
    setSelectedCropId(null);
    setError('');
    setActiveTab('general');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = async (crop) => {
    clearForm();
    setSelectedCropId(crop.id || crop.crop_id);
    setName(crop.name);
    setCategory(crop.category || 'Food Crops');
    setDescription(crop.description || '');
    setSeason(crop.season || '');
    setImageUrl(crop.image_url || '');
    setIsEditMode(true);
    setIsModalOpen(true);

    // Fetch associated Crop Details from server
    try {
      const detailsRes = await API.get(`/crops/${crop.id || crop.crop_id}/details`);
      if (detailsRes.data) {
        setGrowingTips(detailsRes.data.growing_tips || '');
        setSoilType(detailsRes.data.soil_type || '');
        setPestManagement(detailsRes.data.pest_management || '');
        setHarvestDuration(detailsRes.data.harvest_duration_days?.toString() || '90');
      }
    } catch (err) {
      console.error('Error fetching crop cultivation details:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !category) {
      setError('Please fill in required fields (Crop Name and Category).');
      return;
    }

    setError('');
    
    try {
      const cropPayload = {
        name,
        category,
        description,
        season,
        image_url: imageUrl
      };

      const detailPayload = {
        growing_tips: growingTips,
        soil_type: soilType,
        pest_management: pestManagement,
        harvest_duration_days: parseInt(harvestDuration) || 90
      };

      if (isEditMode) {
        // 1. Update Crop General Attributes
        await API.put(`/crops/${selectedCropId}`, cropPayload);
        // 2. Update Crop Cultivation Details
        await API.put(`/crops/${selectedCropId}/details`, detailPayload);
        setSuccess('Crop and guidelines updated successfully!');
      } else {
        // Create Crop with details nested
        await API.post('/crops', {
          ...cropPayload,
          detail: detailPayload
        });
        setSuccess('Crop and cultivation guide added successfully!');
      }

      setIsModalOpen(false);
      clearForm();
      fetchCrops();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while saving crop.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this crop? This will delete all connected price trends, saved field bookmarks, and cultivation details.')) {
      try {
        await API.delete(`/crops/${id}`);
        setSuccess('Crop deleted successfully.');
        fetchCrops();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete crop.');
      }
    }
  };

  // Filter list
  const filteredCrops = crops.filter(crop => {
    const query = searchQuery.toLowerCase();
    return (
      crop.name.toLowerCase().includes(query) ||
      crop.category.toLowerCase().includes(query) ||
      (crop.season && crop.season.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6">
      {/* Alert notifications */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-xs font-bold leading-relaxed shadow-sm">
          {success}
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search crop name, category, season..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-white"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleOpenAddModal}
          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10 hover:shadow-lg"
        >
          <Plus size={16} />
          <span>Add Crop</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-wider">Crop Catalog</h2>
          <span className="text-[10px] bg-emerald-50 text-emerald-600 font-extrabold px-2 py-0.5 rounded-full">{filteredCrops.length} Total</span>
        </div>

        {loading && crops.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2" />
            <span className="text-xs font-medium">Loading crops...</span>
          </div>
        ) : filteredCrops.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Image</th>
                  <th className="px-6 py-3.5">Crop Name</th>
                  <th className="px-6 py-3.5">Category</th>
                  <th className="px-6 py-3.5">Season</th>
                  <th className="px-6 py-3.5">Description</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {filteredCrops.map((crop) => (
                  <tr key={crop.id || crop.crop_id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4">
                      {crop.image_url ? (
                        <img 
                          src={crop.image_url} 
                          alt={crop.name} 
                          className="w-10 h-10 object-cover rounded-lg border border-gray-100 shadow-sm"
                          onError={(e) => { e.target.src = 'https://placehold.co/100x100?text=Crop' }}
                        />
                      ) : (
                        <div className="w-10 h-10 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 border border-emerald-100">
                          <Sprout size={16} />
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 font-bold text-gray-800">{crop.name}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-extrabold uppercase tracking-wide ${
                        crop.category === 'Food Crops' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-amber-50 text-amber-700 border border-amber-100'
                      }`}>
                        {crop.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-semibold text-gray-500">{crop.season || 'Year-round'}</td>
                    <td className="px-6 py-4 max-w-xs truncate text-gray-400">{crop.description || 'No description provided.'}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2.5">
                        <button
                          onClick={() => handleOpenEditModal(crop)}
                          className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                          title="Edit Crop & Details"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(crop.id || crop.crop_id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Crop"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">
            <Sprout size={36} className="mx-auto stroke-[1.5] mb-2 text-emerald-500" />
            <p className="text-xs font-semibold">No crop records found.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Edit Crop Profile' : 'Register New Crop'}
        widthClass="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
              {error}
            </div>
          )}

          {/* Modal Tab Switcher */}
          <div className="flex border-b border-gray-100 pb-1">
            <button
              type="button"
              onClick={() => setActiveTab('general')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all border-b-2 -mb-[3px] ${
                activeTab === 'general'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              <Sprout size={14} />
              <span>General Information</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('details')}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold transition-all border-b-2 -mb-[3px] ${
                activeTab === 'details'
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-gray-400 hover:text-gray-600'
              }`}
            >
              <FileText size={14} />
              <span>Cultivation Guidelines</span>
            </button>
          </div>

          {/* General Tab */}
          {activeTab === 'general' && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Crop / Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Red Onion"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Category *
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-bold bg-gray-50/50 text-gray-600"
                  >
                    <option value="Food Crops">Food Crops</option>
                    <option value="Export & Commercial">Export & Commercial</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Sowing Season
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Yala / Maha / Year-round"
                    value={season}
                    onChange={(e) => setSeason(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Display Image URL
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. https://images.unsplash.com/..."
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  General Description
                </label>
                <textarea
                  rows="3"
                  placeholder="Provide a summary of origin and commercial value..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                />
              </div>
            </div>
          )}

          {/* Details Tab */}
          {activeTab === 'details' && (
            <div className="space-y-4 pt-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Soil Requirements
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Well-drained sandy loam"
                    value={soilType}
                    onChange={(e) => setSoilType(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Harvesting Duration (Days)
                  </label>
                  <input
                    type="number"
                    placeholder="e.g. 90"
                    value={harvestDuration}
                    onChange={(e) => setHarvestDuration(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Cultivation growing tips
                </label>
                <textarea
                  rows="3"
                  placeholder="Step-by-step planting, spacing, and watering instructions..."
                  value={growingTips}
                  onChange={(e) => setGrowingTips(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Pest & Disease Management
                </label>
                <textarea
                  rows="3"
                  placeholder="Key pests to monitor and recommended organic or chemical mitigations..."
                  value={pestManagement}
                  onChange={(e) => setPestManagement(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
                />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-gray-100 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-200 text-gray-500 hover:text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10 hover:shadow-lg transition-all"
            >
              {isEditMode ? 'Save Guidelines' : 'Register Crop'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProductManagement;
