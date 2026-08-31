import React, { useEffect, useState } from 'react';
import { getAdminCropsApi, getDistrictsApi, getAdminCultivationPlansApi } from '../api/apiServices';
import { PieChart, AlertTriangle, CheckCircle, Info, Layers, BarChart2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

const SupplyAnalysisView = () => {
  const [crops, setCrops] = useState([]);
  const [districts, setDistricts] = useState([]);
  const [selectedCrop, setSelectedCrop] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState('');

  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState(null);

  useEffect(() => {
    fetchCropsAndDistricts();
  }, []);

  useEffect(() => {
    fetchSupplyAnalysis();
  }, [selectedCrop, selectedDistrict]);

  const fetchCropsAndDistricts = async () => {
    try {
      const [cRes, dRes] = await Promise.all([getAdminCropsApi(), getDistrictsApi()]);
      if (cRes.data?.success) {
        const cList = cRes.data.data.items || [];
        setCrops(cList);
        if (cList.length > 0) setSelectedCrop(cList[0]._id);
      }
      if (dRes.data?.success) setDistricts(dRes.data.data || []);
    } catch (e) {}
  };

  const fetchSupplyAnalysis = async () => {
    if (!selectedCrop) return;
    try {
      setLoading(true);
      const res = await getAdminCultivationPlansApi({ cropId: selectedCrop, districtId: selectedDistrict, limit: 100 });
      if (res.data?.success) {
        const items = res.data.data.items || [];
        const planCount = items.length;
        const totalArea = items.reduce((acc, p) => acc + (p.normalizedLandSizeAcres || 0), 0);
        const estimatedYieldKg = items.reduce((acc, p) => acc + (p.expectedYieldKg || 0), 0);

        // Calculate supply risk ratio against reference 50,000kg benchmark
        const referenceKg = 50000;
        const ratio = estimatedYieldKg / referenceKg;
        let riskLevel = 'Low';
        let badgeColor = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';

        if (ratio > 1.2) {
          riskLevel = 'High';
          badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';
        } else if (ratio >= 0.8) {
          riskLevel = 'Medium';
          badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        }

        setSummary({
          planCount,
          totalArea: Number(totalArea.toFixed(2)),
          estimatedYieldKg: Number(estimatedYieldKg.toFixed(2)),
          referenceKg,
          ratio: Number(ratio.toFixed(2)),
          riskLevel,
          badgeColor,
          items
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <PieChart size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Indicative Supply Risk Analysis</h2>
            <p className="text-xs text-slate-400 font-semibold">Participating farmers' aggregated cultivation plan supply evaluation</p>
          </div>
        </div>
      </div>

      {/* Mandatory Research Limitation Disclaimer Note */}
      <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-start gap-3 text-xs text-blue-300">
        <Info size={18} className="shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold block">BSc Research Limitation Notice:</span>
          <p className="font-semibold text-blue-200/90 mt-0.5">
            "Supply-risk estimates are based on participating farmers' submitted cultivation plans and available system data."
            This analysis evaluates system-level indicative supply risk and does not claim total national future production.
          </p>
        </div>
      </div>

      {/* Filter Controls */}
      <div className="flex flex-wrap items-center gap-4 bg-[#1e202a] border border-slate-800/80 p-4 rounded-2xl">
        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Target Crop *</label>
          <select value={selectedCrop} onChange={(e) => setSelectedCrop(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            {crops.map((c) => (
              <option key={c._id} value={c._id}>{c.name?.en}</option>
            ))}
          </select>
        </div>

        <div>
          <label className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 block mb-1">Target District</label>
          <select value={selectedDistrict} onChange={(e) => setSelectedDistrict(e.target.value)} className="bg-[#181920] border border-slate-700 rounded-xl px-3 py-2 text-xs text-white">
            <option value="">All Districts (Islandwide Aggregate)</option>
            {districts.map((d) => (
              <option key={d._id} value={d._id}>{d.name?.en}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Indicative Supply Analysis Output Cards */}
      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-400 mt-2">Evaluating indicative supply risk...</p>
        </div>
      ) : summary ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#1e202a] border border-slate-800 rounded-2xl p-5 shadow-lg">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Participating Plans</span>
              <h3 className="text-2xl font-black text-white mt-1">{summary.planCount} Plans</h3>
              <p className="text-[10px] font-semibold text-slate-500 mt-1">Submitted in system</p>
            </div>

            <div className="bg-[#1e202a] border border-slate-800 rounded-2xl p-5 shadow-lg">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Total Planned Extent</span>
              <h3 className="text-2xl font-black text-emerald-400 mt-1">{summary.totalArea} Acres</h3>
              <p className="text-[10px] font-semibold text-slate-500 mt-1">Normalized acreage</p>
            </div>

            <div className="bg-[#1e202a] border border-slate-800 rounded-2xl p-5 shadow-lg">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Estimated Expected Supply</span>
              <h3 className="text-2xl font-black text-amber-400 mt-1">{summary.estimatedYieldKg} Kg</h3>
              <p className="text-[10px] font-semibold text-slate-500 mt-1">Sum of expected yields</p>
            </div>

            <div className="bg-[#1e202a] border border-slate-800 rounded-2xl p-5 shadow-lg">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">Indicative Supply Risk</span>
              <div className="mt-1">
                <span className={`px-3 py-1 rounded-full border text-xs font-black uppercase tracking-wider ${summary.badgeColor}`}>
                  {summary.riskLevel} Risk
                </span>
              </div>
              <p className="text-[10px] font-semibold text-slate-500 mt-2">Supply Ratio: {summary.ratio}</p>
            </div>
          </div>

          {/* Breakdown Explanation Box */}
          <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl space-y-3">
            <h3 className="text-sm font-extrabold text-white">Rule-Based Supply Risk Evaluation</h3>
            <p className="text-xs text-slate-300 font-semibold">
              The rule-based decision support engine compares total expected supply ({summary.estimatedYieldKg} kg) against registered baseline capacity ({summary.referenceKg} kg).
              {summary.riskLevel === 'High'
                ? ' Indicative supply exceeds baseline reference capacity, indicating high risk of market oversupply and potential price drops.'
                : summary.riskLevel === 'Medium'
                ? ' Indicative supply is within balanced baseline limits.'
                : ' Indicative supply is below baseline capacity, indicating favorable market conditions for cultivation.'}
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default SupplyAnalysisView;
