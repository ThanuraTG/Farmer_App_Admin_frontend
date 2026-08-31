import React, { useEffect, useState } from 'react';
import { getDashboardStatsApi, getAdminMarketPricesApi } from '../api/apiServices';
import { BarChart3, Download, FileSpreadsheet, Layers } from 'lucide-react';

const Reports = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await getDashboardStatsApi();
      if (res.data?.success) setStats(res.data.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = (filename, headers, rows) => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const exportPlansByCrop = () => {
    if (!stats?.plansByCrop) return;
    const headers = ['Crop ID', 'Crop Name', 'Plan Count', 'Total Area (Acres)', 'Total Yield (Kg)'];
    const rows = stats.plansByCrop.map((p) => [
      p.cropId,
      `"${p.cropName?.en || 'Crop'}"`,
      p.count,
      p.totalArea,
      p.totalYieldKg
    ]);
    exportCSV('cultivation_plans_by_crop_report', headers, rows);
  };

  const exportPlansByDistrict = () => {
    if (!stats?.plansByDistrict) return;
    const headers = ['District ID', 'District Name', 'Plan Count', 'Total Area (Acres)'];
    const rows = stats.plansByDistrict.map((d) => [
      d.districtId,
      `"${d.districtName?.en || 'District'}"`,
      d.count,
      d.totalArea
    ]);
    exportCSV('cultivation_plans_by_district_report', headers, rows);
  };

  const exportHighSupplyRisk = () => {
    if (!stats?.highSupplyRiskCrops) return;
    const headers = ['Crop ID', 'Crop Name', 'Risk Level', 'Estimated Supply (Kg)', 'Reference Baseline (Kg)'];
    const rows = stats.highSupplyRiskCrops.map((c) => [
      c.cropId,
      `"${c.cropName?.en || 'Crop'}"`,
      c.risk,
      c.estimatedSupplyKg,
      c.referenceSupplyKg
    ]);
    exportCSV('high_supply_risk_crops_report', headers, rows);
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <BarChart3 size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">System Reports & Research CSV Export</h2>
            <p className="text-xs text-slate-400 font-semibold">Generate analytical summary reports and export research dataset files in CSV format</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-12">
          <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin mx-auto" />
          <p className="text-xs font-bold text-slate-400 mt-2">Loading system report data...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Report Card 1 */}
          <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileSpreadsheet className="text-emerald-400" size={18} />
                <h3 className="text-sm font-extrabold text-white">Crop Cultivation Plans Report</h3>
              </div>
              <p className="text-xs text-slate-400 font-semibold">
                Summary of participating farmers' cultivation plans grouped by crop, showing plan counts, total area extents, and expected yields.
              </p>
            </div>
            <button
              onClick={exportPlansByCrop}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 transition-colors"
            >
              <Download size={15} />
              <span>Export CSV Report</span>
            </button>
          </div>

          {/* Report Card 2 */}
          <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileSpreadsheet className="text-blue-400" size={18} />
                <h3 className="text-sm font-extrabold text-white">Cultivation Plans by District</h3>
              </div>
              <p className="text-xs text-slate-400 font-semibold">
                District-level breakdown of farmer cultivation extents and participating plan density across Sri Lankan agricultural zones.
              </p>
            </div>
            <button
              onClick={exportPlansByDistrict}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-blue-500 text-slate-950 font-black text-xs hover:bg-blue-400 transition-colors"
            >
              <Download size={15} />
              <span>Export CSV Report</span>
            </button>
          </div>

          {/* Report Card 3 */}
          <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <FileSpreadsheet className="text-rose-400" size={18} />
                <h3 className="text-sm font-extrabold text-white">Indicative High Supply Risk Report</h3>
              </div>
              <p className="text-xs text-slate-400 font-semibold">
                Report of crops identified with high indicative supply risk where expected yields exceed baseline market capacity.
              </p>
            </div>
            <button
              onClick={exportHighSupplyRisk}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-rose-500 text-slate-950 font-black text-xs hover:bg-rose-400 transition-colors"
            >
              <Download size={15} />
              <span>Export CSV Report</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Reports;
