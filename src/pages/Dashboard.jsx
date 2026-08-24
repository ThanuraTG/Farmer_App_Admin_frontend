import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  MapPin, 
  ShoppingBag, 
  AlertTriangle, 
  AlertCircle, 
  RefreshCw, 
  Boxes,
  Activity,
  ArrowUpRight,
  CloudSun,
  Sun,
  CloudRain,
  Droplets,
  Wind
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend 
} from 'recharts';
import API from '../api/axios';
import DashboardCard from '../components/DashboardCard';

const Dashboard = () => {
  const [summary, setSummary] = useState({
    areasCount: 0,
    productsCount: 0,
    priceRecordsCount: 0,
    demandRecordsCount: 0,
    highPriceCount: 0,
    lowStockCount: 0,
    overProductionCount: 0
  });

  const [priceData, setPriceData] = useState([]);
  const [demandData, setDemandData] = useState([]);
  const [areas, setAreas] = useState([]);
  const [products, setProducts] = useState([]);
  const [weatherInfo, setWeatherInfo] = useState(null);

  // Filter states
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('2026');

  const [loading, setLoading] = useState(false);

  const months = [
    { value: '1', name: 'January' },
    { value: '2', name: 'February' },
    { value: '3', name: 'March' },
    { value: '4', name: 'April' },
    { value: '5', name: 'May' },
    { value: '6', name: 'June' },
    { value: '7', name: 'July' },
    { value: '8', name: 'August' },
    { value: '9', name: 'September' },
    { value: '10', name: 'October' },
    { value: '11', name: 'November' },
    { value: '12', name: 'December' }
  ];

  const fetchFiltersData = async () => {
    try {
      const [areasRes, cropsRes] = await Promise.all([
        API.get('/areas'),
        API.get('/crops')
      ]);
      setAreas(areasRes.data);
      setProducts(cropsRes.data);

      if (areasRes.data.length > 0) {
        fetchWeatherForArea(areasRes.data[0].id || areasRes.data[0].division_id);
      }
    } catch (err) {
      console.error('Error fetching filter lists:', err);
    }
  };

  const fetchWeatherForArea = async (areaId) => {
    if (!areaId) return;
    try {
      const res = await API.get('/weather', { params: { division_id: areaId } });
      setWeatherInfo(res.data);
    } catch (err) {
      console.error('Error fetching weather info:', err);
    }
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      // Build query string
      const params = {};
      if (selectedArea) params.areaId = selectedArea;
      if (selectedMonth) params.month = selectedMonth;
      if (selectedYear) params.year = selectedYear;

      const [summaryRes, priceRes, demandRes] = await Promise.all([
        API.get('/reports/summary'),
        API.get('/reports/price-comparison', { params }),
        API.get('/reports/demand-analysis', { params })
      ]);

      setSummary(summaryRes.data);
      setPriceData(priceRes.data);
      setDemandData(demandRes.data);

      if (selectedArea) {
        fetchWeatherForArea(selectedArea);
      }
    } catch (err) {
      console.error('Error fetching dashboard report data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiltersData();
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, [selectedArea, selectedMonth, selectedYear]);

  // Aggregate price records for line chart (Group by product name)
  const getPriceChartData = () => {
    return priceData.map(item => ({
      name: `${item.productName.substring(0, 10)} (${item.unit})`,
      originalPrice: item.originalPrice,
      areaPrice: item.areaPrice
    }));
  };

  // Aggregate demand records for bar chart
  const getDemandChartData = () => {
    return demandData.map(item => ({
      name: item.productName.substring(0, 10),
      demand: item.demandQty,
      production: item.productionQty,
      stock: item.stockQty
    }));
  };

  const priceChartData = getPriceChartData();
  const demandChartData = getDemandChartData();

  // Flagged anomalies lists
  const highPriceItems = priceData.filter(item => item.status === 'HIGH');
  const lowStockItems = demandData.filter(item => item.stockStatus === 'LOW STOCK');
  const overProductionItems = demandData.filter(item => item.productionStatus === 'OVER PRODUCTION');

  return (
    <div className="space-y-6">
      {/* Filters Panel */}
      <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Activity className="text-emerald-600" size={20} />
          <h2 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Dashboard Filters</h2>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {/* Area select */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-gray-400">Area:</span>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Areas</option>
              {areas.map(a => (
                <option key={a.id || a.division_id} value={a.id || a.division_id}>{a.name} ({a.province})</option>
              ))}
            </select>
          </div>

          {/* Month select */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-gray-400">Month:</span>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-blue-500"
            >
              <option value="">All Months</option>
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Year select */}
          <div className="flex items-center gap-1.5">
            <span className="text-xs font-semibold text-gray-400">Year:</span>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-blue-500"
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-xl transition-colors"
            title="Refresh dashboard"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Dynamic Weather Telemetry Widget */}
      {weatherInfo && weatherInfo.division && (
        <div className="p-5 bg-gradient-to-r from-emerald-700 via-teal-800 to-indigo-900 rounded-2xl text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center shrink-0 border border-white/10">
              <CloudSun size={26} className="text-amber-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full text-white">
                  {weatherInfo.division.name} Division Weather
                </span>
                <span className="text-[10px] text-white/70 font-semibold">
                  ({weatherInfo.division.province} Province)
                </span>
              </div>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-2xl font-black">
                  {(weatherInfo.temperature_celsius ?? weatherInfo.weather?.temperature_c ?? 28).toFixed(1)}°C
                </span>
                <span className="text-xs font-bold text-amber-200 capitalize">
                  {typeof weatherInfo.condition === 'object' ? weatherInfo.condition.text : (typeof weatherInfo.weather_condition === 'string' ? weatherInfo.weather_condition : 'Sunny')}
                </span>
                <span className="text-[11px] text-white/80 border-l border-white/20 pl-3">
                  Humidity: {(weatherInfo.humidity_percentage ?? weatherInfo.weather?.humidity_percent ?? 70)}%
                </span>
                <span className="text-[11px] text-white/80 border-l border-white/20 pl-3">
                  Rainfall: {(weatherInfo.rainfall_mm ?? weatherInfo.weather?.rainfall_mm ?? 0).toFixed(1)} mm
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <p className="text-xs text-white/90 font-medium italic max-w-sm hidden lg:block">
              "{weatherInfo.agricultural_recommendation || 'Ideal conditions for crop growth and field work.'}"
            </p>
            <Link
              to="/weather"
              className="px-4 py-2 bg-white/15 hover:bg-white/25 border border-white/20 text-white rounded-xl text-xs font-bold transition-all shadow-sm shrink-0"
            >
              Full Weather Details →
            </Link>
          </div>
        </div>
      )}

      {/* Numerical Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <DashboardCard 
          title="Total Registered Areas" 
          value={summary.areasCount} 
          icon={MapPin} 
          color="blue"
          description="Total agricultural regions recorded"
        />
        <DashboardCard 
          title="Total Registered Products" 
          value={summary.productsCount} 
          icon={ShoppingBag} 
          color="indigo"
          description="Total crop variants monitored"
        />
        <DashboardCard 
          title="High Price Records" 
          value={summary.highPriceCount} 
          icon={AlertTriangle} 
          color="amber"
          description="Items selling >20% above wholesale"
        />
        <DashboardCard 
          title="Low Stock Alerter" 
          value={summary.lowStockCount} 
          icon={AlertCircle} 
          color="red"
          description="Regional stock levels below demand"
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Demand & Production Levels Chart */}
        <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Demand, Stock & Production</h3>
            <span className="text-[10px] bg-indigo-50 text-indigo-600 font-extrabold px-2 py-0.5 rounded-full">QUANTITIES</span>
          </div>
          <div className="h-80">
            {demandChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={demandChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="demand" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Demand Qty" />
                  <Bar dataKey="production" fill="#10b981" radius={[4, 4, 0, 0]} name="Production Qty" />
                  <Bar dataKey="stock" fill="#f59e0b" radius={[4, 4, 0, 0]} name="Stock Qty" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <Boxes size={36} className="stroke-[1.5] mb-2" />
                <span className="text-xs font-semibold">No demand records found for filters</span>
              </div>
            )}
          </div>
        </div>

        {/* Pricing Variance Chart */}
        <div className="p-6 bg-white border border-gray-100 rounded-2xl shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-gray-800 uppercase tracking-wider">Original vs. Area Price</h3>
            <span className="text-[10px] bg-blue-50 text-blue-600 font-extrabold px-2 py-0.5 rounded-full">PRICE COMPARISON</span>
          </div>
          <div className="h-80">
            {priceChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={priceChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0' }} />
                  <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Line type="monotone" dataKey="originalPrice" stroke="#6366f1" strokeWidth={2.5} activeDot={{ r: 6 }} name="Original Price (Rs)" />
                  <Line type="monotone" dataKey="areaPrice" stroke="#ef4444" strokeWidth={2.5} activeDot={{ r: 6 }} name="Area Price (Rs)" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <Boxes size={36} className="stroke-[1.5] mb-2" />
                <span className="text-xs font-semibold">No price records found for filters</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Flagged Anomalies Dashboard Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* High Price alerts */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col h-96">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-3">
            <AlertTriangle className="text-amber-500" size={16} />
            <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">High Price Warnings</h4>
            <span className="ml-auto text-[10px] bg-amber-50 text-amber-600 font-extrabold px-1.5 py-0.5 rounded-md">{highPriceItems.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {highPriceItems.length > 0 ? (
              highPriceItems.map((item) => {
                const markup = ((item.areaPrice - item.originalPrice) / item.originalPrice * 100).toFixed(0);
                return (
                  <div key={item.id} className="p-3 bg-amber-50/50 border border-amber-100 rounded-xl flex flex-col gap-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-gray-700">{item.productName}</span>
                      <span className="text-[10px] bg-amber-100 text-amber-800 font-extrabold px-1.5 py-0.5 rounded">+{markup}%</span>
                    </div>
                    <span className="text-[10px] text-gray-400 font-medium">{item.areaName}</span>
                    <div className="flex justify-between text-[11px] font-semibold text-gray-500 mt-1">
                      <span>Original: Rs.{item.originalPrice}</span>
                      <span className="text-rose-600 font-bold">Local: Rs.{item.areaPrice}</span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <span className="text-xs font-medium">No price anomalies detected</span>
              </div>
            )}
          </div>
        </div>

        {/* Low Stock alerts */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col h-96">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-3">
            <AlertCircle className="text-rose-500" size={16} />
            <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Low Stock Alerts</h4>
            <span className="ml-auto text-[10px] bg-rose-50 text-rose-600 font-extrabold px-1.5 py-0.5 rounded-md">{lowStockItems.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {lowStockItems.length > 0 ? (
              lowStockItems.map((item) => (
                <div key={item.id} className="p-3 bg-rose-50/30 border border-rose-100 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700">{item.productName}</span>
                    <span className="text-[10px] bg-rose-100 text-rose-800 font-extrabold px-1.5 py-0.5 rounded">Shortage</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium">{item.areaName}</span>
                  <div className="flex justify-between text-[11px] font-semibold text-gray-500 mt-1">
                    <span>Demand: {item.demandQty} {item.unit}</span>
                    <span className="text-rose-600 font-bold">Stock: {item.stockQty} {item.unit}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <span className="text-xs font-medium">All stock levels sufficient</span>
              </div>
            )}
          </div>
        </div>

        {/* Overproduction alerts */}
        <div className="p-5 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-col h-96">
          <div className="flex items-center gap-2 pb-3 border-b border-gray-100 mb-3">
            <ArrowUpRight className="text-blue-500" size={16} />
            <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Over-Production Items</h4>
            <span className="ml-auto text-[10px] bg-blue-50 text-blue-600 font-extrabold px-1.5 py-0.5 rounded-md">{overProductionItems.length}</span>
          </div>
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {overProductionItems.length > 0 ? (
              overProductionItems.map((item) => (
                <div key={item.id} className="p-3 bg-blue-50/30 border border-blue-100 rounded-xl flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-gray-700">{item.productName}</span>
                    <span className="text-[10px] bg-blue-100 text-blue-800 font-extrabold px-1.5 py-0.5 rounded">Excess</span>
                  </div>
                  <span className="text-[10px] text-gray-400 font-medium">{item.areaName}</span>
                  <div className="flex justify-between text-[11px] font-semibold text-gray-500 mt-1">
                    <span>Demand: {item.demandQty} {item.unit}</span>
                    <span className="text-emerald-600 font-bold">Production: {item.productionQty} {item.unit}</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <span className="text-xs font-medium">No excess production flagged</span>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
