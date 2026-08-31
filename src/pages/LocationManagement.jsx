import React, { useEffect, useState } from 'react';
import {
  getProvincesApi,
  createProvinceApi,
  getDistrictsApi,
  createDistrictApi,
  getDivisionsApi,
  createDivisionApi
} from '../api/apiServices';
import Modal from '../components/Modal';
import { MapPin, Plus, Building, Layers } from 'lucide-react';

const LocationManagement = () => {
  const [activeTab, setActiveTab] = useState('provinces');
  const [provinces, setProvinces] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [divisions, setDivisions] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedProvinceId, setSelectedProvinceId] = useState('');
  const [selectedDistrictId, setSelectedDistrictId] = useState('');

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [formData, setFormData] = useState({ nameEn: '', nameSi: '', nameTa: '', code: '', provinceId: '', districtId: '' });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchLocations();
  }, [activeTab, selectedProvinceId, selectedDistrictId]);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      if (activeTab === 'provinces') {
        const res = await getProvincesApi();
        if (res.data?.success) setProvinces(res.data.data);
      } else if (activeTab === 'districts') {
        const res = await getDistrictsApi({ provinceId: selectedProvinceId });
        if (res.data?.success) setDistricts(res.data.data);
      } else if (activeTab === 'divisions') {
        const res = await getDivisionsApi({ districtId: selectedDistrictId });
        if (res.data?.success) setDivisions(res.data.data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLocation = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (activeTab === 'provinces') {
        await createProvinceApi({ name: { en: formData.nameEn, si: formData.nameSi, ta: formData.nameTa }, code: formData.code });
      } else if (activeTab === 'districts') {
        await createDistrictApi({ name: { en: formData.nameEn, si: formData.nameSi, ta: formData.nameTa }, provinceId: formData.provinceId, code: formData.code });
      } else if (activeTab === 'divisions') {
        await createDivisionApi({ name: { en: formData.nameEn, si: formData.nameSi, ta: formData.nameTa }, districtId: formData.districtId });
      }
      setMessage(`${activeTab.slice(0, -1)} added successfully`);
      setModalOpen(false);
      fetchLocations();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to create location record');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <MapPin size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Sri Lanka Location Hierarchy</h2>
            <p className="text-xs text-slate-400 font-semibold">Provinces → Districts → Divisional Secretariats</p>
          </div>
        </div>

        <button
          onClick={() => {
            setFormData({ nameEn: '', nameSi: '', nameTa: '', code: '', provinceId: '', districtId: '' });
            setMessage('');
            setModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Plus size={16} />
          <span>Add New {activeTab === 'provinces' ? 'Province' : activeTab === 'districts' ? 'District' : 'Division'}</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab('provinces')}
          className={`px-5 py-3 text-xs font-black tracking-wider uppercase border-b-2 transition-colors ${
            activeTab === 'provinces' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Provinces
        </button>
        <button
          onClick={() => setActiveTab('districts')}
          className={`px-5 py-3 text-xs font-black tracking-wider uppercase border-b-2 transition-colors ${
            activeTab === 'districts' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Districts
        </button>
        <button
          onClick={() => setActiveTab('divisions')}
          className={`px-5 py-3 text-xs font-black tracking-wider uppercase border-b-2 transition-colors ${
            activeTab === 'divisions' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          Divisional Areas
        </button>
      </div>

      {/* Content View */}
      <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl">
        {loading ? (
          <div className="text-center py-12">
            <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
            <p className="text-xs font-bold text-slate-400 mt-2">Loading location data...</p>
          </div>
        ) : activeTab === 'provinces' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {provinces.map((p) => (
              <div key={p._id} className="p-4 bg-[#181920] border border-slate-800 rounded-xl">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white">{p.name?.en}</h4>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">{p.code}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-semibold">{p.name?.si} | {p.name?.ta}</p>
              </div>
            ))}
          </div>
        ) : activeTab === 'districts' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {districts.map((d) => (
              <div key={d._id} className="p-4 bg-[#181920] border border-slate-800 rounded-xl">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-black text-white">{d.name?.en}</h4>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">{d.code || 'DST'}</span>
                </div>
                <p className="text-xs text-slate-400 mt-1 font-semibold">{d.provinceId?.name?.en || 'Province'}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {divisions.map((div) => (
              <div key={div._id} className="p-3 bg-[#181920] border border-slate-800 rounded-xl">
                <h4 className="text-xs font-extrabold text-white">{div.name?.en}</h4>
                <p className="text-[10px] text-slate-500 mt-0.5 font-semibold">{div.districtId?.name?.en}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Creation Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={`Add ${activeTab.slice(0, -1)}`}>
        <form onSubmit={handleCreateLocation} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">English Name *</label>
            <input
              type="text"
              required
              value={formData.nameEn}
              onChange={(e) => setFormData({ ...formData, nameEn: e.target.value })}
              className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Sinhala Name</label>
            <input
              type="text"
              value={formData.nameSi}
              onChange={(e) => setFormData({ ...formData, nameSi: e.target.value })}
              className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Tamil Name</label>
            <input
              type="text"
              value={formData.nameTa}
              onChange={(e) => setFormData({ ...formData, nameTa: e.target.value })}
              className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          {activeTab !== 'divisions' && (
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Location Code</label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white uppercase"
              />
            </div>
          )}

          {activeTab === 'districts' && (
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Belongs to Province *</label>
              <select
                required
                value={formData.provinceId}
                onChange={(e) => setFormData({ ...formData, provinceId: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="">Select Province</option>
                {provinces.map((p) => (
                  <option key={p._id} value={p._id}>{p.name?.en}</option>
                ))}
              </select>
            </div>
          )}

          {activeTab === 'divisions' && (
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Belongs to District *</label>
              <select
                required
                value={formData.districtId}
                onChange={(e) => setFormData({ ...formData, districtId: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs text-white"
              >
                <option value="">Select District</option>
                {districts.map((d) => (
                  <option key={d._id} value={d._id}>{d.name?.en}</option>
                ))}
              </select>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {saving ? 'Saving...' : 'Save Location'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default LocationManagement;
