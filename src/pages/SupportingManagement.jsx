import React, { useEffect, useState } from 'react';
import { getAdminNotificationsApi, createNotificationApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Bell, Plus, Megaphone, ShieldAlert, Sparkles, Send } from 'lucide-react';

const SupportingManagement = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const [form, setForm] = useState({
    title: '',
    message: '',
    type: 'general',
    audience: 'all'
  });

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const res = await getAdminNotificationsApi();
      if (res.data?.success) {
        setNotifications(res.data.data.items || res.data.data || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSendNotification = async (e) => {
    e.preventDefault();
    if (!form.title) return;

    try {
      setSaving(true);
      await createNotificationApi(form);
      setMessage('Notification broadcast created successfully');
      setModalOpen(false);
      setForm({ title: '', message: '', type: 'general', audience: 'all' });
      fetchNotifications();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to send notification');
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    {
      header: 'Title / Headline',
      cell: (row) => (
        <div>
          <span className="font-extrabold text-white block">{row.title}</span>
          <span className="text-[10px] text-slate-400 font-semibold">{row.message || row.title}</span>
        </div>
      )
    },
    {
      header: 'Type',
      cell: (row) => (
        <span className="px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
          {row.type || 'General'}
        </span>
      )
    },
    {
      header: 'Audience',
      cell: (row) => <span className="font-bold text-slate-300 uppercase text-[10px]">{row.audience || 'All Farmers'}</span>
    },
    {
      header: 'Date Broadcast',
      cell: (row) => <span className="text-slate-400 font-semibold">{new Date(row.createdAt || row.sent_at || Date.now()).toLocaleDateString()}</span>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex items-center justify-between bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Bell size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Supporting Management & System Content</h2>
            <p className="text-xs text-slate-400 font-semibold">Manage relevant agricultural advisories, system notifications, and farmer broadcast alerts</p>
          </div>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Plus size={16} />
          <span>New Notification Broadcast</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Notifications Table */}
      <DataTable
        columns={columns}
        data={notifications}
        loading={loading}
        emptyMessage="No broadcast notifications sent yet"
      />

      {/* Broadcast Modal */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create System Notification Broadcast" maxWidth="max-w-md">
        <form onSubmit={handleSendNotification} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Title / Headline *</label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. Green Chilli prices surged by 20% at Dambulla"
              className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Message Content</label>
            <textarea
              rows={3}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Detailed notification guidance message for farmers..."
              className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Notification Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="general">General</option>
                <option value="price_alert">Price Alert</option>
                <option value="weather_alert">Weather Alert</option>
                <option value="advisory">Crop Advisory</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Audience</label>
              <select
                value={form.audience}
                onChange={(e) => setForm({ ...form, audience: e.target.value })}
                className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
              >
                <option value="all">All Farmers</option>
                <option value="farmers">Active Farmers</option>
                <option value="specific">Specific Region</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400 flex items-center gap-1.5">
              <Send size={14} />
              <span>{saving ? 'Broadcasting...' : 'Send Broadcast'}</span>
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default SupportingManagement;
