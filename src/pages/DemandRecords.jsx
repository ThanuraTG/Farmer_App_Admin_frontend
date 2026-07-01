import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Search, TrendingUp, RefreshCw, AlertTriangle, AlertCircle } from 'lucide-react';
import API from '../api/axios';
import Modal from '../components/Modal';

const DemandRecords = () => {
  const [demands, setDemands] = useState([]);
  const [areas, setAreas] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Filters state
  const [filterArea, setFilterArea] = useState('');
  const [filterProduct, setFilterProduct] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('2026');

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedRecordId, setSelectedRecordId] = useState(null);

  // Form Fields state
  const [productId, setProductId] = useState('');
  const [areaId, setAreaId] = useState('');
  const [demandQty, setDemandQty] = useState('');
  const [stockQty, setStockQty] = useState('');
  const [productionQty, setProductionQty] = useState('');
  const [month, setMonth] = useState('5');
  const [year, setYear] = useState('2026');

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

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (filterArea) params.areaId = filterArea;
      if (filterProduct) params.productId = filterProduct;
      if (filterMonth) params.month = filterMonth;
      if (filterYear) params.year = filterYear;

      const [demandsRes, areasRes, productsRes] = await Promise.all([
        API.get('/demand', { params }),
        API.get('/areas'),
        API.get('/products')
      ]);

      setDemands(demandsRes.data);
      setAreas(areasRes.data);
      setProducts(productsRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch demand logs. Please check server connections.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filterArea, filterProduct, filterMonth, filterYear]);

  const clearForm = () => {
    setProductId('');
    setAreaId('');
    setDemandQty('');
    setStockQty('');
    setProductionQty('');
    setMonth('5');
    setYear('2026');
    setSelectedRecordId(null);
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    if (products.length > 0) setProductId(products[0].id);
    if (areas.length > 0) setAreaId(areas[0].id);
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (record) => {
    clearForm();
    setSelectedRecordId(record.id);
    setProductId(record.productId);
    setAreaId(record.areaId);
    setDemandQty(record.demandQty.toString());
    setStockQty(record.stockQty.toString());
    setProductionQty(record.productionQty.toString());
    setMonth(record.month.toString());
    setYear(record.year.toString());
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!productId || !areaId || !demandQty || !stockQty || !productionQty || !month || !year) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    const dQty = parseFloat(demandQty);
    const sQty = parseFloat(stockQty);
    const pQty = parseFloat(productionQty);

    if (isNaN(dQty) || isNaN(sQty) || isNaN(pQty) || dQty < 0 || sQty < 0 || pQty < 0) {
      setError('Quantities must be non-negative numeric values.');
      return;
    }

    try {
      const payload = {
        productId,
        areaId,
        demandQty: dQty,
        stockQty: sQty,
        productionQty: pQty,
        month: parseInt(month, 10),
        year: parseInt(year, 10)
      };

      if (isEditMode) {
        await API.put(`/demand/${selectedRecordId}`, payload);
        setSuccess('Demand & stock record updated successfully!');
      } else {
        await API.post('/demand', payload);
        setSuccess('Demand & stock record added successfully!');
      }

      setIsModalOpen(false);
      clearForm();
      fetchData();

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while saving demand details.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this demand record?')) {
      try {
        await API.delete(`/demand/${id}`);
        setSuccess('Demand record deleted successfully.');
        fetchData();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete demand record.');
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Alert notifications */}
      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 text-emerald-700 rounded-2xl text-xs font-bold leading-relaxed shadow-sm">
          {success}
        </div>
      )}

      {/* Filter panel */}
      <div className="p-4 bg-white border border-gray-100 rounded-2xl shadow-sm flex flex-wrap items-center gap-4">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-gray-400">Area:</span>
          <select
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none"
          >
            <option value="">All Areas</option>
            {areas.map(a => (
              <option key={a.id} value={a.id}>{a.city} ({a.district})</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-gray-400">Product:</span>
          <select
            value={filterProduct}
            onChange={(e) => setFilterProduct(e.target.value)}
            className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none"
          >
            <option value="">All Products</option>
            {products.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-gray-400">Month:</span>
          <select
            value={filterMonth}
            onChange={(e) => setFilterMonth(e.target.value)}
            className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none"
          >
            <option value="">All Months</option>
            {months.map(m => (
              <option key={m.value} value={m.value}>{m.name}</option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-gray-400">Year:</span>
          <select
            value={filterYear}
            onChange={(e) => setFilterYear(e.target.value)}
            className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-600 focus:outline-none"
          >
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>
        </div>

        <div className="sm:ml-auto flex items-center gap-2">
          <button
            onClick={fetchData}
            disabled={loading}
            className="p-1.5 bg-gray-50 text-gray-500 hover:bg-gray-100 rounded-xl transition-colors"
            title="Reload logs"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          </button>
          
          <button
            onClick={handleOpenAddModal}
            className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1 shadow-md shadow-blue-500/10 hover:shadow-lg"
          >
            <Plus size={14} />
            <span>Record Demand</span>
          </button>
        </div>
      </div>

      {/* List Table Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden animate-fade-in">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-wider">Demand & Stock Logs</h2>
          <span className="text-[10px] bg-blue-50 text-blue-600 font-extrabold px-2 py-0.5 rounded-full">{demands.length} Records</span>
        </div>

        {loading && demands.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2" />
            <span className="text-xs font-medium">Loading demand records...</span>
          </div>
        ) : demands.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">Product</th>
                  <th className="px-6 py-3.5">Area</th>
                  <th className="px-6 py-3.5">Month/Year</th>
                  <th className="px-6 py-3.5">Demand Level</th>
                  <th className="px-6 py-3.5">Stock Level</th>
                  <th className="px-6 py-3.5">Production level</th>
                  <th className="px-6 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {demands.map((record) => {
                  const pName = record.product?.name || 'Unknown Crop';
                  const pUnit = record.product?.unit || 'kg';
                  const aName = record.area ? `${record.area.city}, ${record.area.district}` : 'Unknown Area';
                  
                  const isLowStock = record.stockQty < record.demandQty;
                  const isOverProduction = record.productionQty > record.demandQty * 1.2;
                  const isShortage = record.productionQty < record.demandQty * 0.8;

                  return (
                    <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <span className="block font-bold text-gray-800">{pName}</span>
                        <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wide">Category: {record.product?.category}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="block text-gray-800">{aName}</span>
                        <span className="text-[10px] text-gray-400 font-semibold">{record.area?.province} Province</span>
                      </td>
                      <td className="px-6 py-4 font-bold text-gray-600">
                        {months.find(m => m.value === record.month.toString())?.name || record.month} {record.year}
                      </td>
                      <td className="px-6 py-4 font-semibold text-gray-700">
                        {record.demandQty} {pUnit}
                      </td>
                      <td className="px-6 py-4">
                        <span className="block font-semibold text-gray-700">{record.stockQty} {pUnit}</span>
                        {isLowStock ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-rose-50 text-rose-600">
                            <AlertCircle size={8} /> Low Stock
                          </span>
                        ) : (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-emerald-50 text-emerald-700">
                            Sufficient
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span className="block font-semibold text-gray-700">{record.productionQty} {pUnit}</span>
                        {isOverProduction ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-blue-50 text-blue-600">
                            <AlertTriangle size={8} /> Over Production
                          </span>
                        ) : isShortage ? (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-amber-50 text-amber-700">
                            Shortage
                          </span>
                        ) : (
                          <span className="inline-flex px-1.5 py-0.5 rounded text-[9px] font-extrabold uppercase bg-gray-100 text-gray-600">
                            Balanced
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex gap-2.5">
                          <button
                            onClick={() => handleOpenEditModal(record)}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Edit record"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDelete(record.id)}
                            className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                            title="Delete record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-12 text-center text-gray-400">
            <TrendingUp size={36} className="mx-auto stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold">No demand/stock records found. Log one using "Record Demand" above.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Modify Demand/Stock Record' : 'Record Monthly Demand & Stock'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
              {error}
            </div>
          )}

          {/* Product Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Select Crop / Product
            </label>
            <select
              value={productId}
              onChange={(e) => setProductId(e.target.value)}
              disabled={isEditMode}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-bold bg-gray-50/50 text-gray-600"
            >
              {products.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.unit})</option>
              ))}
            </select>
          </div>

          {/* Area Select */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Select Geographical Area
            </label>
            <select
              value={areaId}
              onChange={(e) => setAreaId(e.target.value)}
              disabled={isEditMode}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-bold bg-gray-50/50 text-gray-600"
            >
              {areas.map(a => (
                <option key={a.id} value={a.id}>{a.city}, {a.district} ({a.province})</option>
              ))}
            </select>
          </div>

          {/* Quantities inputs */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Demand Qty
              </label>
              <input
                type="number"
                step="any"
                required
                placeholder="Demand level"
                value={demandQty}
                onChange={(e) => setDemandQty(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-gray-50/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Stock Qty
              </label>
              <input
                type="number"
                step="any"
                required
                placeholder="Stock level"
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-gray-50/50"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Production Qty
              </label>
              <input
                type="number"
                step="any"
                required
                placeholder="Production level"
                value={productionQty}
                onChange={(e) => setProductionQty(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-gray-50/50"
              />
            </div>
          </div>

          {/* Month / Year inputs */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Reporting Month
              </label>
              <select
                value={month}
                onChange={(e) => setMonth(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-bold bg-gray-50/50 text-gray-600"
              >
                {months.map(m => (
                  <option key={m.value} value={m.value}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Reporting Year
              </label>
              <select
                value={year}
                onChange={(e) => setYear(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-bold bg-gray-50/50 text-gray-600"
              >
                <option value="2025">2025</option>
                <option value="2026">2026</option>
                <option value="2027">2027</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 border border-gray-200 text-gray-500 hover:text-gray-700 rounded-xl text-xs font-bold hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/10 hover:shadow-lg transition-all"
            >
              {isEditMode ? 'Save Changes' : 'Log Quantities'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DemandRecords;
