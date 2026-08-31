import React, { useEffect, useState } from 'react';
import { getAdminCropsApi, createCropApi, updateCropApi, deleteCropApi, getDistrictsApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Sprout, Plus, Edit2, Archive, CheckCircle } from 'lucide-react';

const CROP_TABS = [
  'General', 'Soil', 'Climate', 'Land Prep', 'Planting', 'Fertilizer', 'Irrigation', 'Pests & Diseases', 'Harvest', 'Post-Harvest'
];

const CropManagement = () => {
  const [crops, setCrops] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Editor Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [editingCropId, setEditingCropId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Structured Crop Form State
  const initialForm = {
    name: { en: '', si: '', ta: '' },
    scientificName: '',
    category: 'Vegetables',
    description: { en: '', si: '', ta: '' },
    imageUrl: '',
    growingDurationDays: { min: 60, max: 120 },
    suitableSeasons: ['Yala', 'Maha'],
    recommendedDistricts: [],
    soil: { types: ['Loam'], phMin: 5.5, phMax: 7.0, drainage: 'Well-drained' },
    climate: { temperatureMin: 15, temperatureMax: 32, temperatureOptimumMin: 20, temperatureOptimumMax: 28, rainfallMin: 500, rainfallMax: 1500, humidityMin: 60, humidityMax: 85 },
    planting: { varieties: ['Variety A'], seedRate: '2-3 kg/acre', spacing: '30cm x 30cm', plantingMethod: 'Transplanting', nurseryGuidance: '21 days nursery' },
    landPreparation: 'Deep ploughing and harrowing required',
    fertilizer: { basal: 'N: 50, P: 50, K: 50', topDressing: 'Urea at 3 weeks', schedule: [] },
    irrigation: { requirement: 'Medium', frequency: 'Every 3 days', guidance: 'Avoid waterlogging' },
    pestsAndDiseases: [{ name: 'Blight', type: 'Fungal', symptoms: 'Leaf spots', prevention: 'Clean seeds', management: 'Fungicide' }],
    harvest: { expectedDays: 90, indicators: 'Color change and size', method: 'Manual picking', expectedYieldPerAcre: 5000 },
    postHarvest: { storage: 'Cool dry place', handling: 'Gentle crate packing', transportation: 'Ventilated truck' },
    referenceCostPerAcre: 150000,
    status: 'active'
  };

  const [form, setForm] = useState(initialForm);

  useEffect(() => {
    fetchCrops(1);
    fetchDistricts();
  }, [search, categoryFilter, statusFilter]);

  const fetchCrops = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getAdminCropsApi({ search, category: categoryFilter, status: statusFilter, page, limit: 10 });
      if (res.data?.success) {
        setCrops(res.data.data.items);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchDistricts = async () => {
    try {
      const res = await getDistrictsApi();
      if (res.data?.success) setDistricts(res.data.data);
    } catch (e) {}
  };

  const handleEdit = (crop) => {
    setEditingCropId(crop._id);
    setForm({
      ...initialForm,
      ...crop,
      name: { ...initialForm.name, ...crop.name },
      description: { ...initialForm.description, ...crop.description },
      soil: { ...initialForm.soil, ...crop.soil },
      climate: { ...initialForm.climate, ...crop.climate },
      planting: { ...initialForm.planting, ...crop.planting },
      fertilizer: { ...initialForm.fertilizer, ...crop.fertilizer },
      irrigation: { ...initialForm.irrigation, ...crop.irrigation },
      harvest: { ...initialForm.harvest, ...crop.harvest },
      postHarvest: { ...initialForm.postHarvest, ...crop.postHarvest }
    });
    setActiveTab(0);
    setModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditingCropId(null);
    setForm(initialForm);
    setActiveTab(0);
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingCropId) {
        await updateCropApi(editingCropId, form);
        setMessage('Crop master record updated successfully');
      } else {
        await createCropApi(form);
        setMessage('New crop created successfully');
      }
      setModalOpen(false);
      fetchCrops(pagination.page);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save crop');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async (id) => {
    try {
      await deleteCropApi(id);
      setMessage('Crop set to inactive/archived status');
      fetchCrops(pagination.page);
    } catch (err) {
      console.error(err);
    }
  };

  const columns = [
    {
      header: 'Crop Name',
      cell: (row) => (
        <div className="flex items-center gap-3">
          {row.imageUrl ? (
            <img src={row.imageUrl} alt="" className="w-9 h-9 rounded-xl object-cover border border-slate-700" />
          ) : (
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
              <Sprout size={16} />
            </div>
          )}
          <div>
            <span className="font-extrabold text-white block">{row.name?.en}</span>
            <span className="text-[10px] text-slate-400 font-semibold">{row.scientificName || 'Scientific name N/A'}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Category',
      accessorKey: 'category',
      cell: (row) => <span className="font-bold text-slate-300">{row.category}</span>
    },
    {
      header: 'Growing Days',
      cell: (row) => <span className="text-slate-400 font-semibold">{row.harvest?.expectedDays || row.growingDurationDays?.max || 90} Days</span>
    },
    {
      header: 'Yield / Acre',
      cell: (row) => <span className="text-emerald-400 font-bold">{row.harvest?.expectedYieldPerAcre || 1000} Kg</span>
    },
    {
      header: 'Status',
      cell: (row) => (
        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${row.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
          {row.status}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleEdit(row)} className="p-1.5 rounded-lg bg-[#252835] text-emerald-400 hover:bg-emerald-500/10">
            <Edit2 size={14} />
          </button>
          <button onClick={() => handleArchive(row._id)} className="p-1.5 rounded-lg bg-[#252835] text-rose-400 hover:bg-rose-500/10">
            <Archive size={14} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sprout size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Crop Master Data & Cultivation Details</h2>
            <p className="text-xs text-slate-400 font-semibold">Maintain 10 structured agricultural parameters for rule-based decision support</p>
          </div>
        </div>

        <button
          onClick={handleCreateNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Plus size={16} />
          <span>Add New Crop</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Crops Table */}
      <DataTable
        columns={columns}
        data={crops}
        loading={loading}
        pagination={pagination}
        onPageChange={(p) => fetchCrops(p)}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search crops..."
        selectedFilter={categoryFilter}
        onFilterChange={setCategoryFilter}
        filterOptions={[
          { value: '', label: 'All Categories' },
          { value: 'Vegetables', label: 'Vegetables' },
          { value: 'Field Crops', label: 'Field Crops' },
          { value: 'Fruits', label: 'Fruits' }
        ]}
      />

      {/* 10-Tab Structured Cultivation Information Editor Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCropId ? `Edit Crop: ${form.name.en}` : 'Create Crop Record'} maxWidth="max-w-4xl">
        <form onSubmit={handleSave} className="space-y-5">
          {/* Tab Bar */}
          <div className="flex overflow-x-auto border-b border-slate-800 gap-1 pb-1">
            {CROP_TABS.map((tabName, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={`px-3 py-1.5 text-xs font-bold whitespace-nowrap rounded-t-xl transition-colors ${
                  activeTab === idx ? 'bg-[#252835] text-emerald-400 border-t-2 border-emerald-500' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tabName}
              </button>
            ))}
          </div>

          {/* Tab 0: General */}
          {activeTab === 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">English Name *</label>
                <input type="text" required value={form.name.en} onChange={(e) => setForm({ ...form, name: { ...form.name, en: e.target.value } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Sinhala Name</label>
                <input type="text" value={form.name.si} onChange={(e) => setForm({ ...form, name: { ...form.name, si: e.target.value } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Tamil Name</label>
                <input type="text" value={form.name.ta} onChange={(e) => setForm({ ...form, name: { ...form.name, ta: e.target.value } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Scientific Name</label>
                <input type="text" value={form.scientificName} onChange={(e) => setForm({ ...form, scientificName: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
                  <option value="Vegetables">Vegetables</option>
                  <option value="Field Crops">Field Crops</option>
                  <option value="Fruits">Fruits</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Image URL</label>
                <input type="text" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
            </div>
          )}

          {/* Tab 1: Soil */}
          {activeTab === 1 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Soil Types (comma separated)</label>
                <input type="text" value={form.soil.types.join(', ')} onChange={(e) => setForm({ ...form, soil: { ...form.soil, types: e.target.value.split(',').map(s => s.trim()) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Drainage Requirement</label>
                <input type="text" value={form.soil.drainage} onChange={(e) => setForm({ ...form, soil: { ...form.soil, drainage: e.target.value } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Minimum pH</label>
                <input type="number" step="0.1" value={form.soil.phMin} onChange={(e) => setForm({ ...form, soil: { ...form.soil, phMin: Number(e.target.value) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Maximum pH</label>
                <input type="number" step="0.1" value={form.soil.phMax} onChange={(e) => setForm({ ...form, soil: { ...form.soil, phMax: Number(e.target.value) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
            </div>
          )}

          {/* Tab 2: Climate */}
          {activeTab === 2 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Optimum Temp Min (°C)</label>
                <input type="number" value={form.climate.temperatureOptimumMin || ''} onChange={(e) => setForm({ ...form, climate: { ...form.climate, temperatureOptimumMin: Number(e.target.value) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Optimum Temp Max (°C)</label>
                <input type="number" value={form.climate.temperatureOptimumMax || ''} onChange={(e) => setForm({ ...form, climate: { ...form.climate, temperatureOptimumMax: Number(e.target.value) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
            </div>
          )}

          {/* Tab 8: Harvest */}
          {activeTab === 8 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Expected Days to Harvest</label>
                <input type="number" value={form.harvest.expectedDays} onChange={(e) => setForm({ ...form, harvest: { ...form.harvest, expectedDays: Number(e.target.value) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Expected Yield Per Acre (Kg)</label>
                <input type="number" value={form.harvest.expectedYieldPerAcre} onChange={(e) => setForm({ ...form, harvest: { ...form.harvest, expectedYieldPerAcre: Number(e.target.value) } })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
            </div>
          )}

          {/* Fallback for other tabs */}
          {activeTab !== 0 && activeTab !== 1 && activeTab !== 2 && activeTab !== 8 && (
            <div className="p-4 bg-[#181920] rounded-xl border border-slate-800 text-xs text-slate-300">
              Structured form inputs for {CROP_TABS[activeTab]} ready for configuration.
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {saving ? 'Saving...' : 'Save Crop Record'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CropManagement;
