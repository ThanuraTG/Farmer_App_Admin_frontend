import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, MapPin, RefreshCw } from 'lucide-react';
import API from '../api/axios';
import Modal from '../components/Modal';

const AreaManagement = () => {
  const [areas, setAreas] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal forms state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState(null);
  
  // Fields state
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');

  const fetchAreas = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/areas');
      setAreas(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch areas. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  const clearForm = () => {
    setProvince('');
    setDistrict('');
    setCity('');
    setSelectedAreaId(null);
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (area) => {
    clearForm();
    setSelectedAreaId(area.id);
    setProvince(area.province);
    setDistrict(area.district);
    setCity(area.city);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!province || !district || !city) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    
    try {
      if (isEditMode) {
        await API.put(`/areas/${selectedAreaId}`, { province, district, city });
        setSuccess('Area updated successfully!');
      } else {
        await API.post('/areas', { province, district, city });
        setSuccess('Area added successfully!');
      }

      setIsModalOpen(false);
      clearForm();
      fetchAreas();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while saving area.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this area? This will delete all linked price and demand records.')) {
      try {
        await API.delete(`/areas/${id}`);
        setSuccess('Area deleted successfully.');
        fetchAreas();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete area.');
      }
    }
  };

  // Filter list
  const filteredAreas = areas.filter(area => {
    const query = searchQuery.toLowerCase();
    return (
      area.province.toLowerCase().includes(query) ||
      area.district.toLowerCase().includes(query) ||
      area.city.toLowerCase().includes(query)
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
            placeholder="Search province, district, city..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-white"
          />
        </div>

        {/* Action Button */}
        <button
          onClick={handleOpenAddModal}
          className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all duration-200 flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/10 hover:shadow-lg"
        >
          <Plus size={16} />
          <span>Add Area</span>
        </button>
      </div>

      {/* Main Table Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-wider">Area Inventory</h2>
          <span className="text-[10px] bg-blue-50 text-blue-600 font-extrabold px-2 py-0.5 rounded-full">{filteredAreas.length} Total</span>
        </div>

        {loading && areas.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2" />
            <span className="text-xs font-medium">Loading areas...</span>
          </div>
        ) : filteredAreas.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Province</th>
                  <th className="px-6 py-3.5">District</th>
                  <th className="px-6 py-3.5">City</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {filteredAreas.map((area) => (
                  <tr key={area.id} className="hover:bg-gray-50/50 transition-colors">
                    <td className="px-6 py-4 font-bold text-gray-800">{area.province}</td>
                    <td className="px-6 py-4">{area.district}</td>
                    <td className="px-6 py-4">{area.city}</td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex gap-2.5">
                        <button
                          onClick={() => handleOpenEditModal(area)}
                          className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                          title="Edit Area"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(area.id)}
                          className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Delete Area"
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
            <MapPin size={36} className="mx-auto stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold">No area records found.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Edit Area Profile' : 'Add New Agricultural Area'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Province Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Western"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-gray-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              District Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Colombo"
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-gray-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              City / Suburb
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Colombo Central"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-gray-50/50"
            />
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-200 text-gray-500 hover:text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/10 hover:shadow-lg transition-all"
            >
              {isEditMode ? 'Save Changes' : 'Register Area'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AreaManagement;
