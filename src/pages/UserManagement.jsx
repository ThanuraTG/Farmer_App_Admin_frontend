import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, User, Shield, Users, Smartphone, Mail, Calendar, MapPin } from 'lucide-react';
import API from '../api/axios';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/auth/users');
      setUsers(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch user directory. Please make sure you are logged in as an administrator.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtered users calculation
  const filteredUsers = users.filter((u) => {
    const usernameMatch = u.username ? u.username.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const emailMatch = u.email ? u.email.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const matchesSearch = usernameMatch || emailMatch;
    
    const matchesRole = roleFilter === 'ALL' || u.role?.toLowerCase() === roleFilter.toLowerCase();
    
    return matchesSearch && matchesRole;
  });

  // Calculate quick metrics (aligned with lowercase roles)
  const totalUsers = users.length;
  const adminUsers = users.filter((u) => u.role?.toLowerCase() === 'admin').length;
  const managerUsers = users.filter((u) => u.role?.toLowerCase() === 'manager').length;
  const dataEntryUsers = users.filter((u) => u.role?.toLowerCase() === 'data_entry').length;
  const farmerUsers = users.filter((u) => u.role?.toLowerCase() === 'farmer').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-xs font-semibold text-gray-400 mt-1">
            Monitor and manage dashboard administrators, staff, and registered mobile app farmers.
          </p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 border border-gray-200 rounded-xl text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Total Users */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Total Users</span>
            <h3 className="text-xl font-black text-gray-800">{loading ? '...' : totalUsers}</h3>
            <span className="text-[9px] text-gray-400 font-semibold block mt-0.5">All accounts registered</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
            <Users size={18} />
          </div>
        </div>

        {/* Farmer Users */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Farmers</span>
            <h3 className="text-xl font-black text-gray-800">{loading ? '...' : farmerUsers}</h3>
            <span className="text-[9px] text-emerald-600 font-extrabold block mt-0.5">Mobile farmers</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-emerald-100/50 text-emerald-700 flex items-center justify-center shadow-inner">
            <Smartphone size={18} />
          </div>
        </div>

        {/* Admin Users */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Admins</span>
            <h3 className="text-xl font-black text-gray-800">{loading ? '...' : adminUsers}</h3>
            <span className="text-[9px] text-amber-600 font-extrabold block mt-0.5">Full controllers</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-inner">
            <Shield size={18} />
          </div>
        </div>

        {/* Manager Users */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Managers</span>
            <h3 className="text-xl font-black text-gray-800">{loading ? '...' : managerUsers}</h3>
            <span className="text-[9px] text-indigo-600 font-extrabold block mt-0.5">Report analysts</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
            <User size={18} />
          </div>
        </div>

        {/* Data Entry Users */}
        <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-gray-400 uppercase tracking-wider block mb-1">Data Entry</span>
            <h3 className="text-xl font-black text-gray-800">{loading ? '...' : dataEntryUsers}</h3>
            <span className="text-[9px] text-purple-600 font-extrabold block mt-0.5">Price log agents</span>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shadow-inner">
            <User size={18} />
          </div>
        </div>
      </div>

      {/* Error notification */}
      {error && (
        <div className="p-4 bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl text-xs font-bold leading-relaxed shadow-sm">
          {error}
        </div>
      )}

      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:max-w-xs">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
            <Search size={16} />
          </div>
          <input
            type="text"
            placeholder="Search username or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-white"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-bold bg-white text-gray-700 cursor-pointer shadow-sm"
          >
            <option value="ALL">All Roles</option>
            <option value="FARMER">Farmers</option>
            <option value="ADMIN">Administrators</option>
            <option value="MANAGER">Managers</option>
            <option value="DATA_ENTRY">Data Entry Users</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-wider">User Directory</h2>
          <span className="text-[10px] bg-emerald-50 text-emerald-600 font-extrabold px-2 py-0.5 rounded-full">
            {filteredUsers.length} Total Shown
          </span>
        </div>

        {loading && users.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2" />
            <span className="text-xs font-medium">Loading user directory...</span>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-6 py-3.5">Email / Phone</th>
                  <th className="px-6 py-3.5">Division (Location)</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Joined Date</th>
                  <th className="px-6 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {filteredUsers.map((userItem) => {
                  const roleLower = userItem.role?.toLowerCase();
                  const isAdmin = roleLower === 'admin';
                  // Get initials for profile avatar
                  const initials = userItem.username
                    ? userItem.username
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()
                    : '';

                  return (
                    <tr key={userItem.id || userItem.user_id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold shadow-sm ${
                            isAdmin 
                              ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                              : roleLower === 'farmer'
                              ? 'bg-emerald-50 text-emerald-600 border border-emerald-100'
                              : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
                          }`}>
                            {initials || <User size={14} />}
                          </div>
                          <div>
                            <span className="font-bold text-gray-800 block">{userItem.username || 'Unknown User'}</span>
                            <span className="text-[10px] text-gray-400 block font-medium">ID: {userItem.id || userItem.user_id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 space-y-0.5">
                        <div className="flex items-center gap-1.5 text-gray-500 font-medium">
                          <Mail size={12} className="text-gray-400" />
                          <span>{userItem.email}</span>
                        </div>
                        {userItem.phone_number && (
                          <div className="text-[10px] text-gray-400 font-bold">
                            📞 {userItem.phone_number}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {userItem.division_id || userItem.division ? (
                          <div className="flex items-center gap-1 text-emerald-700 font-semibold">
                            <MapPin size={12} className="text-emerald-500" />
                            <span>{userItem.division?.name || userItem.division_id?.name}</span>
                          </div>
                        ) : (
                          <span className="text-gray-400 font-semibold">N/A (Staff)</span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        {roleLower === 'admin' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Shield size={10} className="fill-amber-700/10" />
                            Admin
                          </span>
                        ) : roleLower === 'manager' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Shield size={10} className="fill-indigo-700/10" />
                            Manager
                          </span>
                        ) : roleLower === 'data_entry' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-purple-50 text-purple-700 border border-purple-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <User size={10} />
                            Data Entry
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Smartphone size={10} />
                            Farmer
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-gray-500 font-semibold">
                          <Calendar size={12} className="text-gray-400" />
                          <span>{userItem.createdAt ? new Date(userItem.createdAt).toLocaleDateString(undefined, {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric'
                          }) : 'N/A'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-extrabold border border-emerald-100">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                          Active
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="p-16 text-center text-gray-400">
            <Users size={40} className="mx-auto stroke-[1.5] mb-2 text-emerald-500" />
            <p className="text-xs font-semibold">No registered users matched the filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
