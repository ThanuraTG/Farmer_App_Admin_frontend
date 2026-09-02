import { Calendar, DollarSign, Edit2, MapPin, Plus, RefreshCw, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import API from '../api/axios';
import Modal from '../components/Modal';

const PriceRecords = () => {
  const [prices, setPrices] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Top level search/filters state
  const [filterLocation, setFilterLocation] = useState('');
  const [filterCrop, setFilterCrop] = useState('');

  // Modal forms state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);

  // Form Fields state (aligned with MarketPrice schema)
  const [cropId, setCropId] = useState('');
  const [marketLocation, setMarketLocation] = useState('');
  const [pricePerKg, setPricePerKg] = useState('');
  const [priceDate, setPriceDate] = useState(new Date().toISOString().substring(0, 10));

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      // Build query string
      const params = {};
      if (filterLocation) params.location = filterLocation;
      if (filterCrop) params.crop_id = filterCrop;

      const [pricesRes, divisionsRes, cropsRes] = await Promise.all([
        API.get('/prices', { params }),
        API.get('/divisions'),
        API.get('/crops')
      ]);

      setPrices(pricesRes.data);
      setDivisions(divisionsRes.data?.data?.items || divisionsRes.data?.data || []);
      setCrops(cropsRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch price logs. Please check server connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterLocation, filterCrop]);

  const clearForm = () => {
    setCropId('');
    setMarketLocation('');
    setPricePerKg('');
    setPriceDate(new Date().toISOString().substring(0, 10));
    setSelectedRecordId(null);
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    if (crops.length > 0) setCropId(crops[0].id || crops[0].crop_id);
    if (divisions.length > 0) setMarketLocation(`${divisions[0].name} Economic Center`);
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const getNumericVal = (val) => {
    if (val === null || val === undefined) return 0;
    if (typeof val === 'number') return isNaN(val) ? 0 : val;
    if (typeof val === 'object') {
      if (typeof val.average === 'number') return val.average;
      if (typeof val.min === 'number') return val.min;
      if (typeof val.max === 'number') return val.max;
      return 0;
    }
    const p = parseFloat(val);
    return isNaN(p) ? 0 : p;
  };

  const handleOpenEditModal = (record) => {
    clearForm();
    setSelectedRecordId(record.id || record.price_id);
    const cId = typeof record.crop_id === 'object' ? record.crop_id?._id : record.crop_id;
    setCropId(cId || '');
    setMarketLocation(record.market_location || record.market || '');
    const rawVal = record.price_per_kg ?? (typeof record.price === 'object' ? record.price?.average : record.price) ?? record.minPrice ?? 0;
    setPricePerKg(getNumericVal(rawVal).toString());
    
    const dateVal = record.price_date || record.sourceDate || record.createdAt;
    if (dateVal) {
      setPriceDate(new Date(dateVal).toISOString().substring(0, 10));
    }
    
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!cropId || !marketLocation || !pricePerKg || !priceDate) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    const priceNum = parseFloat(pricePerKg);
    
    if (isNaN(priceNum) || priceNum <= 0) {
      setError('Price per kg must be a positive numeric value.');
      return;
    }

    try {
      const payload = {
        crop_id: cropId,
        market_location: marketLocation,
        price_per_kg: priceNum,
        price_date: priceDate
      };

      if (isEditMode) {
        await API.put(`/prices/${selectedRecordId}`, payload);
        setSuccess('Price record updated successfully!');
      } else {
        await API.post('/prices', payload);
        setSuccess('Price record logged successfully!');
      }

      setIsModalOpen(false);
      clearForm();
      fetchData();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while saving price details.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this price record?')) {
      try {
        await API.delete(`/prices/${id}`);
        setSuccess('Price record deleted successfully.');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete price record.');
      }
    }
  };

  return (
    <div className="space-y-6 text-slate-100 bg-[#181920]">
      {/* Alert notifications */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl text-xs font-bold leading-relaxed shadow-sm">
          {success}
        </div>
      )}

      {/* Filter panel */}
      <div className="p-4 bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400">Market Center:</span>
          <select
            value={filterLocation}
            onChange={(e) => setFilterLocation(e.target.value)}
            className="px-3.5 py-2 bg-[#1c1d25] border border-slate-800 rounded-2xl text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]"
          >
            <option value="">All Market Centers</option>
            {divisions.map(d => (
              <option key={d.id || d.division_id} value={d.name}>{d.name}</option>
            ))}
            <option value="Pettah">Pettah</option>
            <option value="Dambulla">Dambulla</option>
            <option value="Narahenpita">Narahenpita</option>
            <option value="Keppetipola">Keppetipola</option>
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400">Crop:</span>
          <select
            value={filterCrop}
            onChange={(e) => setFilterCrop(e.target.value)}
            className="px-3.5 py-2 bg-[#1c1d25] border border-slate-800 rounded-2xl text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]"
          >
            <option value="">All Crops</option>
            {crops.map(c => (
              <option key={c.id || c.crop_id} value={c.id || c.crop_id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="sm:ml-auto flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 bg-[#1c1d25] text-slate-400 hover:text-emerald-400 rounded-xl transition-colors shadow-[2px_2px_4px_#121318,-2px_-2px_4px_#2e303c]"
            title="Reload prices"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          
          <button
            onClick={handleOpenAddModal}
            className="bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 font-black text-xs px-5 py-2.5 rounded-2xl transition-all flex items-center gap-1 shadow-[4px_4px_12px_rgba(16,185,129,0.35)] hover:opacity-90"
          >
            <Plus size={14} />
            <span>Record Price</span>
          </button>
        </div>
      </div>

      {/* List Table Card */}
      <div className="bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl overflow-hidden animate-fadeIn">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="text-xs font-black text-emerald-400 uppercase tracking-wider">Market Price Logs</h2>
          <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold px-3 py-1 rounded-full">{prices.length} Records</span>
        </div>

        {loading && prices.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <RefreshCw size={24} className="animate-spin mb-2 text-emerald-400" />
            <span className="text-xs font-medium">Loading price records...</span>
          </div>
        ) : prices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-[#1c1d25] border-b border-slate-800 text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  <th className="px-6 py-4">Crop</th>
                  <th className="px-6 py-4">Market Center Location</th>
                  <th className="px-6 py-4">Log Date</th>
                  <th className="px-6 py-4 text-right">Price per kg</th>
                  <th className="px-6 py-4">Logged By</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs font-medium text-slate-200">
                {prices.map((record) => {
                  const cropObj = typeof record.crop_id === 'object' && record.crop_id ? record.crop_id : null;
                  const pName = cropObj ? cropObj.name : (typeof record.crop === 'string' ? record.crop : 'Unknown Crop');
                  const pCategory = cropObj ? cropObj.category : 'General';
                  const marketLoc = record.market_location || record.market || 'Unknown Market';
                  const rawPrice = record.price_per_kg ?? (typeof record.price === 'object' ? record.price?.average : record.price) ?? record.minPrice ?? 0;
                  const numPrice = getNumericVal(rawPrice);
                  const loggedBy = record.added_by_user_id ? (record.added_by_user_id.username || 'Staff') : (record.source || 'HARTI/CBSL System');
                  const displayDate = record.price_date || record.sourceDate || record.createdAt;

                  return (
                    <tr key={record.id || record.price_id || Math.random()} className="hover:bg-slate-800/40 transition-colors border-b border-slate-800/60">
                      <td className="px-6 py-4">
                        <span className="block font-bold text-white">{pName}</span>
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wide">{pCategory}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-gray-700 font-semibold">
                          <MapPin size={12} className="text-emerald-500" />
                          <span>{marketLoc}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-gray-500 font-semibold">
                          <Calendar size={12} className="text-gray-400" />
                          <span>{displayDate ? new Date(displayDate).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          }) : 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 font-black text-right text-emerald-600">
                        Rs. {numPrice.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-400">
                        👤 {loggedBy}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2.5">
                          <button
                            onClick={() => handleOpenEditModal(record)}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Edit price record"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(record.id || record.price_id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete price record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">
            <DollarSign size={36} className="mx-auto stroke-[1.5] mb-2 text-emerald-500" />
            <p className="text-xs font-semibold">No price logs found. Enter one using "Record Price" above.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Modify Price Log Details' : 'Record Live Market Price'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
              {error}
            </div>
          )}

          {/* Crop Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Select Crop
            </label>
            <select
              value={cropId}
              onChange={(e) => setCropId(e.target.value)}
              disabled={isEditMode}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-bold bg-gray-50/50 text-gray-600"
            >
              {crops.map(c => (
                <option key={c.id || c.crop_id} value={c.id || c.crop_id}>{c.name} ({c.category})</option>
              ))}
            </select>
          </div>

          {/* Market Center Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Select Market Center Location
            </label>
            <select
              value={marketLocation}
              onChange={(e) => setMarketLocation(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-bold bg-gray-50/50 text-gray-600"
            >
              {divisions.map(d => (
                <option key={d.id || d.division_id} value={`${d.name} Economic Center`}>
                  {d.name} Economic Center
                </option>
              ))}
              <option value="Pettah Economic Center">Pettah Economic Center</option>
              <option value="Dambulla Economic Center">Dambulla Economic Center</option>
              <option value="Narahenpita Economic Center">Narahenpita Economic Center</option>
              <option value="Keppetipola Economic Center">Keppetipola Economic Center</option>
            </select>
          </div>

          {/* Pricing & Date inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Market Price (Rs. per kg)
              </label>
              <input
                type="number"
                step="0.01"
                required
                placeholder="Rate per kilogram"
                value={pricePerKg}
                onChange={(e) => setPricePerKg(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Record Date
              </label>
              <input
                type="date"
                required
                value={priceDate}
                onChange={(e) => setPriceDate(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50 text-gray-600"
              />
            </div>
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10 hover:shadow-lg transition-all"
            >
              {isEditMode ? 'Save Changes' : 'Log Market Price'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default PriceRecords;
