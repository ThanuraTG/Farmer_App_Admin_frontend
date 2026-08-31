import React, { useEffect, useState } from 'react';
import {
  getAdminEconomicCentresApi,
  createEconomicCentreApi,
  updateEconomicCentreApi,
  deleteEconomicCentreApi,
  getDistrictsApi
} from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Building2, Plus, Edit2, Archive } from 'lucide-react';

const EconomicCentreManagement = () => {
  const [centres, setCentres] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ name: '', districtId: '', address: '', active: true });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchCentres();
    fetchDistricts();
  }, []);

  const fetchCentres = async () => {
    try {
      setLoading(true);
      const res = await getAdminEconomicCentresApi();
      if (res.data?.success) setCentres(res.data.data);
    } catch (e) {
      console.error(e);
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

  const handleOpenCreate = () => {
    setEditingId(null);
    setForm({ name: '', districtId: '', address: '', active: true });
    setModalOpen(true);
  };

  const handleOpenEdit = (c) => {
    setEditingId(c._id);
    setForm({ name: c.name, districtId: c.districtId?._id || c.districtId || '', address: c.address || '', active: c.active !== false });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      if (editingId) {
        await updateEconomicCentreApi(editingId, form);
        setMessage('Economic Centre updated');
      } else {
        await createEconomicCentreApi(form);
        setMessage('Economic Centre created');
      }
      setModalOpen(false);
      fetchCentres();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save economic centre');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async (id) => {
    try {
      await deleteEconomicCentreApi(id);
      setMessage('Economic Centre deactivated');
      fetchCentres();
    } catch (err) {}
  };

  const columns = [
    {
      header: 'Centre Name',
      cell: (row) => <span className="font-extrabold text-white">{row.name}</span>
    },
    {
      header: 'District',
      cell: (row) => <span className="font-bold text-emerald-400">{row.districtId?.name?.en || row.districtName || 'N/A'}</span>
    },
    {
      header: 'Address / Location',
      accessorKey: 'address',
      cell: (row) => <span className="text-slate-400 font-semibold">{row.address || 'N/A'}</span>
    },
    {
      header: 'Status',
      cell: (row) => (
        <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${row.active !== false ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-slate-500/10 text-slate-400 border-slate-500/20'}`}>
          {row.active !== false ? 'Active' : 'Inactive'}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <button onClick={() => handleOpenEdit(row)} className="p-1.5 rounded-lg bg-[#252835] text-emerald-400 hover:bg-emerald-500/10">
            <Edit2 size={14} />
          </button>
          <button onClick={() => handleDeactivate(row._id)} className="p-1.5 rounded-lg bg-[#252835] text-rose-400 hover:bg-rose-500/10">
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
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Building2 size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Economic Centres Management</h2>
            <p className="text-xs text-slate-400 font-semibold">Maintain major wholesale market hubs (Dambulla, Meegoda, Pettah, etc.)</p>
          </div>
        </div>

        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Plus size={16} />
          <span>Add Economic Centre</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Table */}
      <DataTable columns={columns} data={centres} loading={loading} emptyMessage="No economic centres registered" />

      {/* Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editingId ? 'Edit Economic Centre' : 'Add Economic Centre'}>
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Centre Name *</label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">District *</label>
            <select
              required
              value={form.districtId}
              onChange={(e) => setForm({ ...form, districtId: e.target.value })}
              className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
            >
              <option value="">Select District</option>
              {districts.map((d) => (
                <option key={d._id} value={d._id}>{d.name?.en}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Address / Description</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white"
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {saving ? 'Saving...' : 'Save Centre'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default EconomicCentreManagement;
