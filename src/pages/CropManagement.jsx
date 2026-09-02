import { Archive, Edit2, Eye, Plus, Sprout } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createCropApi, deleteCropApi, getAdminCropsApi, updateCropApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';

const CROP_TABS = [
  'General', 'Soil', 'Climate', 'Land Prep', 'Planting', 'Fertilizer', 'Irrigation', 'Pests & Diseases', 'Harvest', 'Post-Harvest'
];

const CATEGORY_BADGE_STYLES = {
  'Paddy / Cereals': 'bg-blue-500/15 text-blue-300 border-blue-400/30',
  'Field Crops / Other Food Crops': 'bg-amber-500/15 text-amber-300 border-amber-400/30',
  Vegetables: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30',
  Fruits: 'bg-rose-500/15 text-rose-300 border-rose-400/30',
  'Plantation / Export Crops': 'bg-purple-500/15 text-purple-300 border-purple-400/30',
  'Spices / Medicinal Crops': 'bg-orange-500/15 text-orange-300 border-orange-400/30',
  default: 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30'
};

const CropManagement = () => {
  const [crops, setCrops] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  // Editor Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [editingCropId, setEditingCropId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [viewingCrop, setViewingCrop] = useState(null);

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

  const fetchCrops = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getAdminCropsApi({ search, category: categoryFilter, page, limit: 10 });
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

  useEffect(() => {
    let cancelled = false;

    const loadCrops = async () => {
      try {
        setLoading(true);
        const res = await getAdminCropsApi({ search, category: categoryFilter, page: 1, limit: 10 });
        if (!cancelled && res.data?.success) {
          setCrops(res.data.data.items);
          setPagination(res.data.data.pagination);
        }
      } catch (err) {
        if (!cancelled) console.error(err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadCrops();
    return () => { cancelled = true; };
  }, [search, categoryFilter]);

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

  const formatValue = (value, fallback = 'Not provided') => {
    if (Array.isArray(value)) return value.length ? value.join(', ') : fallback;
    if (value === null || value === undefined || value === '') return fallback;
    return String(value);
  };

  const getCropDetails = (crop) => [
    ['Description', crop.description?.en || crop.description, 'col-span-2'],
    ['Suitable climate', crop.climate ? `Temperature ${formatValue(crop.climate.temperatureMin)}-${formatValue(crop.climate.temperatureMax)} °C; rainfall ${formatValue(crop.climate.rainfallMin)}-${formatValue(crop.climate.rainfallMax)} mm; humidity ${formatValue(crop.climate.humidityMin)}-${formatValue(crop.climate.humidityMax)}%` : null],
    ['Suitable soil', crop.soil ? `${formatValue(crop.soil.types)}; pH ${formatValue(crop.soil.phMin)}-${formatValue(crop.soil.phMax)}; ${formatValue(crop.soil.drainage)}` : null],
    ['Planting season', formatValue(crop.suitableSeasons)],
    ['Growing period', crop.growingDurationDays ? `${formatValue(crop.growingDurationDays.min)}-${formatValue(crop.growingDurationDays.max)} days` : null],
    ['Water requirements', crop.irrigation ? `${formatValue(crop.irrigation.requirement)}; ${formatValue(crop.irrigation.frequency)}; ${formatValue(crop.irrigation.guidance)}` : null],
    ['Land preparation', crop.landPreparation],
    ['Planting method', crop.planting?.plantingMethod],
    ['Spacing', crop.planting?.spacing],
    ['Harvesting period', crop.harvest ? `${formatValue(crop.harvest.expectedDays)} days; ${formatValue(crop.harvest.indicators)}` : null]
  ];

  const columns = [
    {
      header: 'Crop ID',
      cell: (row) => <span className="font-mono font-bold text-emerald-400">{row.cropCode || row._id}</span>,
      className: 'min-w-[110px]'
    },
    {
      header: 'Crop Name',
      cell: (row) => (
        <div className="flex items-center gap-3 min-w-[210px]">
          {row.imageUrl ? (
            <img
              src={row.imageUrl}
              alt={row.name?.en || row.name || 'Crop'}
              className="w-11 h-11 rounded-xl object-cover border border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
              <Sprout size={18} />
            </div>
          )}
          <div>
            <span className="font-extrabold text-white block">{row.name?.en || row.name}</span>
            <span className="text-[10px] text-slate-400 font-semibold">{row.name?.si || 'Sinhala name N/A'}</span>
          </div>
        </div>
      )
    },
    {
      header: 'Category',
      accessorKey: 'category',
      cell: (row) => (
        <span className={`inline-flex max-w-[190px] rounded-full border px-3 py-1.5 text-[10px] font-black leading-tight ${CATEGORY_BADGE_STYLES[row.category] || CATEGORY_BADGE_STYLES.default}`}>
          {row.category}
        </span>
      )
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
      header: 'Action',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setViewingCrop(row)}
            className="p-1.5 rounded-lg bg-[#252835] text-sky-400 hover:bg-sky-500/10"
            title="View crop details"
            aria-label={`View ${row.name?.en || 'crop'} details`}
          >
            <Eye size={14} />
          </button>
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
          { value: 'Paddy / Cereals', label: 'Paddy / Cereals' },
          { value: 'Field Crops / Other Food Crops', label: 'Field Crops / Other Food Crops' },
          { value: 'Vegetables', label: 'Vegetables' },
          { value: 'Fruits', label: 'Fruits' },
          { value: 'Plantation / Export Crops', label: 'Plantation / Export Crops' },
          { value: 'Spices / Medicinal Crops', label: 'Spices / Medicinal Crops' }
        ]}
      />

      {viewingCrop && (
        <Modal
          isOpen={Boolean(viewingCrop)}
          onClose={() => setViewingCrop(null)}
          title={`${viewingCrop.name?.en || viewingCrop.name || 'Crop'} Details`}
          maxWidth="max-w-3xl"
        >
          <div className="space-y-5">
            <div className="flex items-start gap-4 rounded-2xl border border-slate-700/70 bg-[#222430] p-4">
              {viewingCrop.imageUrl ? (
                <img
                  src={viewingCrop.imageUrl}
                  alt={viewingCrop.name?.en || 'Crop'}
                  className="h-24 w-28 shrink-0 rounded-xl border border-slate-700 object-cover"
                />
              ) : (
                <div className="flex h-24 w-28 shrink-0 items-center justify-center rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">
                  <Sprout size={30} />
                </div>
              )}
              <div className="min-w-0">
                <p className="font-mono text-xs font-bold text-emerald-400">{viewingCrop.cropCode}</p>
                <h3 className="mt-1 text-xl font-black text-white">{viewingCrop.name?.en || viewingCrop.name}</h3>
                <p className="text-sm text-slate-400">{viewingCrop.name?.si || 'Sinhala name N/A'}</p>
                <span className={`mt-3 inline-flex rounded-full border px-3 py-1 text-[10px] font-black ${CATEGORY_BADGE_STYLES[viewingCrop.category] || CATEGORY_BADGE_STYLES.default}`}>
                  {viewingCrop.category}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {getCropDetails(viewingCrop).map(([label, value, span]) => (
                <div key={label} className={`rounded-xl border border-slate-800 bg-[#181920] p-3 ${span || ''}`}>
                  <p className="text-[10px] font-black uppercase tracking-wide text-emerald-400">{label}</p>
                  <p className="mt-1 text-xs font-semibold leading-relaxed text-slate-200">{formatValue(value)}</p>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-4">
              <span className={`rounded-full border px-3 py-1.5 text-[10px] font-black uppercase ${viewingCrop.status === 'active' ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-300' : 'border-slate-500/30 bg-slate-500/15 text-slate-300'}`}>
                {viewingCrop.status}
              </span>
              <button
                type="button"
                onClick={() => { setViewingCrop(null); handleEdit(viewingCrop); }}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2 text-xs font-black text-slate-950 hover:bg-emerald-400"
              >
                <Edit2 size={14} />
                Edit crop
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* 10-Tab Structured Cultivation Information Editor Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingCropId ? `Edit Crop: ${form.name.en || form.name}` : 'Create Crop Record'} maxWidth="max-w-4xl">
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
                <input type="text" required value={form.name.en || (typeof form.name === 'string' ? form.name : '')} onChange={(e) => setForm({ ...form, name: typeof form.name === 'object' ? { ...form.name, en: e.target.value } : e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Sinhala Name</label>
                <input type="text" value={form.name.si || form.nameSi || ''} onChange={(e) => setForm({ ...form, nameSi: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Tamil Name</label>
                <input type="text" value={form.name.ta || form.nameTa || ''} onChange={(e) => setForm({ ...form, nameTa: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Scientific Name</label>
                <input type="text" value={form.scientificName} onChange={(e) => setForm({ ...form, scientificName: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">Category *</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
                  <option value="Paddy / Cereals">Paddy / Cereals</option>
                  <option value="Field Crops / Other Food Crops">Field Crops / Other Food Crops</option>
                  <option value="Vegetables">Vegetables</option>
                  <option value="Fruits">Fruits</option>
                  <option value="Plantation / Export Crops">Plantation / Export Crops</option>
                  <option value="Spices / Medicinal Crops">Spices / Medicinal Crops</option>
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
