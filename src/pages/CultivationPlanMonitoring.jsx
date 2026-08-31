import React, { useEffect, useState } from 'react';
import { getAdminCultivationPlansApi, updateCultivationPlanStatusApi, getAdminCropsApi, getDistrictsApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { CalendarCheck, Filter, CheckCircle, Clock } from 'lucide-react';

const CultivationPlanMonitoring = () => {
  const [plans, setPlans] = useState([]);
  const [crops, setCrops] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Status Change Modal
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [newStatus, setNewStatus] = useState('active');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPlans(1);
    fetchCropsAndDistricts();
  }, [selectedCrop, selectedDistrict, selectedStatus]);

  const fetchPlans = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getAdminCultivationPlansApi({ cropId: selectedCrop, districtId: selectedDistrict, status: selectedStatus, page, limit: 10 });
      if (res.data?.success) {
        setPlans(res.data.data.items);
        setPagination(res.data.data.pagination);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCropsAndDistricts = async () => {
    try {
      const [cRes, dRes] = await Promise.all([getAdminCropsApi(), getDistrictsApi()]);
      if (cRes.data?.success) setCrops(cRes.data.data.items || []);
      if (dRes.data?.success) setDistricts(dRes.data.data || []);
    } catch (e) {}
  };

  const handleStatusUpdate = async () => {
    if (!selectedPlan) return;
    try {
      setUpdating(true);
      const res = await updateCultivationPlanStatusApi(selectedPlan._id, newStatus);
      if (res.data?.success) {
        setMessage('Cultivation plan status updated successfully');
        setSelectedPlan(null);
        fetchPlans(pagination.page);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update plan status');
    } finally {
      setUpdating(false);
    }
  };

  const columns = [
    {
      header: 'Farmer',
      cell: (row) => (
        <div>
          <span className="font-extrabold text-white block">{row.farmerId?.fullName || 'Farmer'}</span>
          <span className="text-[10px] text-emerald-400 font-semibold">{row.farmerId?.mobile || ''}</span>
        </div>
      )
    },
    {
      header: 'Crop',
      cell: (row) => <span className="font-bold text-white">{row.cropId?.name?.en || 'Crop'}</span>
    },
    {
      header: 'District',
      cell: (row) => <span className="font-semibold text-slate-300">{row.districtId?.name?.en || 'District'}</span>
    },
    {
      header: 'Land Area',
      cell: (row) => <span className="font-bold text-slate-200">{row.normalizedLandSizeAcres} Acres</span>
    },
    {
      header: 'Planting Date',
      cell: (row) => <span className="text-slate-400 font-semibold">{new Date(row.plantingDate).toLocaleDateString()}</span>
    },
    {
      header: 'Expected Harvest',
      cell: (row) => <span className="text-amber-400 font-bold">{new Date(row.expectedHarvestDate).toLocaleDateString()}</span>
    },
    {
      header: 'Expected Yield',
      cell: (row) => <span className="font-black text-emerald-400">{row.expectedYieldKg} Kg</span>
    },
    {
      header: 'Status',
      cell: (row) => (
        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${row.status === 'active' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : row.status === 'harvesting' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
          {row.status}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => {
            setSelectedPlan(row);
            setNewStatus(row.status || 'planned');
            setMessage('');
          }}
          className="px-3 py-1.5 rounded-xl bg-[#252835] border border-slate-700/60 text-slate-300 hover:text-emerald-400 text-xs font-bold transition-colors"
        >
          Update Status
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <CalendarCheck size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Farmer Cultivation Plan Monitoring</h2>
            <p className="text-xs text-slate-400 font-semibold">Monitor registered farmers' submitted cultivation schedules, land extents, and expected yields</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-4 bg-[#1e202a] border border-slate-800/80 p-4 rounded-2xl">
        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Crop Filter</label>
          <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Crops</option>
            {crops.map((c) => (
              <option key={c._id} value={c._id}>{c.name?.en}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">District Filter</label>
          <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Districts</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>{d.name?.en}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Status Filter</label>
          <select value={selectedStatus} onChange={(e) => setSelectedStatus(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Statuses</option>
            <option value="planned">Planned</option>
            <option value="active">Active</option>
            <option value="harvesting">Harvesting</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {/* Cultivation Plans Data Table */}
      <DataTable columns={columns} data={plans} loading={loading} pagination={pagination} onPageChange={(p) => fetchPlans(p)} emptyMessage="No cultivation plans found" />

      {/* Status Update Modal */}
      <Modal isOpen={!!selectedPlan} onClose={() => setSelectedPlan(null)} title="Update Cultivation Plan Status">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Plan Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-bold"
            >
              <option value="planned">Planned</option>
              <option value="active">Active</option>
              <option value="harvesting">Harvesting</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button onClick={() => setSelectedPlan(null)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button onClick={handleStatusUpdate} disabled={updating} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {updating ? 'Updating...' : 'Save Status'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default CultivationPlanMonitoring;
