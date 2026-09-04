import { useEffect, useState } from 'react';
import { Users, Sprout, CalendarCheck, Store, AlertTriangle, BarChart2 } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { getDashboardStatsApi } from '../api/apiServices';
import StatCard from '../components/StatCard';

const getNumericValue = (primaryValue, fallbackValue = 0) => {
  const value = Number(primaryValue ?? fallbackValue);
  return Number.isFinite(value) ? value : 0;
};

const getCategoryLabel = (value) => {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (value && typeof value.en === 'string' && value.en.trim()) {
    return value.en.trim();
  }

  return 'Uncategorized';
};

const getDistrictLabel = (value) => {
  if (typeof value === 'string' && value.trim()) {
    return value.trim();
  }

  if (value && typeof value.en === 'string' && value.en.trim()) {
    return value.en.trim();
  }

  return 'District';
};

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError('');
        const res = await getDashboardStatsApi();

        if (res.data?.success) {
          setStats(res.data.data || {});
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to fetch admin dashboard statistics');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        <p className="mt-3 text-xs font-bold text-slate-400">Loading dashboard analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-xs font-bold text-rose-400">
        {error}
      </div>
    );
  }

  const farmerCount = getNumericValue(stats?.farmerCount, stats?.totalUsers);
  const cropCount = getNumericValue(stats?.cropCount, stats?.totalCrops);
  const cultivationPlanCount = getNumericValue(stats?.cultivationPlanCount);
  const activePlanCount = getNumericValue(stats?.activePlanCount);
  const marketRecordCount = getNumericValue(stats?.marketRecordCount, stats?.totalMarketPrices);
  const economicCentreCount = getNumericValue(stats?.economicCentreCount);
  const activeAlertCount = getNumericValue(stats?.activeAlertCount, stats?.activeNotifications);
  const cropsByCategory = Array.isArray(stats?.cropsByCategory)
    ? stats.cropsByCategory.map((item) => ({ ...item, category: getCategoryLabel(item?.category) }))
    : [];
  const plansByDistrict = Array.isArray(stats?.plansByDistrict)
    ? stats.plansByDistrict.map((item) => ({ ...item, districtLabel: getDistrictLabel(item?.districtName) }))
    : [];
  const highSupplyRiskCrops = Array.isArray(stats?.highSupplyRiskCrops) ? stats.highSupplyRiskCrops : [];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Registered Farmers" value={farmerCount} icon={Users} color="emerald" subtitle="Active farmer accounts" />
        <StatCard title="Active Crops" value={cropCount} icon={Sprout} color="blue" subtitle="Crop master repository" />
        <StatCard title="Cultivation Plans" value={cultivationPlanCount} icon={CalendarCheck} color="amber" subtitle={`${activePlanCount} active plans`} />
        <StatCard title="Market Price Records" value={marketRecordCount} icon={Store} color="purple" subtitle={`${economicCentreCount} economic centres`} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-800/80 bg-[#1e202a] p-5 shadow-xl">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sprout className="text-emerald-400" size={18} />
              <h3 className="text-sm font-extrabold text-white">Master Crops by Category ({cropCount})</h3>
            </div>
            <span className="rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-400">{cropsByCategory.length} Categories</span>
          </div>
          {cropsByCategory.length === 0 ? (
            <p className="py-10 text-center text-xs font-bold text-slate-500">No crop category data available yet.</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropsByCategory} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3d" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis dataKey="category" type="category" stroke="#94a3b8" fontSize={10} width={150} />
                  <Tooltip contentStyle={{ backgroundColor: '#181920', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }} />
                  <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-slate-800/80 bg-[#1e202a] p-5 shadow-xl">
          <div className="mb-4 flex items-center gap-2">
            <BarChart2 className="text-blue-400" size={18} />
            <h3 className="text-sm font-extrabold text-white">Cultivation Plans by District</h3>
          </div>
          {plansByDistrict.length === 0 ? (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-slate-800/60 bg-[#181920] p-8 text-center">
              <CalendarCheck size={28} className="mb-2 text-slate-600" />
              <p className="text-xs font-semibold text-slate-400">No active cultivation plans registered yet.</p>
              <p className="mt-1 text-[11px] text-slate-500">Farmers can create cultivation plans via the mobile app.</p>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plansByDistrict}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3d" />
                  <XAxis dataKey="districtLabel" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#181920', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }} />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-800/80 bg-[#1e202a] p-5 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-rose-400" size={18} />
            <h3 className="text-sm font-extrabold text-white">Indicative High Supply Risk Alerts</h3>
          </div>
          <span className="rounded-full border border-rose-500/20 bg-rose-500/10 px-2.5 py-1 text-[10px] font-bold text-rose-400">{activeAlertCount} Active Alerts</span>
        </div>
        {highSupplyRiskCrops.length === 0 ? (
          <div className="rounded-xl border border-slate-800/60 bg-[#181920] p-6 text-center">
            <p className="text-xs font-semibold text-slate-400">No high supply risk alerts detected among active cultivation plans.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {highSupplyRiskCrops.map((crop, index) => (
              <div key={index} className="flex items-center justify-between gap-4 rounded-xl border border-rose-500/30 bg-[#181920] p-4">
                <div>
                  <h4 className="text-xs font-black text-white">{crop.cropName?.en || 'Crop'}</h4>
                  <p className="mt-1 text-[11px] font-semibold text-rose-300">{crop.explanation}</p>
                </div>
                <div className="text-right">
                  <span className="block text-xs font-black text-rose-400">{crop.estimatedSupplyKg} kg</span>
                  <span className="block text-[9px] uppercase tracking-wider text-slate-500">Estimated Supply</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
