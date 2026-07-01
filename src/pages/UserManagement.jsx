import React, { useState, useEffect } from 'react';
import { Search, RefreshCw, User, Shield, Users, Smartphone, Mail, Calendar } from 'lucide-react';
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
      setError('Failed to fetch users. Please make sure you are logged in as an administrator.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Filtered users calculation
  const filteredUsers = users.filter((u) => {
    const nameMatch = u.name ? u.name.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const emailMatch = u.email ? u.email.toLowerCase().includes(searchQuery.toLowerCase()) : false;
    const matchesSearch = nameMatch || emailMatch;
    
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });

  // Calculate quick metrics
  const totalUsers = users.length;
  const adminUsers = users.filter((u) => u.role === 'ADMIN').length;
  const managerUsers = users.filter((u) => u.role === 'MANAGER').length;
  const dataEntryUsers = users.filter((u) => u.role === 'DATA_ENTRY' || u.role === 'USER').length;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <p className="text-xs font-semibold text-gray-400 mt-1">
            Monitor and manage dashboard and mobile app registered users.
          </p>
        </div>
        <button
          onClick={fetchUsers}
          disabled={loading}
          className="flex items-center gap-1.5 px-4 py-2 bg-white hover:bg-gray-50 text-gray-600 hover:text-gray-900 border border-gray-200 rounded-xl text-xs font-bold transition-all disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total Users */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">Total Registered</span>
            <h3 className="text-2xl font-black text-gray-800">{loading ? '...' : totalUsers}</h3>
            <span className="text-[10px] text-gray-400 font-semibold block mt-1">All accounts in the system</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-inner">
            <Users size={22} />
          </div>
        </div>

        {/* Admin Users */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">Administrators</span>
            <h3 className="text-2xl font-black text-gray-800">{loading ? '...' : adminUsers}</h3>
            <span className="text-[10px] text-amber-600 font-extrabold block mt-1">Full control admins</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shadow-inner">
            <Shield size={22} />
          </div>
        </div>

        {/* Manager Users */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">Managers</span>
            <h3 className="text-2xl font-black text-gray-800">{loading ? '...' : managerUsers}</h3>
            <span className="text-[10px] text-indigo-600 font-extrabold block mt-1">View reports & analysis</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shadow-inner">
            <User size={22} />
          </div>
        </div>

        {/* Data Entry Users */}
        <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider block mb-1">Data Entry Users</span>
            <h3 className="text-2xl font-black text-gray-800">{loading ? '...' : dataEntryUsers}</h3>
            <span className="text-[10px] text-emerald-600 font-extrabold block mt-1">Field logging agents</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shadow-inner">
            <Smartphone size={22} />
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
            placeholder="Search name or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-medium bg-white"
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <span className="text-[10px] font-black text-gray-400 uppercase tracking-wider">Filter Role:</span>
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-4 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-bold bg-white text-gray-700 cursor-pointer"
          >
            <option value="ALL">All Roles</option>
            <option value="ADMIN">Administrators</option>
            <option value="MANAGER">Managers</option>
            <option value="DATA_ENTRY">Data Entry Users</option>
            <option value="USER">Field Users (Legacy)</option>
          </select>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
          <h2 className="text-xs font-black text-gray-400 uppercase tracking-wider">User Directory</h2>
          <span className="text-[10px] bg-blue-50 text-blue-600 font-extrabold px-2 py-0.5 rounded-full">
            {filteredUsers.length} Total Shown
          </span>
        </div>

        {loading && users.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center text-gray-400">
            <RefreshCw size={24} className="animate-spin mb-2" />
            <span className="text-xs font-medium">Loading user details...</span>
          </div>
        ) : filteredUsers.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-gray-50/75 border-b border-gray-100 text-[10px] font-bold text-gray-400 uppercase tracking-wider">
                  <th className="px-6 py-3.5">User</th>
                  <th className="px-6 py-3.5">Email</th>
                  <th className="px-6 py-3.5">Role</th>
                  <th className="px-6 py-3.5">Joined Date</th>
                  <th className="px-6 py-3.5">Account Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 text-xs font-medium text-gray-700">
                {filteredUsers.map((userItem) => {
                  const isAdmin = userItem.role === 'ADMIN';
                  // Get user initials for profile avatar
                  const initials = userItem.name
                    ? userItem.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .substring(0, 2)
                        .toUpperCase()
                    : '';

                  return (
                    <tr key={userItem.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-xs font-extrabold shadow-sm ${
                            isAdmin 
                              ? 'bg-amber-50 text-amber-600 border border-amber-100' 
                              : 'bg-blue-50 text-blue-600 border border-blue-100'
                          }`}>
                            {initials || <User size={14} />}
                          </div>
                          <div>
                            <span className="font-bold text-gray-800 block">{userItem.name || 'Unknown User'}</span>
                            <span className="text-[10px] text-gray-400 block font-medium">ID: {userItem.id}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-1.5 text-gray-500 font-medium">
                          <Mail size={12} className="text-gray-400" />
                          <span>{userItem.email}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {userItem.role === 'ADMIN' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-amber-50 text-amber-700 border border-amber-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Shield size={10} className="fill-amber-700/10" />
                            Admin
                          </span>
                        ) : userItem.role === 'MANAGER' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 border border-indigo-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Shield size={10} className="fill-indigo-700/10" />
                            Manager
                          </span>
                        ) : userItem.role === 'DATA_ENTRY' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Smartphone size={10} className="fill-emerald-700/10" />
                            Data Entry User
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-gray-50 text-gray-700 border border-gray-100 rounded-full text-[10px] font-black uppercase tracking-wide">
                            <Smartphone size={10} className="fill-gray-700/10" />
                            Field User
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
                        <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-600 rounded-full text-[10px] font-extrabold">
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
            <Users size={40} className="mx-auto stroke-[1.5] mb-2" />
            <p className="text-xs font-semibold">No registered users matched the filters.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserManagement;
