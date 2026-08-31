import React, { useEffect, useState } from 'react';
import { getUsersApi, updateUserStatusApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Users, Shield, CheckCircle, Ban, AlertCircle } from 'lucide-react';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  // Modal for status change
  const [selectedUser, setSelectedUser] = useState(null);
  const [newStatus, setNewStatus] = useState('active');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchUsers(1);
  }, [search, statusFilter]);

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getUsersApi({ search, status: statusFilter, page, limit: 10 });
      if (res.data && res.data.success) {
        setUsers(res.data.data.items);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedUser) return;
    try {
      setUpdating(true);
      const res = await updateUserStatusApi(selectedUser._id, newStatus);
      if (res.data && res.data.success) {
        setMessage('Farmer status updated successfully');
        setSelectedUser(null);
        fetchUsers(pagination.page);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update user status');
    } finally {
      setUpdating(false);
    }
  };

  const columns = [
    {
      header: 'Farmer Name',
      accessorKey: 'fullName',
      cell: (row) => (
        <div>
          <span className="font-extrabold text-white block">{row.fullName}</span>
          <span className="text-[10px] text-slate-400 font-semibold">{row.preferredLanguage?.toUpperCase() || 'EN'} preferred</span>
        </div>
      )
    },
    {
      header: 'Mobile',
      accessorKey: 'mobile',
      cell: (row) => <span className="font-bold text-emerald-400">{row.mobile}</span>
    },
    {
      header: 'Location',
      cell: (row) => (
        <span className="font-semibold text-slate-300">
          {row.district?.name?.en || 'N/A'}, {row.province?.name?.en || ''}
        </span>
      )
    },
    {
      header: 'Farm Size',
      cell: (row) => (
        <span className="font-semibold text-slate-300">
          {row.farmSize ? `${row.farmSize} Acres` : 'Unspecified'}
        </span>
      )
    },
    {
      header: 'Registered',
      cell: (row) => <span className="text-slate-400 font-semibold">{new Date(row.createdAt).toLocaleDateString()}</span>
    },
    {
      header: 'Status',
      cell: (row) => {
        const s = row.accountStatus || 'active';
        let badge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        if (s === 'inactive') badge = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
        if (s === 'suspended') badge = 'bg-rose-500/10 text-rose-400 border-rose-500/20';

        return (
          <span className={`px-2.5 py-1 rounded-full border text-[10px] font-black uppercase tracking-wider ${badge}`}>
            {s}
          </span>
        );
      }
    },
    {
      header: 'Actions',
      cell: (row) => (
        <button
          onClick={() => {
            setSelectedUser(row);
            setNewStatus(row.accountStatus || 'active');
            setMessage('');
          }}
          className="px-3 py-1.5 rounded-xl bg-[#252835] border border-slate-700/60 text-slate-300 hover:text-emerald-400 text-xs font-bold transition-colors"
        >
          Change Status
        </button>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex items-center justify-between bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Users size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Farmer User Accounts</h2>
            <p className="text-xs text-slate-400 font-semibold">Manage registered farmer mobile app user profiles and status permissions</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold">
          {message}
        </div>
      )}

      {/* Farmers Data Table */}
      <DataTable
        columns={columns}
        data={users}
        loading={loading}
        pagination={pagination}
        onPageChange={(page) => fetchUsers(page)}
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Search by farmer name or mobile..."
        selectedFilter={statusFilter}
        onFilterChange={setStatusFilter}
        filterOptions={[
          { value: '', label: 'All Account Statuses' },
          { value: 'active', label: 'Active Farmers' },
          { value: 'inactive', label: 'Inactive Farmers' },
          { value: 'suspended', label: 'Suspended Farmers' }
        ]}
      />

      {/* Status Update Modal */}
      <Modal
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title={`Update Status: ${selectedUser?.fullName}`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-2">Account Status</label>
            <select
              value={newStatus}
              onChange={(e) => setNewStatus(e.target.value)}
              className="w-full bg-[#181920] border border-slate-700/60 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
            >
              <option value="active">Active (Full Mobile App Access)</option>
              <option value="inactive">Inactive (Deactivated Profile)</option>
              <option value="suspended">Suspended (Access Restricted)</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4">
            <button
              onClick={() => setSelectedUser(null)}
              className="px-4 py-2 rounded-xl bg-[#252835] text-slate-400 text-xs font-bold hover:text-white"
            >
              Cancel
            </button>
            <button
              onClick={handleStatusUpdate}
              disabled={updating}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black hover:bg-emerald-400 disabled:opacity-50"
            >
              {updating ? 'Updating...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;
