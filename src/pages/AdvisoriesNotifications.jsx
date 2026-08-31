import React, { useEffect, useState } from 'react';
import {
  getAdminAdvisoriesApi,
  createAdvisoryApi,
  deleteAdvisoryApi,
  getAdminNotificationsApi,
  createNotificationApi,
  deleteNotificationApi,
  getDistrictsApi,
  getWeatherForecastApi
} from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { CloudSun, Bell, AlertTriangle, Plus, Trash2, Send } from 'lucide-react';

const AdvisoriesNotifications = () => {
  const [activeTab, setActiveTab] = useState('advisories');
  const [districts, setDistricts] = useState([]);
  const [selectedWeatherDistrict, setSelectedWeatherDistrict] = useState('');
  const [weatherData, setWeatherData] = useState(null);

  // Advisories List
  const [advisories, setAdvisories] = useState([]);
  const [advModalOpen, setAdvModalOpen] = useState(false);
  const [advForm, setAdvForm] = useState({ title: '', message: '', category: 'General', severity: 'info', active: true });

  // Notifications List
  const [notifications, setNotifications] = useState([]);
  const [notifModalOpen, setNotifModalOpen] = useState(false);
  const [notifForm, setNotifForm] = useState({ title: '', message: '', type: 'general', audience: 'all', active: true });

  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchDistricts();
    fetchData();
  }, [activeTab]);

  useEffect(() => {
    if (selectedWeatherDistrict) {
      fetchWeather(selectedWeatherDistrict);
    }
  }, [selectedWeatherDistrict]);

  const fetchDistricts = async () => {
    try {
      const res = await getDistrictsApi();
      if (res.data?.success) {
        const dList = res.data.data || [];
        setDistricts(dList);
        if (dList.length > 0) setSelectedWeatherDistrict(dList[0]._id);
      }
    } catch (e) {}
  };

  const fetchWeather = async (dId) => {
    try {
      const res = await getWeatherForecastApi(dId);
      if (res.data?.success) setWeatherData(res.data.data);
    } catch (e) {
      setWeatherData(null);
    }
  };

  const fetchData = async () => {
    try {
      setLoading(true);
      if (activeTab === 'advisories') {
        const res = await getAdminAdvisoriesApi();
        if (res.data?.success) setAdvisories(res.data.data);
      } else if (activeTab === 'notifications') {
        const res = await getAdminNotificationsApi();
        if (res.data?.success) setNotifications(res.data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAdvisory = async (e) => {
    e.preventDefault();
    try {
      await createAdvisoryApi(advForm);
      setMessage('Agricultural Advisory published');
      setAdvModalOpen(false);
      fetchData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to publish advisory');
    }
  };

  const handleCreateNotification = async (e) => {
    e.preventDefault();
    try {
      await createNotificationApi(notifForm);
      setMessage('Notification broadcasted successfully');
      setNotifModalOpen(false);
      fetchData();
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to broadcast notification');
    }
  };

  const handleDeleteAdvisory = async (id) => {
    try {
      await deleteAdvisoryApi(id);
      setMessage('Advisory deleted');
      fetchData();
    } catch (e) {}
  };

  const handleDeleteNotification = async (id) => {
    try {
      await deleteNotificationApi(id);
      setMessage('Notification deleted');
      fetchData();
    } catch (e) {}
  };

  const advisoryColumns = [
    { header: 'Title', cell: (row) => <span className="font-black text-white">{row.title}</span> },
    { header: 'Category', cell: (row) => <span className="font-bold text-emerald-400">{row.category}</span> },
    { header: 'Severity', cell: (row) => <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase ${row.severity === 'urgent' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'}`}>{row.severity}</span> },
    { header: 'Published Date', cell: (row) => <span className="text-slate-400 text-xs">{new Date(row.createdAt).toLocaleDateString()}</span> },
    { header: 'Actions', cell: (row) => <button onClick={() => handleDeleteAdvisory(row._id)} className="p-1.5 bg-[#252835] text-rose-400 hover:bg-rose-500/10 rounded-lg"><Trash2 size={14} /></button> }
  ];

  const notificationColumns = [
    { header: 'Notification Title', cell: (row) => <span className="font-black text-white">{row.title}</span> },
    { header: 'Message', cell: (row) => <span className="text-slate-300 text-xs">{row.message}</span> },
    { header: 'Type', cell: (row) => <span className="font-bold text-amber-400 uppercase text-[10px]">{row.type}</span> },
    { header: 'Audience', cell: (row) => <span className="text-emerald-400 font-extrabold uppercase text-[10px]">{row.audience}</span> },
    { header: 'Actions', cell: (row) => <button onClick={() => handleDeleteNotification(row._id)} className="p-1.5 bg-[#252835] text-rose-400 hover:bg-rose-500/10 rounded-lg"><Trash2 size={14} /></button> }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <CloudSun size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Weather Forecast & Agricultural Advisories / Notifications</h2>
            <p className="text-xs text-slate-400 font-semibold">Monitor weather forecasts and broadcast agricultural advisories or push alerts to farmers</p>
          </div>
        </div>

        <button
          onClick={() => {
            if (activeTab === 'advisories') setAdvModalOpen(true);
            else if (activeTab === 'notifications') setNotifModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <Plus size={16} />
          <span>{activeTab === 'advisories' ? 'Publish Advisory' : 'Broadcast Notification'}</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Weather Viewer Box */}
      <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Live District Weather Forecast (External API Integration)</h3>
          <select value={selectedWeatherDistrict} onChange={(e) => setSelectedWeatherDistrict(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-1.5 text-xs text-white">
            {districts.map((d) => (
              <option key={d._id} value={d._id}>{d.name?.en}</option>
            ))}
          </select>
        </div>

        {weatherData && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-[#181920] p-4 rounded-xl border border-slate-800">
            <div>
              <span className="text-[10px] font-bold text-slate-500 block uppercase">Location</span>
              <span className="text-sm font-black text-white">{weatherData.location?.districtName}</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block uppercase">Temperature</span>
              <span className="text-sm font-black text-emerald-400">{weatherData.current?.temperature}°C</span>
            </div>
            <div>
              <span className="text-[10px] font-bold text-slate-500 block uppercase">Condition / Rainfall</span>
              <span className="text-sm font-black text-amber-400">{weatherData.current?.condition} ({weatherData.current?.rainfall} mm)</span>
            </div>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800">
        <button onClick={() => setActiveTab('advisories')} className={`px-5 py-3 text-xs font-black tracking-wider uppercase border-b-2 ${activeTab === 'advisories' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400'}`}>Agricultural Advisories</button>
        <button onClick={() => setActiveTab('notifications')} className={`px-5 py-3 text-xs font-black tracking-wider uppercase border-b-2 ${activeTab === 'notifications' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-slate-400'}`}>System Notifications</button>
      </div>

      {/* Table */}
      {activeTab === 'advisories' ? (
        <DataTable columns={advisoryColumns} data={advisories} loading={loading} emptyMessage="No agricultural advisories published" />
      ) : (
        <DataTable columns={notificationColumns} data={notifications} loading={loading} emptyMessage="No system notifications broadcasted" />
      )}

      {/* Advisory Modal */}
      <Modal isOpen={advModalOpen} onClose={() => setAdvModalOpen(false)} title="Publish Agricultural Advisory">
        <form onSubmit={handleCreateAdvisory} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Advisory Title *</label>
            <input type="text" required value={advForm.title} onChange={(e) => setAdvForm({ ...advForm, title: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Message Content *</label>
            <textarea required rows={3} value={advForm.message} onChange={(e) => setAdvForm({ ...advForm, message: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setAdvModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">Publish Advisory</button>
          </div>
        </form>
      </Modal>

      {/* Notification Modal */}
      <Modal isOpen={notifModalOpen} onClose={() => setNotifModalOpen(false)} title="Broadcast System Notification">
        <form onSubmit={handleCreateNotification} className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Notification Title *</label>
            <input type="text" required value={notifForm.title} onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Notification Message *</label>
            <textarea required rows={3} value={notifForm.message} onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setNotifModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">Broadcast</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AdvisoriesNotifications;
