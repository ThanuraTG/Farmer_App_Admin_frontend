import React, { useState, useEffect } from 'react';
import { Download, Search, Filter, RefreshCw, BarChart2, DollarSign, ArrowUpDown, AlertTriangle, HelpCircle } from 'lucide-react';
import API from '../api/axios';

const Reports = () => {
  const [activeTab, setActiveTab] = useState('price'); // 'price' or 'demand'
  const [reportData, setReportData] = useState([]);
  const [areas, setAreas] = useState([]);
  const [products, setProducts] = useState([]);
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Filter panel states
  const [selectedArea, setSelectedArea] = useState('');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [selectedMonth, setSelectedMonth] = useState('');
  const [selectedYear, setSelectedYear] = useState('2026');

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

  const fetchFilters = async () => {
    try {
      const [areasRes, cropsRes] = await Promise.all([
        API.get('/areas'),
        API.get('/crops')
      ]);
      setAreas(areasRes.data);
      setProducts(cropsRes.data);
    } catch (err) {
      console.error('Error fetching filters:', err);
    }
  };

  const fetchReport = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (selectedArea) params.areaId = selectedArea;
      if (selectedProduct) params.productId = selectedProduct;
      if (selectedMonth) params.month = selectedMonth;
      if (selectedYear) params.year = selectedYear;

      const endpoint = activeTab === 'price' 
        ? '/reports/price-comparison' 
        : '/reports/demand-analysis';

      const response = await API.get(endpoint, { params });
      setReportData(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to compile report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFilters();
  }, []);

  useEffect(() => {
    fetchReport();
  }, [activeTab, selectedArea, selectedProduct, selectedMonth, selectedYear]);

  const handleExportCSV = async () => {
    try {
      const params = {
        type: activeTab,
        areaId: selectedArea,
        productId: selectedProduct,
        month: selectedMonth,
        year: selectedYear
      };

      const response = await API.get('/reports/export-csv', {
        params,
        responseType: 'blob'
      });

      // Download file locally using blob URLs
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `${activeTab}_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      console.error('Error exporting CSV:', err);
      setError('Could not export report to CSV. Make sure you are authenticated.');
    }
  };

  const handleExportExcel = () => {
    // Generate simple HTML Table Excel
    const tableHeader = activeTab === 'price'
      ? '<tr><th>Product Name</th><th>Category</th><th>Area</th><th>Original Price (LKR)</th><th>Area Price (LKR)</th><th>Markup Difference</th><th>Alert Status</th></tr>'
      : '<tr><th>Product Name</th><th>Category</th><th>Area</th><th>Demand Qty</th><th>Stock Qty</th><th>Production Qty</th><th>Stock vs Demand Status</th><th>Production vs Demand Status</th></tr>';
      
    const tableRows = reportData.map(row => {
      if (activeTab === 'price') {
        const diff = row.areaPrice - row.originalPrice;
        const percent = row.originalPrice ? ((diff / row.originalPrice) * 100).toFixed(1) : 0;
        const status = row.isHighPrice ? 'HIGH PRICE WARNING' : 'Normal';
        return `<tr>
          <td>${row.productName}</td>
          <td>${row.productCategory}</td>
          <td>${row.areaName}</td>
          <td>${row.originalPrice}</td>
          <td>${row.areaPrice}</td>
          <td>LKR ${diff} (${percent}%)</td>
          <td>${status}</td>
        </tr>`;
      } else {
        const stockStatus = row.isLowStock ? 'LOW STOCK ALERT' : 'Sufficient';
        const prodStatus = row.isOverProduction ? 'OVERPRODUCTION ALERT' : 'Normal';
        return `<tr>
          <td>${row.productName}</td>
          <td>${row.productCategory}</td>
          <td>${row.areaName}</td>
          <td>${row.demandQty}</td>
          <td>${row.stockQty}</td>
          <td>${row.productionQty}</td>
          <td>${stockStatus}</td>
          <td>${prodStatus}</td>
        </tr>`;
      }
    }).join('');

    const html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta charset="utf-8" />
        <!--[if gte mso 9]>
        <xml>
          <x:ExcelWorkbook>
            <x:ExcelWorksheets>
              <x:ExcelWorksheet>
                <x:Name>Report</x:Name>
                <x:WorksheetOptions>
                  <x:DisplayGridlines/>
                </x:WorksheetOptions>
              </x:ExcelWorksheet>
            </x:ExcelWorksheets>
          </x:ExcelWorkbook>
        </xml>
        <![endif]-->
      </head>
      <body>
        <table border="1">
          <thead>
            ${tableHeader}
          </thead>
          <tbody>
            ${tableRows}
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([html], { type: 'application/vnd.ms-excel;charset=utf-8' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${activeTab}_report_${Date.now()}.xls`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleExportPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Filter panel */}
      <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm space-y-4">
        <div className="flex items-center gap-2 pb-3 border-b border-gray-100">
          <Filter className="text-emerald-600" size={16} />
          <h2 className="text-xs font-bold text-gray-800 uppercase tracking-wider">Report Analytics Filters</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {/* Area select */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Geographical Division</label>
            <select
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Divisions</option>
              {areas.map(a => (
                <option key={a.id || a.division_id} value={a.id || a.division_id}>{a.name} ({a.province})</option>
              ))}
            </select>
          </div>

          {/* Product select */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Product Crop</label>
            <select
              value={selectedProduct}
              onChange={(e) => setSelectedProduct(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Crops</option>
              {products.map(p => (
                <option key={p.id || p.crop_id} value={p.id || p.crop_id}>{p.name}</option>
              ))}
            </select>
          </div>

          {/* Month select */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Reporting Month</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-emerald-500"
            >
              <option value="">All Months</option>
              {months.map(m => (
                <option key={m.value} value={m.value}>{m.name}</option>
              ))}
            </select>
          </div>

          {/* Year select */}
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">Reporting Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none focus:border-emerald-500"
            >
              <option value="2025">2025</option>
              <option value="2026">2026</option>
              <option value="2027">2027</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabs & Export Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Tab Buttons */}
        <div className="inline-flex p-1 bg-gray-100 rounded-xl">
          <button
            onClick={() => setActiveTab('price')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${activeTab === 'price' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
          >
            <DollarSign size={14} />
            <span>Price Comparison Report</span>
          </button>
          <button
            onClick={() => setActiveTab('demand')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1.5 ${activeTab === 'demand' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500 hover:text-gray-900'}`}
          >
            <BarChart2 size={14} />
            <span>Demand & Stock Report</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchReport}
            disabled={loading}
            className="p-2.5 bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 rounded-xl transition-colors"
            title="Reload report data"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          <button
            onClick={handleExportCSV}
            className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-500/10 hover:shadow-lg no-print"
            title="Export CSV data"
          >
            <Download size={14} />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportExcel}
            className="bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold px-3 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-emerald-600/10 hover:shadow-lg no-print"
            title="Export Excel sheet"
          >
            <Download size={14} />
            <span>Excel</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold px-3 py-2.5 rounded-xl transition-all flex items-center gap-1.5 shadow-md shadow-teal-500/10 hover:shadow-lg no-print"
            title="Print PDF report"
          >
            <Download size={14} />
            <span>PDF</span>
          </button>
        </div>
      </div>

      {/* Error alert */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-2xl text-xs font-bold shadow-sm">
          {error}
        </div>
      )}

      {/* Main Compilation Table */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">Compiled Report Data</h3>
          <span className="text-[10px] bg-emerald-50 text-emerald-600 font-extrabold px-2 py-0.5 rounded-full">{reportData.length} records matched</span>
        </div>

        {loading && reportData.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2" />
            <span className="text-xs font-medium">Compiling reporting statistics...</span>
          </div>
        ) : reportData.length > 0 ? (
          <div className="overflow-x-auto">
            {activeTab === 'price' ? (
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="px-6 py-3.5">Product Crop</th>
                    <th className="px-6 py-3.5">Geographical Area</th>
                    <th className="px-6 py-3.5">Year / Month</th>
                    <th className="px-6 py-3.5 text-right">Wholesale (Rs.)</th>
                    <th className="px-6 py-3.5 text-right">Local Market (Rs.)</th>
                    <th className="px-6 py-3.5 text-right">Price Difference</th>
                    <th className="px-6 py-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                  {reportData.map((item) => {
                    const diff = item.priceDifference;
                    const isHigh = item.status === 'HIGH';
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-800">{item.productName}</td>
                        <td className="px-6 py-4 text-gray-600">{item.areaName}</td>
                        <td className="px-6 py-4 font-bold text-gray-500">
                          {months.find(m => m.value === item.month.toString())?.name || item.month} {item.year}
                        </td>
                        <td className="px-6 py-4 text-right">Rs.{item.originalPrice.toFixed(2)}</td>
                        <td className={`px-6 py-4 text-right font-bold ${isHigh ? 'text-rose-600' : 'text-gray-800'}`}>
                          Rs.{item.areaPrice.toFixed(2)}
                        </td>
                        <td className={`px-6 py-4 text-right font-bold ${diff > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
                          {diff > 0 ? `+Rs.${diff.toFixed(2)}` : `Rs.${diff.toFixed(2)}`} ({item.percentageDifference.toFixed(0)}%)
                        </td>
                        <td className="px-6 py-4 text-right">
                          {isHigh ? (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 bg-rose-50 border border-rose-100 text-rose-600 rounded text-[9px] font-bold uppercase">
                              <AlertTriangle size={8} /> High Price
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded text-[9px] font-bold uppercase">
                              Normal
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            ) : (
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="px-6 py-3.5">Product Crop</th>
                    <th className="px-6 py-3.5">Geographical Area</th>
                    <th className="px-6 py-3.5">Month/Year</th>
                    <th className="px-6 py-3.5 text-right">Demand level</th>
                    <th className="px-6 py-3.5 text-right">Stock Level</th>
                    <th className="px-6 py-3.5 text-right">Production Level</th>
                    <th className="px-6 py-3.5 text-right">Stock Status</th>
                    <th className="px-6 py-3.5 text-right">Production status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                  {reportData.map((item) => {
                    const isLowStock = item.stockStatus === 'LOW STOCK';
                    const isOverProd = item.productionStatus === 'OVER PRODUCTION';
                    const isShortage = item.productionStatus === 'SHORTAGE';
                    return (
                      <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-800">{item.productName}</td>
                        <td className="px-6 py-4 text-gray-600">{item.areaName}</td>
                        <td className="px-6 py-4 font-bold text-gray-500">
                          {months.find(m => m.value === item.month.toString())?.name || item.month} {item.year}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-gray-600">{item.demandQty} {item.unit}</td>
                        <td className="px-6 py-4 text-right font-semibold text-gray-600">{item.stockQty} {item.unit}</td>
                        <td className="px-6 py-4 text-right font-semibold text-gray-600">{item.productionQty} {item.unit}</td>
                        <td className="px-6 py-4 text-right">
                          {isLowStock ? (
                            <span className="inline-flex px-2 py-0.5 bg-rose-50 text-rose-600 rounded text-[9px] font-bold uppercase">
                              Low Stock
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[9px] font-bold uppercase">
                              Sufficient
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right">
                          {isOverProd ? (
                            <span className="inline-flex px-2 py-0.5 bg-blue-50 text-blue-600 rounded text-[9px] font-bold uppercase">
                              Overproduction
                            </span>
                          ) : isShortage ? (
                            <span className="inline-flex px-2 py-0.5 bg-amber-50 text-amber-700 rounded text-[9px] font-bold uppercase">
                              Shortage
                            </span>
                          ) : (
                            <span className="inline-flex px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-[9px] font-bold uppercase">
                              Balanced
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">
            <HelpCircle size={36} className="mx-auto stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold">No report records found matching active filter parameters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;
