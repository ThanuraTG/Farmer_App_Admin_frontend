import React, { useEffect, useState } from 'react';
import { getDashboardStatsApi } from '../api/apiServices';
import StatCard from '../components/StatCard';
import {
  Users,
  Sprout,
  CalendarCheck,
  Store,
  Building2,
  Bell,
  AlertTriangle,
  TrendingUp,
  PieChart as PieIcon,
  BarChart2
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from 'recharts';

const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ec4899', '#8b5cf6', '#06b6d4'];

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const res = await getDashboardStatsApi();
      if (res.data && res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch admin dashboard statistics');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh]">
        <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-xs font-bold text-slate-400 mt-3">Loading dashboard analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-500/10 border border-rose-500/30 rounded-2xl text-rose-400 text-xs font-bold">
        {error}
      </div>
    );
  }

  const {
    farmerCount = 0,
    cropCount = 0,
    cultivationPlanCount = 0,
    activePlanCount = 0,
    marketRecordCount = 0,
    economicCentreCount = 0,
    activeAlertCount = 0,
    cropsByCategory = [],
    recentCrops = [],
    plansByCrop = [],
    plansByDistrict = [],
    harvestByMonth = [],
    highSupplyRiskCrops = []
  } = stats || {};

  return (
    <div className="space-y-6">
      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Registered Farmers"
          value={farmerCount}
          icon={Users}
          color="emerald"
          subtitle="Active farmer accounts"
        />
        <StatCard
          title="Active Crops"
          value={cropCount}
          icon={Sprout}
          color="blue"
          subtitle="Crop master repository (71 Crops)"
        />
        <StatCard
          title="Cultivation Plans"
          value={cultivationPlanCount}
          icon={CalendarCheck}
          color="amber"
          subtitle={`${activePlanCount} active plans`}
        />
        <StatCard
          title="Market Price Records"
          value={marketRecordCount}
          icon={Store}
          color="purple"
          subtitle={`${economicCentreCount} Economic Centres`}
        />
      </div>

      {/* Visual Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Crops Distribution by Category Chart */}
        <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Sprout className="text-emerald-400" size={18} />
              <h3 className="text-sm font-extrabold text-white">Master Crops by Category ({cropCount})</h3>
            </div>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">6 Categories</span>
          </div>
          {cropsByCategory.length === 0 ? (
            <p className="text-xs text-slate-500 text-center py-10 font-bold">Loading crops category breakdown...</p>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cropsByCategory} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3d" />
                  <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                  <YAxis dataKey="category" type="category" stroke="#94a3b8" fontSize={10} width={150} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#181920', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                  />
                  <Bar dataKey="count" fill="#10b981" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Plans by Crop / District Chart */}
        <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl">
          <div className="flex items-center gap-2 mb-4">
            <BarChart2 className="text-blue-400" size={18} />
            <h3 className="text-sm font-extrabold text-white">Cultivation Plans by District</h3>
          </div>
          {plansByDistrict.length === 0 ? (
            <div className="p-8 text-center bg-[#181920] rounded-xl border border-slate-800/60 flex flex-col items-center justify-center min-h-[200px]">
              <CalendarCheck size={28} className="text-slate-600 mb-2" />
              <p className="text-xs text-slate-400 font-semibold">No active cultivation plans registered yet.</p>
              <p className="text-[11px] text-slate-500 mt-1">Farmers can create cultivation plans via the mobile app.</p>
            </div>
          ) : (
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={plansByDistrict}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#2a2d3d" />
                  <XAxis dataKey="districtName.en" stroke="#94a3b8" fontSize={11} />
                  <YAxis stroke="#94a3b8" fontSize={11} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#181920', borderColor: '#334155', borderRadius: '12px', fontSize: '11px' }}
                  />
                  <Bar dataKey="count" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* High Indicative Supply Risk Crops Panel */}
      <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="text-rose-400" size={18} />
            <h3 className="text-sm font-extrabold text-white">Indicative High Supply Risk Alerts</h3>
          </div>
          <span className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">
            Rule-Based System Output
          </span>
        </div>

        {highSupplyRiskCrops.length === 0 ? (
          <div className="p-6 text-center bg-[#181920] rounded-xl border border-slate-800/60">
            <p className="text-xs text-slate-400 font-semibold">No high supply risk alerts detected among active cultivation plans.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {highSupplyRiskCrops.map((c, idx) => (
              <div key={idx} className="p-4 bg-[#181920] border border-rose-500/30 rounded-xl flex items-center justify-between gap-4">
                <div>
                  <h4 className="text-xs font-black text-white">{c.cropName?.en || 'Crop'}</h4>
                  <p className="text-[11px] text-rose-300 mt-1 font-semibold">{c.explanation}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs font-black text-rose-400 block">{c.estimatedSupplyKg} kg</span>
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider block">Estimated Supply</span>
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
