import React, { useEffect, useState } from 'react';
import {
  getAdminMarketPricesApi,
  createMarketPriceApi,
  importMarketPricesCSVApi,
  getAdminCropsApi,
  getAdminEconomicCentresApi,
  getMarketSummaryApi
} from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Store, Upload, Plus, TrendingUp, TrendingDown, Minus, Download, CheckCircle, AlertTriangle } from 'lucide-react';

const MarketPrices = () => {
  const [prices, setPrices] = useState([]);
  const [crops, setCrops] = useState([]);
  const [centres, setCentres] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedCentre, setSelectedCentre] = useState('');

  // Trend Analysis Summary
  const [trendSummary, setTrendSummary] = useState(null);

  // Manual Add Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form, setForm] = useState({ cropId: '', economicCentreId: '', date: new Date().toISOString().split('T')[0], minPrice: 100, maxPrice: 140, averagePrice: 120, unit: 'kg', source: 'Admin Entry', notes: '' });
  const [saving, setSaving] = useState(false);

  // CSV Import Modal State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchPrices(1);
    fetchCropsAndCentres();
  }, [selectedCrop, selectedCentre]);

  useEffect(() => {
    if (selectedCrop) {
      fetchTrendSummary(selectedCrop, selectedCentre);
    }
  }, [selectedCrop, selectedCentre]);

  const fetchPrices = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getAdminMarketPricesApi({ cropId: selectedCrop, centreId: selectedCentre, page, limit: 10 });
      if (res.data?.success) {
        setPrices(res.data.data.items);
        setPagination(res.data.data.pagination);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchCropsAndCentres = async () => {
    try {
      const [cRes, ecRes] = await Promise.all([getAdminCropsApi(), getAdminEconomicCentresApi()]);
      if (cRes.data?.success) setCrops(cRes.data.data.items || []);
      if (ecRes.data?.success) setCentres(ecRes.data.data || []);
    } catch (e) {}
  };

  const fetchTrendSummary = async (cropId, centreId) => {
    try {
      const res = await getMarketSummaryApi({ cropId, centreId });
      if (res.data?.success) setTrendSummary(res.data.data);
    } catch (e) {
      setTrendSummary(null);
    }
  };

  const handleCreatePrice = async (e) => {
    e.preventDefault();
    if (Number(form.minPrice) < 0 || Number(form.maxPrice) < Number(form.minPrice)) {
      setMessage('Invalid price range: maxPrice must be >= minPrice and prices must be >= 0');
      return;
    }

    try {
      setSaving(true);
      await createMarketPriceApi(form);
      setMessage('Daily market price record saved successfully');
      setAddModalOpen(false);
      fetchPrices(pagination.page);
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to save market price');
    } finally {
      setSaving(false);
    }
  };

  const handleCSVUpload = async (e) => {
    e.preventDefault();
    if (!csvFile) return;

    const formData = new FormData();
    formData.append('file', csvFile);

    try {
      setImporting(true);
      const res = await importMarketPricesCSVApi(formData);
      if (res.data?.success) {
        setImportResult(res.data.data);
        setMessage('CSV market price import finished');
        fetchPrices(1);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'CSV Import failed');
    } finally {
      setImporting(false);
    }
  };

  const columns = [
    {
      header: 'Date',
      cell: (row) => <span className="font-bold text-white">{new Date(row.date).toLocaleDateString()}</span>
    },
    {
      header: 'Crop',
      cell: (row) => <span className="font-extrabold text-emerald-400">{row.cropId?.name?.en || 'Crop'}</span>
    },
    {
      header: 'Economic Centre',
      cell: (row) => <span className="font-semibold text-slate-300">{row.economicCentreId?.name || 'Centre'}</span>
    },
    {
      header: 'Price (Min / Max)',
      cell: (row) => <span className="text-slate-300 font-semibold">Rs. {row.minPrice} - Rs. {row.maxPrice} / {row.unit || 'kg'}</span>
    },
    {
      header: 'Average Price',
      cell: (row) => <span className="font-black text-amber-400 text-sm">Rs. {row.averagePrice} / {row.unit || 'kg'}</span>
    },
    {
      header: 'Source',
      cell: (row) => <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">{row.source || 'Manual'}</span>
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Store size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Daily Market Prices & CSV Bulk Import</h2>
            <p className="text-xs text-slate-400 font-semibold">Record daily wholesale market prices and generate Historical Market Price Trend Analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              setImportResult(null);
              setCsvFile(null);
              setImportModalOpen(true);
            }}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-[#252835] border border-slate-700/60 text-slate-300 font-bold text-xs hover:text-white transition-colors"
          >
            <Upload size={16} />
            <span>CSV Import</span>
          </button>

          <button
            onClick={() => {
              setForm({ cropId: crops[0]?._id || '', economicCentreId: centres[0]?._id || '', date: new Date().toISOString().split('T')[0], minPrice: 100, maxPrice: 140, averagePrice: 120, unit: 'kg', source: 'Admin Entry', notes: '' });
              setAddModalOpen(true);
            }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
          >
            <Plus size={16} />
            <span>Record Daily Price</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Historical Market Price Trend Analysis Panel */}
      {trendSummary && trendSummary.hasData && (
        <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-white uppercase tracking-wider">Historical Market Price Trend Analysis</h3>
            <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${trendSummary.trend === 'increasing' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : trendSummary.trend === 'decreasing' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
              Trend: {trendSummary.trend} ({trendSummary.percentageChange}%)
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="p-3 bg-[#181920] rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Latest Price</span>
              <span className="text-lg font-black text-amber-400">Rs. {trendSummary.latestPrice}/kg</span>
            </div>
            <div className="p-3 bg-[#181920] rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">7-Day Moving Avg</span>
              <span className="text-lg font-black text-white">Rs. {trendSummary.average7}/kg</span>
            </div>
            <div className="p-3 bg-[#181920] rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">30-Day Moving Avg</span>
              <span className="text-lg font-black text-white">Rs. {trendSummary.average30}/kg</span>
            </div>
            <div className="p-3 bg-[#181920] rounded-xl border border-slate-800">
              <span className="text-[10px] text-slate-500 font-bold uppercase block">Min / Max Range</span>
              <span className="text-sm font-bold text-slate-300">Rs. {trendSummary.minPrice} - Rs. {trendSummary.maxPrice}</span>
            </div>
          </div>
          <p className="text-xs text-slate-400 font-semibold">{trendSummary.explanation}</p>
        </div>
      )}

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-4 bg-[#1e202a] border border-slate-800/80 p-4 rounded-2xl">
        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Filter by Crop</label>
          <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Crops</option>
            {crops.map((c) => (
              <option key={c._id} value={c._id}>{c.name?.en}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Filter by Economic Centre</label>
          <select value={selectedCentre} onChange={(e) => setSelectedCentre(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Economic Centres</option>
            {centres.map((ec) => (
              <option key={ec._id} value={ec._id}>{ec.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Market Prices Table */}
      <DataTable columns={columns} data={prices} loading={loading} pagination={pagination} onPageChange={(p) => fetchPrices(p)} emptyMessage="No market price records found" />

      {/* Manual Entry Modal */}
      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Record Daily Market Price">
        <form onSubmit={handleCreatePrice} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Crop *</label>
              <select required value={form.cropId} onChange={(e) => setForm({ ...form, cropId: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
                <option value="">Select Crop</option>
                {crops.map((c) => (
                  <option key={c._id} value={c._id}>{c.name?.en}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Economic Centre *</label>
              <select required value={form.economicCentreId} onChange={(e) => setForm({ ...form, economicCentreId: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
                <option value="">Select Centre</option>
                {centres.map((ec) => (
                  <option key={ec._id} value={ec._id}>{ec.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Date *</label>
              <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Unit</label>
              <input type="text" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Min Price (Rs) *</label>
              <input type="number" min="0" required value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: Number(e.target.value) })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Max Price (Rs) *</label>
              <input type="number" min="0" required value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: Number(e.target.value) })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setAddModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {saving ? 'Saving...' : 'Save Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* CSV Import Modal */}
      <Modal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} title="CSV Market Price Bulk Import">
        <form onSubmit={handleCSVUpload} className="space-y-4">
          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl text-xs space-y-2">
            <span className="font-extrabold text-white block">CSV File Format Requirements:</span>
            <p className="text-slate-400 font-semibold">Headers required: <code className="text-emerald-400">cropName, centreName, date, minPrice, maxPrice, averagePrice, unit</code></p>
            <p className="text-slate-500 text-[11px]">Example: Carrot, Dambulla Dedicated Economic Centre, 2026-08-29, 160, 200, 180, kg</p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Select CSV File</label>
            <input
              type="file"
              accept=".csv"
              required
              onChange={(e) => setCsvFile(e.target.files[0])}
              className="w-full text-xs text-slate-300 bg-[#181920] border border-slate-700 rounded-xl p-2.5"
            />
          </div>

          {importResult && (
            <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2 text-xs">
              <div className="flex justify-between text-white font-bold">
                <span>Received: {importResult.rowsReceived}</span>
                <span className="text-emerald-400">Imported: {importResult.rowsImported}</span>
                <span className="text-rose-400">Failed: {importResult.rowsFailed}</span>
              </div>
              {importResult.errorsSummary?.length > 0 && (
                <div className="mt-2 space-y-1 max-h-32 overflow-y-auto text-[11px] text-rose-400">
                  {importResult.errorsSummary.map((err, idx) => (
                    <div key={idx}>Row {err.row}: {err.error}</div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button type="button" onClick={() => setImportModalOpen(false)} className="px-4 py-2 bg-[#252835] text-slate-400 text-xs font-bold rounded-xl">Close</button>
            <button type="submit" disabled={importing} className="px-4 py-2 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400">
              {importing ? 'Importing...' : 'Upload & Import'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default MarketPrices;
