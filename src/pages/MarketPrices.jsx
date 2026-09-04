import { useEffect, useState } from 'react';
import {
  getAdminMarketPricesApi,
  createMarketPriceApi,
  importMarketPricesCSVApi,
  getAdminCropsApi,
  getMarketSummaryApi
} from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Store, Upload, Plus, TrendingUp, MapPin, CircleDollarSign, Lightbulb } from 'lucide-react';

const getToday = () => new Date().toISOString().split('T')[0];

const createEmptyForm = (cropId = '') => ({
  cropId,
  marketLocation: '',
  date: getToday(),
  minPrice: '',
  maxPrice: '',
  averagePrice: '',
  unit: 'kg',
  source: 'Admin Entry',
  notes: ''
});

const extractCropName = (crop) => crop?.name?.en || crop?.name?.si || crop?.name?.ta || 'Crop';

const extractMarketLocation = (record) => {
  const location = record?.market_location || record?.marketLocation || record?.economicCentreId?.name || '';
  return String(location).trim();
};

const formatDateValue = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? '-' : parsed.toLocaleDateString();
};

const MarketPrices = () => {
  const [prices, setPrices] = useState([]);
  const [crops, setCrops] = useState([]);
  const [marketLocations, setMarketLocations] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedCentre, setSelectedCentre] = useState('');
  const [selectedDate, setSelectedDate] = useState('');

  // Trend Analysis Summary
  const [trendSummary, setTrendSummary] = useState(null);

  // Manual Add Modal State
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [form, setForm] = useState(createEmptyForm());
  const [saving, setSaving] = useState(false);

  // CSV Import Modal State
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [csvFile, setCsvFile] = useState(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState(null);

  const [message, setMessage] = useState('');

  useEffect(() => {
    let ignore = false;

    async function loadPage() {
      try {
        setLoading(true);
        const [priceRes, cropRes] = await Promise.all([
          getAdminMarketPricesApi({
            cropId: selectedCrop,
            marketLocation: selectedCentre,
            startDate: selectedDate,
            endDate: selectedDate,
            page: 1,
            limit: 10
          }),
          getAdminCropsApi({ limit: 100 })
        ]);

        if (ignore) return;

        if (priceRes.data?.success) {
          setPrices(priceRes.data.data.items);
          setPagination(priceRes.data.data.pagination);
        }
        if (cropRes.data?.success) {
          setCrops(cropRes.data.data?.items || cropRes.data.data || []);
        }
      } catch (error) {
        if (!ignore) {
          console.error('Unable to load market price page data:', error);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadPage();

    return () => {
      ignore = true;
    };
  }, [selectedCrop, selectedCentre, selectedDate]);

  useEffect(() => {
    fetchMarketLocations();
  }, []);

  useEffect(() => {
    fetchTrendSummary(selectedCrop, selectedCentre);
  }, [selectedCrop, selectedCentre]);

  async function fetchPrices(page = 1) {
    try {
      setLoading(true);
      const res = await getAdminMarketPricesApi({
        cropId: selectedCrop,
        marketLocation: selectedCentre,
        startDate: selectedDate,
        endDate: selectedDate,
        page,
        limit: 10
      });
      if (res.data?.success) {
        setPrices(res.data.data.items);
        setPagination(res.data.data.pagination);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMarketLocations() {
    try {
      const res = await getAdminMarketPricesApi({ page: 1, limit: 1000 });
      if (!res.data?.success) return;
      const locations = Array.from(new Set(
        (res.data.data?.items || [])
          .map(extractMarketLocation)
          .filter(Boolean)
      )).sort((first, second) => first.localeCompare(second));
      setMarketLocations(locations);
    } catch (error) {
      console.error('Unable to load market locations:', error);
    }
  }

  async function fetchTrendSummary(cropId, centreId) {
    if (!cropId) {
      setTrendSummary(null);
      return;
    }
    try {
      const res = await getMarketSummaryApi({ cropId, marketLocation: centreId });
      if (res.data?.success) setTrendSummary(res.data.data);
    } catch {
      setTrendSummary(null);
    }
  }

  const handleCreatePrice = async (e) => {
    e.preventDefault();
    if (!form.cropId || !form.marketLocation.trim() || form.minPrice === '' || form.maxPrice === '') {
      setMessage('Crop, market location, min price, and max price are required.');
      return;
    }

    const minPrice = Number(form.minPrice);
    const maxPrice = Number(form.maxPrice);
    const averagePrice = form.averagePrice === ''
      ? Number(((minPrice + maxPrice) / 2).toFixed(2))
      : Number(form.averagePrice);

    if (!Number.isFinite(minPrice) || !Number.isFinite(maxPrice) || !Number.isFinite(averagePrice) || minPrice < 0 || maxPrice < minPrice) {
      setMessage('Invalid price range: maxPrice must be >= minPrice and prices must be >= 0');
      return;
    }

    try {
      setSaving(true);
      await createMarketPriceApi({
        ...form,
        marketLocation: form.marketLocation.trim(),
        minPrice,
        maxPrice,
        averagePrice
      });
      setMessage('Daily market price record saved successfully. Farmers will see the update in their notifications.');
      setAddModalOpen(false);
      setForm(createEmptyForm(crops[0]?._id || ''));
      fetchPrices(pagination.page);
      fetchMarketLocations();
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
        setMessage('Market price import finished. Farmers will see the latest update in their notifications.');
        fetchPrices(1);
        fetchMarketLocations();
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
      cell: (row) => <span className="font-bold text-white">{formatDateValue(row.date || row.price_date)}</span>
    },
    {
      header: 'Crop',
      cell: (row) => <span className="font-extrabold text-emerald-400">{extractCropName(row.cropId)}</span>
    },
    {
      header: 'Economic Centre',
      cell: (row) => <span className="font-semibold text-slate-300">{extractMarketLocation(row) || 'Centre'}</span>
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
      header: 'Market Condition',
      cell: (row) => {
        const range = Number(row.maxPrice || 0) - Number(row.minPrice || 0);
        const isStable = range <= Math.max(Number(row.averagePrice || 0) * 0.15, 20);
        return (
          <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${isStable ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border-amber-500/20'}`}>
            {isStable ? 'Stable market' : 'Price varies'}
          </span>
        );
      }
    },
    {
      header: 'Source',
      cell: (row) => <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">{row.source || 'Manual'}</span>
    }
  ];

  const latestRecord = prices[0];
  const bestMarketRecord = prices.reduce((best, record) => (
    Number(record.averagePrice || 0) > Number(best?.averagePrice || 0) ? record : best
  ), null);
  const selectedCropName = selectedCrop
    ? extractCropName(crops.find((crop) => crop._id === selectedCrop))
    : '';
  const currentMarketCondition = trendSummary?.trend === 'increasing'
    ? 'Prices are improving'
    : trendSummary?.trend === 'decreasing'
      ? 'Prices are easing'
      : 'Prices are stable';
  const sellingAdvice = trendSummary?.trend === 'increasing'
    ? 'If storage is safe, monitor prices for a short period before selling. Compare nearby centres before transport.'
    : trendSummary?.trend === 'decreasing'
      ? 'Consider selling soon, especially for perishable crops, to reduce the risk of a lower return.'
      : 'Current prices are steady. Sell based on crop quality, transport cost, and your harvest readiness.';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Store size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Market Price Update & Selling Support</h2>
            <p className="text-xs text-slate-400 font-semibold">Compare wholesale prices by crop and economic centre to plan when and where to sell.</p>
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
            <span>CSV / PDF Import</span>
          </button>

          <button
            onClick={() => {
              setForm(createEmptyForm(crops[0]?._id || ''));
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

      {/* Farmer-facing selling decision support */}
      <div className="bg-gradient-to-br from-emerald-500/10 via-[#1e202a] to-amber-500/10 border border-emerald-500/20 rounded-2xl p-5 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/15 text-emerald-400"><Lightbulb size={18} /></div>
            <div>
              <h3 className="text-sm font-black text-white">Selling Decision Support</h3>
              <p className="text-[11px] text-slate-400 font-semibold">Use the latest wholesale prices with your transport and storage costs.</p>
            </div>
          </div>
          {selectedCropName && <span className="text-[10px] font-black uppercase tracking-wider text-emerald-400">Viewing: {selectedCropName}</span>}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="p-4 rounded-xl bg-[#181920]/80 border border-slate-800">
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-500 flex items-center gap-1"><CircleDollarSign size={12} /> Current market</span>
            <p className="mt-2 text-sm font-black text-amber-400">{currentMarketCondition}</p>
            <p className="mt-1 text-[11px] text-slate-400">{latestRecord ? `Latest average: Rs. ${latestRecord.averagePrice}/${latestRecord.unit || 'kg'}` : 'Select filters or add a price record to view the latest condition.'}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#181920]/80 border border-slate-800">
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-500 flex items-center gap-1"><MapPin size={12} /> Best place to sell</span>
            <p className="mt-2 text-sm font-black text-emerald-400">{bestMarketRecord ? extractMarketLocation(bestMarketRecord) : 'Compare centres'}</p>
            <p className="mt-1 text-[11px] text-slate-400">{bestMarketRecord ? `Highest displayed average: Rs. ${bestMarketRecord.averagePrice}/${bestMarketRecord.unit || 'kg'}` : 'Price records will identify the highest available average.'}</p>
          </div>
          <div className="p-4 rounded-xl bg-[#181920]/80 border border-slate-800">
            <span className="text-[10px] uppercase font-black tracking-wider text-slate-500 flex items-center gap-1"><TrendingUp size={12} /> When to sell</span>
            <p className="mt-2 text-[11px] font-semibold leading-relaxed text-slate-300">{sellingAdvice}</p>
          </div>
        </div>
      </div>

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
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Filter by Main Market</label>
          <select value={selectedCentre} onChange={(e) => setSelectedCentre(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Main Markets</option>
            {marketLocations.map((market) => (
              <option key={market} value={market}>{market}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Price Date</label>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
          />
        </div>

        {(selectedCrop || selectedCentre || selectedDate) && (
          <button
            onClick={() => {
              setSelectedCrop('');
              setSelectedCentre('');
              setSelectedDate('');
            }}
            className="self-end px-3 py-2 text-[11px] font-bold text-slate-400 hover:text-white"
          >
            Clear filters
          </button>
        )}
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
              <label className="text-xs font-bold text-slate-300 block mb-1">Main Market *</label>
              <div className="space-y-2">
                <input
                  type="text"
                  required
                  list="market-location-options"
                  value={form.marketLocation}
                  onChange={(e) => setForm({ ...form, marketLocation: e.target.value })}
                  placeholder="Enter or choose a market location"
                  className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white"
                />
                <datalist id="market-location-options">
                  {marketLocations.map((market) => (
                    <option key={market} value={market} />
                  ))}
                </datalist>
              </div>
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
              <input type="number" min="0" required value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Max Price (Rs) *</label>
              <input type="number" min="0" required value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Average Price (Rs)</label>
              <input type="number" min="0" value={form.averagePrice} onChange={(e) => setForm({ ...form, averagePrice: e.target.value })} placeholder="Auto-calculate if left empty" className="w-full bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white" />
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

      {/* CSV and PDF import modal */}
      <Modal isOpen={importModalOpen} onClose={() => setImportModalOpen(false)} title="Market Price CSV / PDF Import">
        <form onSubmit={handleCSVUpload} className="space-y-4">
          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl text-xs space-y-2">
            <span className="font-extrabold text-white block">Supported file formats: CSV and text-based PDF</span>
            <p className="text-slate-400 font-semibold">CSV headers: <code className="text-emerald-400">cropName, centreName, date, minPrice, maxPrice, averagePrice, unit</code></p>
            <p className="text-slate-500 text-[11px]">For price bulletins, all supported market columns in the PDF are imported. Only crops already saved in this system are imported.</p>
            <p className="text-slate-500 text-[11px]">A structured PDF row can also use: <code className="text-emerald-400">Tomato | Dambulla | 2026-09-02 | 250 | 280 | 265 | kg</code></p>
            <p className="text-amber-400 text-[11px]">Scanned image-only PDFs need OCR before import.</p>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1">Select CSV or PDF File</label>
            <input
              type="file"
              accept=".csv,.pdf,text/csv,application/pdf"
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
