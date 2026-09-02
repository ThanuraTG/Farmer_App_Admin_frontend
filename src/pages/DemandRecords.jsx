import { AlertCircle, AlertTriangle, CheckCircle2, MapPin, RefreshCw, Sprout, TrendingUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import API from '../api/axios';

const DemandRecords = () => {
  const [demands, setDemands] = useState([]);
  const [areas, setAreas] = useState([]);
  const [crops, setCrops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Filters state
  const [filterArea, setFilterArea] = useState('');
  const [filterCrop, setFilterCrop] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterArea) params.areaId = filterArea;
      if (filterCrop) params.productId = filterCrop;

      const [demandsRes, areasRes, cropsRes] = await Promise.all([
        API.get('/reports/demand-analysis', { params }),
        API.get('/divisions'),
        API.get('/crops')
      ]);

      setDemands(demandsRes.data);
      setAreas(areasRes.data?.data?.items || areasRes.data?.data || []);
      setCrops(cropsRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to compile cultivation planned demand logs. Please check server connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterArea, filterCrop]);

  return (
    <div className="space-y-6">
      {/* Information Header Banner */}
      <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl flex items-start gap-3 shadow-sm">
        <Sprout className="text-emerald-600 shrink-0 mt-0.5" size={18} />
        <div>
          <h3 className="text-xs font-black text-emerald-400 uppercase tracking-wide">Dynamic Cultivation Tracking (Stock vs Demand)</h3>
          <p className="text-[11px] text-slate-300 font-medium mt-1 leading-relaxed">
            This dashboard displays planned crop cultivation distributions compiled from farmer bookmark activities on the mobile app. 
            By monitoring which regions are planting which crops, administrators can detect and prevent regional overproduction risks (which crash market prices) before harvest.
          </p>
        </div>
      </div>

      {/* Filter panel */}
      <div className="p-4 bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400">Division:</span>
          <select
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="px-3.5 py-2 bg-[#1c1d25] border border-slate-800 rounded-2xl text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]"
          >
            <option value="">All Divisions</option>
            {areas.map(a => (
              <option key={a.id || a.division_id} value={a.id || a.division_id}>{a.name} ({a.province})</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-slate-400">Crop:</span>
          <select
            value={filterCrop}
            onChange={(e) => setFilterCrop(e.target.value)}
            className="px-3.5 py-2 bg-[#1c1d25] border border-slate-800 rounded-2xl text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]"
          >
            <option value="">All Crops</option>
            {crops.map(c => (
              <option key={c.id || c.crop_id} value={c.id || c.crop_id}>{c.name}</option>
            ))}
          </select>
        </div>

        <div className="sm:ml-auto flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-2 bg-[#1c1d25] text-slate-400 hover:text-emerald-400 rounded-xl transition-colors shadow-[2px_2px_4px_#121318,-2px_-2px_4px_#2e303c]"
            title="Reload metrics"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-4 bg-rose-950/40 border border-rose-800/60 text-rose-400 rounded-2xl text-xs font-bold shadow-sm">
          {error}
        </div>
      )}

      {/* List Table Card */}
      <div className="bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl overflow-hidden animate-fadeIn">
        <div className="px-6 py-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="text-xs font-black text-emerald-400 uppercase tracking-wider">Stock & Demand Distribution</h2>
          <span className="text-[10px] bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-extrabold px-3 py-1 rounded-full">{demands.length} active monitors</span>
        </div>

        {loading && demands.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <RefreshCw size={24} className="animate-spin mb-2 text-emerald-400" />
            <span className="text-xs font-medium">Analyzing database planned crop counts...</span>
          </div>
        ) : demands.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Crop</th>
                  <th className="px-6 py-3.5">Cultivation Division</th>
                  <th className="px-6 py-3.5 text-right">Target Limit (Farmers)</th>
                  <th className="px-6 py-3.5 text-right">Farmers Planting (Planned)</th>
                  <th className="px-6 py-3.5 text-right">Est. Production Scale</th>
                  <th className="px-6 py-3.5 text-right">Market Overproduction Risk</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {demands.map((record) => {
                  const isOverProduction = record.productionStatus === 'OVER PRODUCTION';
                  const isLowStock = record.stockStatus === 'LOW STOCK';

                  return (
                    <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="block font-bold text-gray-800">{record.productName}</span>
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wide">{record.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1 text-gray-800 font-semibold">
                          <MapPin size={12} className="text-emerald-500" />
                          <span>{record.areaName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-400">
                        {record.demandQty} farmers
                      </td>
                      <td className="px-6 py-4 text-right font-black text-gray-700">
                        {record.stockQty} farmers
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-500">
                        x{record.productionQty} index
                      </td>
                      <td className="px-6 py-4 text-right">
                        {isOverProduction ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-rose-50 text-rose-600 border border-rose-100">
                            <AlertTriangle size={10} className="text-rose-500 animate-bounce" />
                            Overproduction Risk
                          </span>
                        ) : isLowStock ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-amber-50 text-amber-600 border border-amber-100">
                            <AlertCircle size={10} className="text-amber-500" />
                            Under cultivated
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-50 text-emerald-700 border border-emerald-100">
                            <CheckCircle2 size={10} className="text-emerald-500" />
                            Balanced / Healthy
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">
            <TrendingUp size={36} className="mx-auto stroke-[1.5] mb-2 text-emerald-500" />
            <p className="text-xs font-semibold">No planned crop data registered for the selected filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DemandRecords;
