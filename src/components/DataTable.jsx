import React from 'react';
import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from 'lucide-react';

const DataTable = ({
  columns = [],
  data = [],
  loading = false,
  pagination = null,
  onPageChange = () => {},
  searchValue = '',
  onSearchChange = null,
  searchPlaceholder = 'Search records...',
  filterOptions = null,
  selectedFilter = '',
  onFilterChange = null,
  emptyMessage = 'No records found'
}) => {
  return (
    <div className="bg-[#1e202a] rounded-2xl border border-slate-800/80 overflow-hidden shadow-xl">
      {/* Table Header Controls */}
      {(onSearchChange || onFilterChange) && (
        <div className="p-4 border-b border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 bg-[#222430]">
          {onSearchChange && (
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
              <input
                type="text"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={searchPlaceholder}
                className="w-full bg-[#181920] border border-slate-700/60 rounded-xl pl-10 pr-4 py-2 text-xs font-semibold text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>
          )}

          {onFilterChange && filterOptions && (
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <SlidersHorizontal size={16} className="text-emerald-400" />
              <select
                value={selectedFilter}
                onChange={(e) => onFilterChange(e.target.value)}
                className="bg-[#181920] border border-slate-700/60 rounded-xl px-3 py-2 text-xs font-semibold text-white focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                {filterOptions.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#181920] text-slate-400 uppercase tracking-wider font-extrabold border-b border-slate-800/80">
            <tr>
              {columns.map((col, idx) => (
                <th key={idx} className={`px-5 py-3.5 ${col.className || ''}`}>
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-slate-200">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12">
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-8 h-8 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                    <span className="text-xs font-bold text-slate-400">Loading data...</span>
                  </div>
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="text-center py-12 text-slate-500 font-bold">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((row, rIdx) => (
                <tr key={row._id || rIdx} className="hover:bg-[#252835]/50 transition-colors">
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className={`px-5 py-3.5 ${col.className || ''}`}>
                      {col.cell ? col.cell(row) : row[col.accessorKey]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      {pagination && pagination.totalPages > 1 && (
        <div className="p-4 border-t border-slate-800/80 flex items-center justify-between bg-[#181920] text-xs">
          <span className="text-slate-400 font-semibold">
            Page <strong className="text-white">{pagination.page}</strong> of{' '}
            <strong className="text-white">{pagination.totalPages}</strong> (Total {pagination.totalItems})
          </span>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onPageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="p-2 rounded-xl bg-[#222430] border border-slate-700/60 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:text-emerald-400 transition-colors"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => onPageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="p-2 rounded-xl bg-[#222430] border border-slate-700/60 text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:text-emerald-400 transition-colors"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
