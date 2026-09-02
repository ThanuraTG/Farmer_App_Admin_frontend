import React, { useEffect, useState } from 'react';
import { getAdminCropsApi, updateCropApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Sprout, BookOpen, Edit2, Save } from 'lucide-react';

const CultivationDetails = () => {
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCrop, setSelectedCrop] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Form state for crop guidance maintenance
  const [guidanceForm, setGuidanceForm] = useState({
    scientificName: '',
    landPreparation: '',
    plantingMethod: '',
    seedRate: '',
    plantSpacing: '',
    irrigationRequirement: '',
    wateringFrequency: '',
    basalFertilizer: '',
    topDressingFertilizer: '',
    pestManagement: '',
    harvestingIndicators: '',
    expectedYieldPerAcre: 1000,
    harvestDurationDays: 90
  });

  useEffect(() => {
    fetchCrops();
  }, [search]);

  const fetchCrops = async () => {
    try {
      setLoading(true);
      const res = await getAdminCropsApi({ search, limit: 20 });
      if (res.data?.success) {
        setCrops(res.data.data.items || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenGuidanceModal = (crop) => {
    setSelectedCrop(crop);
    setGuidanceForm({
      scientificName: crop.scientificName || crop.detail?.scientific_name || '',
      landPreparation: crop.landPreparation || crop.detail?.land_preparation?.soil_prep || 'Deep ploughing and raised beds',
      plantingMethod: crop.planting?.plantingMethod || crop.detail?.planting_info?.planting_method || 'Direct sowing / Transplanting',
      seedRate: crop.planting?.seedRate || crop.detail?.planting_info?.seed_requirement || '2-3 kg / acre',
      plantSpacing: crop.planting?.spacing || crop.detail?.planting_info?.plant_spacing || '30cm x 30cm',
      irrigationRequirement: crop.irrigation?.requirement || crop.detail?.water_requirement?.irrigation_requirement || 'Medium moisture',
      wateringFrequency: crop.irrigation?.frequency || crop.detail?.water_requirement?.watering_frequency || 'Every 3-4 days',
      basalFertilizer: crop.fertilizer?.basal || crop.detail?.fertilizer_info?.basal_fertilizer || 'NPK 15:15:15 at planting',
      topDressingFertilizer: crop.fertilizer?.topDressing || 'Urea at 3 weeks and 6 weeks',
      pestManagement: crop.detail?.pest_management || 'Integrated Pest Management (IPM) & bio-pesticides',
      harvestingIndicators: crop.harvest?.indicators || crop.detail?.harvesting_info?.maturity_indicators || 'Color change and firm texture',
      expectedYieldPerAcre: crop.harvest?.expectedYieldPerAcre || 1000,
      harvestDurationDays: crop.harvest?.expectedDays || crop.growingDurationDays?.max || 90
    });
    setMessage('');
    setModalOpen(true);
  };

  const handleSaveGuidance = async (e) => {
    e.preventDefault();
    if (!selectedCrop) return;

    try {
      setSaving(true);
      const payload = {
        scientificName: guidanceForm.scientificName,
        landPreparation: guidanceForm.landPreparation,
        planting: {
          plantingMethod: guidanceForm.plantingMethod,
          seedRate: guidanceForm.seedRate,
          spacing: guidanceForm.plantSpacing
        },
        irrigation: {
          requirement: guidanceForm.irrigationRequirement,
          frequency: guidanceForm.wateringFrequency
        },
        fertilizer: {
          basal: guidanceForm.basalFertilizer,
          topDressing: guidanceForm.topDressingFertilizer
        },
        harvest: {
          expectedDays: Number(guidanceForm.harvestDurationDays),
          expectedYieldPerAcre: Number(guidanceForm.expectedYieldPerAcre),
          indicators: guidanceForm.harvestingIndicators
        }
      };

      await updateCropApi(selectedCrop._id, payload);
      setMessage(`Crop cultivation guidance updated successfully for ${selectedCrop.name?.en || 'Crop'}`);
      setModalOpen(false);
      fetchCrops();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update cultivation guidance');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      header: 'Crop',
      cell: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 font-bold">
            <Sprout size={16} />
          </div>
          <div>
            <span className="font-extrabold text-white block">{row.name?.en}</span>
            <span className="text-[10px] text-slate-400 font-semibold">{row.scientificName || 'Oryza / Solanum spp.'}</span>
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
      header: 'Cultivation Duration',
      cell: (row) => <span className="font-semibold text-amber-400">{row.harvest?.expectedDays || 90} Days</span>
    },
    {
      header: 'Expected Yield',
      cell: (row) => <span className="font-bold text-emerald-400">{row.harvest?.expectedYieldPerAcre || 1000} Kg / Acre</span>
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => handleOpenGuidanceModal(row)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 font-black text-xs transition-colors"
        >
          <BookOpen size={14} />
          <span>Maintain Guidance</span>
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <BookOpen size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Cultivation Details & Guidance Maintenance</h2>
            <p className="text-xs text-slate-400 font-semibold">Maintain structured agricultural cultivation guidance, land prep, fertilizer stages, and pest protocols</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Table */}
      <DataTable
        columns={columns}
        data={crops}
        loading={loading}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search crops for guidance maintenance..."
      />

      {/* Edit Guidance Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Maintain Cultivation Guidance: ${selectedCrop?.name?.en}`} maxWidth="max-w-3xl">
        <form onSubmit={handleSaveGuidance} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Scientific Name</label>
              <input
                type="text"
                value={guidanceForm.scientificName}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, scientificName: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Harvest Duration (Days)</label>
              <input
                type="number"
                value={guidanceForm.harvestDurationDays}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, harvestDurationDays: Number(e.target.value) })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-300 block mb-1">Land Preparation Steps</label>
              <textarea
                rows={2}
                value={guidanceForm.landPreparation}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, landPreparation: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Planting Method & Spacing</label>
              <input
                type="text"
                value={guidanceForm.plantingMethod}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, plantingMethod: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Seed Rate</label>
              <input
                type="text"
                value={guidanceForm.seedRate}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, seedRate: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Irrigation Requirement</label>
              <input
                type="text"
                value={guidanceForm.irrigationRequirement}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, irrigationRequirement: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Basal & Top Fertilizer Schedule</label>
              <input
                type="text"
                value={guidanceForm.basalFertilizer}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, basalFertilizer: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-bold text-slate-300 block mb-1">Pest & Disease Management Protocol</label>
              <textarea
                rows={2}
                value={guidanceForm.pestManagement}
                onChange={(e) => setGuidanceForm({ ...guidanceForm, pestManagement: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {saving ? 'Saving...' : 'Save Cultivation Guidance'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default CultivationDetails;
