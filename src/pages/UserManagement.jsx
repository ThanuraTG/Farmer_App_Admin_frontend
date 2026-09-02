import React, { useEffect, useState } from 'react';
import { getUsersApi, createUserApi, updateUserApi, updateUserStatusApi } from '../api/apiServices';
import DataTable from '../components/DataTable';
import Modal from '../components/Modal';
import { Users, UserPlus, Shield, CheckCircle, Ban, AlertCircle, Phone, Mail, Lock, MapPin, Globe, Check, Edit2, Pencil } from 'lucide-react';

// Sri Lanka Location Cascading Data (Provinces -> Districts -> DS Divisions)
const SRI_LANKA_LOCATIONS = {
  'Western': {
    'Colombo': ['Colombo', 'Thimbirigasyaya', 'Sri Jayawardenepura Kotte', 'Dehiwala', 'Moratuwa', 'Homagama', 'Kaduwela', 'Kesbewa', 'Maharagama', 'Ratmalana'],
    'Gampaha': ['Gampaha', 'Negombo', 'Kelaniya', 'Ja-Ela', 'Veyangoda', 'Attanagalla', 'Biyagama', 'Divulapitiya', 'Dompe', 'Katana', 'Minuwangoda', 'Mirigama'],
    'Kalutara': ['Kalutara', 'Panadura', 'Horana', 'Matugama', 'Bandaragama', 'Beruwala', 'Bulathsinhala', 'Ingiriya', 'Millaniya']
  },
  'Central': {
    'Kandy': ['Kandy', 'Peradeniya', 'Gampola', 'Nawalapitiya', 'Akurana', 'Kundasale', 'Pathadumbara', 'Poojapitiya', 'Udunuwara', 'Yatinuwara'],
    'Matale': ['Matale', 'Dambulla', 'Galewela', 'Naula', 'Pallepola', 'Rattota', 'Sigiriya', 'Yatawatta'],
    'Nuwara Eliya': ['Nuwara Eliya', 'Hatton', 'Hanguranketha', 'Kothmale', 'Walapane', 'Ambagamuwa']
  },
  'Southern': {
    'Galle': ['Galle', 'Ambalangoda', 'Hikkaduwa', 'Elpitiya', 'Baddegama', 'Bentota', 'Bope-Poddala', 'Habaraduwa', 'Karandeniya', 'Niyagama'],
    'Matara': ['Matara', 'Weligama', 'Akuressa', 'Hakmana', 'Devinuwara', 'Dickwella', 'Kamburupitiya', 'Pasgoda', 'Thihagoda'],
    'Hambantota': ['Hambantota', 'Tangalle', 'Tissamaharama', 'Ambalantota', 'Beliatta', 'Katuwana', 'Lunugamvehera', 'Okewela', 'Weeraketiya']
  },
  'Northern': {
    'Jaffna': ['Jaffna', 'Nallur', 'Chavakachcheri', 'Point Pedro', 'Karainagar', 'Kayts', 'Maruthankerney', 'Thalaimannar', 'Vadamaradchi'],
    'Kilinochchi': ['Kilinochchi', 'Kandavalai', 'Pachchilaipalli', 'Poonakary'],
    'Mannar': ['Mannar', 'Manthai West', 'Madhu', 'Nanaddan', 'Musali'],
    'Mullaitivu': ['Mullaitivu', 'Manthai East', 'Maritimepattu', 'Oddusuddan', 'Puthukkudiyiruppu', 'Thunukkai'],
    'Vavuniya': ['Vavuniya', 'Vavuniya North', 'Vavuniya South', 'Vengalacheddikulam']
  },
  'Eastern': {
    'Trincomalee': ['Trincomalee', 'Kinniya', 'Kantalai', 'Gomarankadawala', 'Kuchchaveli', 'Muttur', 'Padavi Sri Pura', 'Seruvila'],
    'Batticaloa': ['Batticaloa', 'Kattankudy', 'Valachchenai', 'Eravur Town', 'Koralai Pattu', 'Manmunai', 'Porativu Pattu'],
    'Ampara': ['Ampara', 'Kalmunai', 'Sammanthurai', 'Akkaraipattu', 'Addalaichenai', 'Dehiattakandiya', 'Mahaoya', 'Padiyathalawa', 'Uhana']
  },
  'North Western': {
    'Kurunegala': ['Kurunegala', 'Kuliyapitiya', 'Pannala', 'Maho', 'Alawwa', 'Bingiriya', 'Giribawa', 'Ibbagamuwa', 'Narammala', 'Nikaweratiya', 'Wariyapola'],
    'Puttalam': ['Puttalam', 'Chilaw', 'Wennappuwa', 'Nattandiya', 'Anamaduwa', 'Dankotuwa', 'Kalpitiya', 'Karuwalagaswewa', 'Mahawewa', 'Mundel']
  },
  'North Central': {
    'Anuradhapura': ['Anuradhapura', 'Kekirawa', 'Eppawala', 'Medawachchiya', 'Galenbindunuwewa', 'Galnewa', 'Horowpothana', 'Ipalogama', 'Kahatagasdigiliya', 'Mihintale', 'Nochchiyagama', 'Padaviya', 'Thambuttegama'],
    'Polonnaruwa': ['Polonnaruwa', 'Hingurakgoda', 'Kaduruwela', 'Dimbulagala', 'Elahera', 'Lankapura', 'Medirigiriya', 'Thamankaduwa', 'Welikanda']
  },
  'Uva': {
    'Badulla': ['Badulla', 'Keppetipola', 'Bandarawela', 'Welimada', 'Hali-Ela', 'Ella', 'Haputale', 'Kandaketiya', 'Mahiyanganaya', 'Passara', 'Uva-Paranagama'],
    'Moneragala': ['Moneragala', 'Wellawaya', 'Bibile', 'Kataragama', 'Badalkumbura', 'Buttala', 'Madulla', 'Medagama', 'Sevanagala', 'Thanamalwila']
  },
  'Sabaragamuwa': {
    'Ratnapura': ['Ratnapura', 'Embilipitiya', 'Balangoda', 'Eheliyagoda', 'Ayagama', 'Elapatha', 'Godakawela', 'Imbulpe', 'Kahawatta', 'Kuruwita', 'Nivithigala', 'Pelmadulla'],
    'Kegalle': ['Kegalle', 'Mawanella', 'Rambukkana', 'Warakapola', 'Aranayaka', 'Bulathkohupitiya', 'Dehiovita', 'Deraniyagala', 'Galigamuwa', 'Ruwanwella', 'Yatiyanthota']
  }
};

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, totalItems: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  
  // Status Update Modal State
  const [selectedUser, setSelectedUser] = useState(null);
  const [newStatus, setNewStatus] = useState('active');
  const [updating, setUpdating] = useState(false);
  const [message, setMessage] = useState('');

  // Add User Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  
  const [formData, setFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    confirmPassword: '',
    province: '',
    district: '',
    division: '',
    preferredLanguage: 'en',
    role: 'farmer'
  });

  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [availableDivisions, setAvailableDivisions] = useState([]);

  // Edit User Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editFormError, setEditFormError] = useState('');
  const [editFormData, setEditFormData] = useState({
    fullName: '',
    mobile: '',
    email: '',
    password: '',
    province: '',
    district: '',
    division: '',
    preferredLanguage: 'en',
    role: 'farmer',
    accountStatus: 'active'
  });
  const [editAvailableDistricts, setEditAvailableDistricts] = useState([]);
  const [editAvailableDivisions, setEditAvailableDivisions] = useState([]);

  useEffect(() => {
    fetchUsers(1);
  }, [search, statusFilter, roleFilter]);

  const fetchUsers = async (page = 1) => {
    try {
      setLoading(true);
      const res = await getUsersApi({ search, status: statusFilter, role: roleFilter, page, limit: 10 });
      if (res.data && res.data.success) {
        setUsers(res.data.data.items);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async () => {
    if (!selectedUser) return;
    const userId = selectedUser._id || selectedUser.id || selectedUser.user_id;
    if (!userId) {
      setMessage('Error: Invalid User ID');
      return;
    }
    try {
      setUpdating(true);
      const res = await updateUserStatusApi(userId, newStatus);
      if (res.data && res.data.success) {
        setMessage(`User status updated to '${newStatus.toUpperCase()}' successfully`);
        setSelectedUser(null);
        fetchUsers(pagination.page);
      }
    } catch (err) {
      setMessage(err.response?.data?.message || 'Failed to update user status');
    } finally {
      setUpdating(false);
    }
  };

  // Add Modal Province change -> update District options
  const handleProvinceChange = (e) => {
    const selectedProv = e.target.value;
    setFormData((prev) => ({
      ...prev,
      province: selectedProv,
      district: '',
      division: ''
    }));

    if (selectedProv && SRI_LANKA_LOCATIONS[selectedProv]) {
      setAvailableDistricts(Object.keys(SRI_LANKA_LOCATIONS[selectedProv]));
    } else {
      setAvailableDistricts([]);
    }
    setAvailableDivisions([]);
  };

  // Add Modal District change -> update Division options
  const handleDistrictChange = (e) => {
    const selectedDist = e.target.value;
    setFormData((prev) => ({
      ...prev,
      district: selectedDist,
      division: ''
    }));

    if (formData.province && selectedDist && SRI_LANKA_LOCATIONS[formData.province]?.[selectedDist]) {
      setAvailableDivisions(SRI_LANKA_LOCATIONS[formData.province][selectedDist]);
    } else {
      setAvailableDivisions([]);
    }
  };

  // Edit Modal Province change
  const handleEditProvinceChange = (e) => {
    const selectedProv = e.target.value;
    setEditFormData((prev) => ({
      ...prev,
      province: selectedProv,
      district: '',
      division: ''
    }));

    if (selectedProv && SRI_LANKA_LOCATIONS[selectedProv]) {
      setEditAvailableDistricts(Object.keys(SRI_LANKA_LOCATIONS[selectedProv]));
    } else {
      setEditAvailableDistricts([]);
    }
    setEditAvailableDivisions([]);
  };

  // Edit Modal District change
  const handleEditDistrictChange = (e) => {
    const selectedDist = e.target.value;
    setEditFormData((prev) => ({
      ...prev,
      district: selectedDist,
      division: ''
    }));

    if (editFormData.province && selectedDist && SRI_LANKA_LOCATIONS[editFormData.province]?.[selectedDist]) {
      setEditAvailableDivisions(SRI_LANKA_LOCATIONS[editFormData.province][selectedDist]);
    } else {
      setEditAvailableDivisions([]);
    }
  };

  // Open Edit User Modal
  const openEditModal = (user) => {
    setEditingUser(user);
    setEditFormError('');

    const prov = typeof user.province === 'object' ? user.province?.name?.en || '' : user.province || '';
    const dist = typeof user.district === 'object' ? user.district?.name?.en || '' : user.district || '';
    const div = typeof user.division === 'object' ? user.division?.name || '' : user.division || '';

    setEditFormData({
      fullName: user.fullName || user.username || '',
      mobile: user.mobile || user.phone_number || '',
      email: user.email || '',
      password: '',
      province: prov,
      district: dist,
      division: div,
      preferredLanguage: user.preferredLanguage || 'en',
      role: user.role || 'farmer',
      accountStatus: user.accountStatus || 'active'
    });

    if (prov && SRI_LANKA_LOCATIONS[prov]) {
      const dists = Object.keys(SRI_LANKA_LOCATIONS[prov]);
      setEditAvailableDistricts(dists);
      if (dist && SRI_LANKA_LOCATIONS[prov][dist]) {
        setEditAvailableDivisions(SRI_LANKA_LOCATIONS[prov][dist]);
      } else {
        setEditAvailableDivisions([]);
      }
    } else {
      setEditAvailableDistricts([]);
      setEditAvailableDivisions([]);
    }
  };

  // Handle Add User Form Submission
  const handleAddUserSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!formData.fullName.trim()) {
      setFormError('Full Name is required');
      return;
    }
    if (!formData.mobile.trim()) {
      setFormError('Mobile Number is required');
      return;
    }
    if (!formData.password) {
      setFormError('Password is required');
      return;
    }
    if (formData.password.length < 6) {
      setFormError('Password must be at least 6 characters long');
      return;
    }
    if (formData.password !== formData.confirmPassword) {
      setFormError('Password and Confirm Password do not match');
      return;
    }

    try {
      setSubmitting(true);
      const res = await createUserApi(formData);
      if (res.data && res.data.success) {
        setMessage(`User '${formData.fullName}' created successfully as ${formData.role.toUpperCase()}`);
        setIsAddModalOpen(false);
        setFormData({
          fullName: '',
          mobile: '',
          email: '',
          password: '',
          confirmPassword: '',
          province: '',
          district: '',
          division: '',
          preferredLanguage: 'en',
          role: 'farmer'
        });
        setAvailableDistricts([]);
        setAvailableDivisions([]);
        fetchUsers(1);
      }
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create user. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Handle Edit User Form Submission
  const handleEditUserSubmit = async (e) => {
    e.preventDefault();
    if (!editingUser) return;
    setEditFormError('');

    if (!editFormData.fullName.trim()) {
      setEditFormError('Full Name is required');
      return;
    }
    if (!editFormData.mobile.trim()) {
      setEditFormError('Mobile Number is required');
      return;
    }
    if (editFormData.password && editFormData.password.length < 6) {
      setEditFormError('New password must be at least 6 characters long');
      return;
    }

    const userId = editingUser._id || editingUser.id || editingUser.user_id;
    if (!userId) {
      setEditFormError('Error: Invalid User ID');
      return;
    }

    try {
      setEditSubmitting(true);
      const res = await updateUserApi(userId, editFormData);
      if (res.data && res.data.success) {
        setMessage(`User '${editFormData.fullName}' updated successfully`);
        setEditingUser(null);
        fetchUsers(pagination.page);
      }
    } catch (err) {
      setEditFormError(err.response?.data?.message || 'Failed to update user. Please try again.');
    } finally {
      setEditSubmitting(false);
    }
  };

  const getLanguageLabel = (lang) => {
    if (!lang) return 'English';
    const l = lang.toLowerCase();
    if (l === 'si' || l === 'sinhala') return 'Sinhala (සිංහල)';
    if (l === 'ta' || l === 'tamil') return 'Tamil (தமிழ்)';
    return 'English';
  };

  const columns = [
    {
      header: 'User Details',
      accessorKey: 'fullName',
      cell: (row) => {
        const name = row.fullName || row.username || 'User';
        const role = row.role || 'farmer';
        
        let roleBadge = 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        if (role === 'admin') roleBadge = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
        if (role === 'data_entry') roleBadge = 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        if (role === 'manager') roleBadge = 'bg-amber-500/10 text-amber-400 border-amber-500/20';

        return (
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-white">{name}</span>
              <span className={`px-2 py-0.5 rounded-md border text-[9px] font-black uppercase tracking-wider ${roleBadge}`}>
                {role.replace('_', ' ')}
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">
              {row.email ? row.email : 'No email linked'}
            </span>
          </div>
        );
      }
    },
    {
      header: 'Mobile',
      accessorKey: 'mobile',
      cell: (row) => <span className="font-bold text-emerald-400">{row.mobile || row.phone_number || 'N/A'}</span>
    },
    {
      header: 'Location',
      cell: (row) => {
        const distName = typeof row.district === 'object' ? row.district?.name?.en : row.district;
        const provName = typeof row.province === 'object' ? row.province?.name?.en : row.province;
        const divName = typeof row.division === 'object' ? row.division?.name : row.division;

        const locationStr = [divName, distName, provName].filter(Boolean).join(', ');
        return <span className="font-semibold text-slate-300 text-xs">{locationStr || 'Not Specified'}</span>;
      }
    },
    {
      header: 'Language',
      cell: (row) => (
        <span className="font-semibold text-slate-300 text-xs">
          {getLanguageLabel(row.preferredLanguage)}
        </span>
      )
    },
    {
      header: 'Registered',
      cell: (row) => <span className="text-slate-400 font-semibold text-xs">{row.createdAt ? new Date(row.createdAt).toLocaleDateString() : 'N/A'}</span>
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
        <div className="flex items-center gap-2">
          <button
            onClick={() => openEditModal(row)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 text-xs font-bold transition-all"
            title="Edit User Details"
          >
            <Pencil size={12} />
            <span>Edit</span>
          </button>
          <button
            onClick={() => {
              setSelectedUser(row);
              setNewStatus(row.accountStatus || 'active');
              setMessage('');
            }}
            className="px-3 py-1.5 rounded-xl bg-[#252835] border border-slate-700/60 text-slate-300 hover:text-white text-xs font-bold transition-colors"
          >
            Status
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Users size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">System User Accounts</h2>
            <p className="text-xs text-slate-400 font-semibold">Manage Farmers (Mobile App), Admins, and Data Entry personnel accounts & active status</p>
          </div>
        </div>

        <button
          onClick={() => {
            setFormError('');
            setIsAddModalOpen(true);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg hover:opacity-90 active:scale-95 transition-all"
        >
          <UserPlus size={16} />
          <span>Add New User</span>
        </button>
      </div>

      {message && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold flex items-center justify-between">
          <span>{message}</span>
          <button onClick={() => setMessage('')} className="text-slate-400 hover:text-white text-xs">✕</button>
        </div>
      )}

      {/* Role & Search Data Table */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3 bg-[#1e202a] p-3 rounded-xl border border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 px-2">Filter Role:</span>
          <button
            onClick={() => setRoleFilter('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === '' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-[#252835] text-slate-400 hover:text-white'
            }`}
          >
            All Roles
          </button>
          <button
            onClick={() => setRoleFilter('farmer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === 'farmer' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40' : 'bg-[#252835] text-slate-400 hover:text-white'
            }`}
          >
            Farmers (Mobile App)
          </button>
          <button
            onClick={() => setRoleFilter('admin')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === 'admin' ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40' : 'bg-[#252835] text-slate-400 hover:text-white'
            }`}
          >
            Admins (Web Dashboard)
          </button>
          <button
            onClick={() => setRoleFilter('data_entry')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              roleFilter === 'data_entry' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/40' : 'bg-[#252835] text-slate-400 hover:text-white'
            }`}
          >
            Data Entry Staff (Web Dashboard)
          </button>
        </div>

        <DataTable
          columns={columns}
          data={users}
          loading={loading}
          pagination={pagination}
          onPageChange={(page) => fetchUsers(page)}
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Search by user name, mobile, email..."
          selectedFilter={statusFilter}
          onFilterChange={setStatusFilter}
          filterOptions={[
            { value: '', label: 'All Account Statuses' },
            { value: 'active', label: 'Active Accounts' },
            { value: 'inactive', label: 'Inactive Accounts' },
            { value: 'suspended', label: 'Suspended Accounts' }
          ]}
        />
      </div>

      {/* Add New User Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Register New User Account"
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleAddUserSubmit} className="space-y-4 text-slate-200">
          {formError && (
            <div className="p-3.5 bg-rose-950/50 border border-rose-800/60 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{formError}</span>
            </div>
          )}

          {/* Role Selection */}
          <div>
            <label className="text-xs font-extrabold text-slate-300 uppercase block mb-1.5">System Role</label>
            <div className="grid grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, role: 'farmer' }))}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  formData.role === 'farmer'
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-md'
                    : 'bg-[#181920] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-black">Farmer</span>
                <span className="text-[10px] opacity-80 mt-1">Mobile App Access Only</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, role: 'admin' }))}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  formData.role === 'admin'
                    ? 'bg-purple-500/15 border-purple-500 text-purple-400 shadow-md'
                    : 'bg-[#181920] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-black">Admin</span>
                <span className="text-[10px] opacity-80 mt-1">Full Web Access</span>
              </button>

              <button
                type="button"
                onClick={() => setFormData((p) => ({ ...p, role: 'data_entry' }))}
                className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all ${
                  formData.role === 'data_entry'
                    ? 'bg-blue-500/15 border-blue-500 text-blue-400 shadow-md'
                    : 'bg-[#181920] border-slate-800 text-slate-400 hover:border-slate-700'
                }`}
              >
                <span className="text-xs font-black">Data Entry</span>
                <span className="text-[10px] opacity-80 mt-1">Web Entry Access</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Full Name <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <Users size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="Enter full name..."
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Mobile Number <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={formData.mobile}
                  onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                  placeholder="e.g. 0770000000"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Email Address - Optional */}
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between mb-1">
                <span>Email Address</span>
                <span className="text-[10px] text-slate-400 font-semibold bg-slate-800 px-2 py-0.5 rounded">Optional</span>
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="user@example.com (Optional)"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Password <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  placeholder="Minimum 6 characters"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Confirm Password <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  placeholder="Re-enter password"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Province Selection */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Province</label>
              <select
                value={formData.province}
                onChange={handleProvinceChange}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Select Province --</option>
                {Object.keys(SRI_LANKA_LOCATIONS).map((prov) => (
                  <option key={prov} value={prov}>
                    {prov} Province
                  </option>
                ))}
              </select>
            </div>

            {/* District Selection */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">District</label>
              <select
                value={formData.district}
                onChange={handleDistrictChange}
                disabled={!formData.province}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="">-- Select District --</option>
                {availableDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            {/* Divisional Secretariat / Division */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Divisional Secretariat / Division</label>
              {availableDivisions.length > 0 ? (
                <select
                  value={formData.division}
                  onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">-- Select DS Division --</option>
                  {availableDivisions.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={formData.division}
                  onChange={(e) => setFormData({ ...formData, division: e.target.value })}
                  placeholder="Enter Division..."
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              )}
            </div>

            {/* Preferred Language */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Preferred Language</label>
              <select
                value={formData.preferredLanguage}
                onChange={(e) => setFormData({ ...formData, preferredLanguage: e.target.value })}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="si">Sinhala (සිංහල)</option>
                <option value="ta">Tamil (தமிழ்)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2.5 rounded-xl bg-[#252835] text-slate-400 text-xs font-bold hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 font-black text-xs hover:opacity-90 disabled:opacity-50 shadow-lg"
            >
              {submitting ? 'Creating User...' : 'Create Account'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={!!editingUser}
        onClose={() => setEditingUser(null)}
        title={`Edit User: ${editingUser?.fullName || editingUser?.username}`}
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleEditUserSubmit} className="space-y-4 text-slate-200">
          {editFormError && (
            <div className="p-3.5 bg-rose-950/50 border border-rose-800/60 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2">
              <AlertCircle size={16} />
              <span>{editFormError}</span>
            </div>
          )}

          {/* System Role & Account Status */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-extrabold text-slate-300 uppercase block mb-1.5">System Role</label>
              <select
                value={editFormData.role}
                onChange={(e) => setEditFormData({ ...editFormData, role: e.target.value })}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="farmer">Farmer (Mobile App Only)</option>
                <option value="admin">Admin (Full Web Access)</option>
                <option value="data_entry">Data Entry Staff (Web Access)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-extrabold text-slate-300 uppercase block mb-1.5">Account Status</label>
              <select
                value={editFormData.accountStatus}
                onChange={(e) => setEditFormData({ ...editFormData, accountStatus: e.target.value })}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="active">Active (Access Allowed)</option>
                <option value="inactive">Inactive (Deactivated Profile)</option>
                <option value="suspended">Suspended (Access Restricted)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Full Name */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Full Name <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <Users size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={editFormData.fullName}
                  onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
                  placeholder="Enter full name..."
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Mobile Number */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">
                Mobile Number <span className="text-emerald-400">*</span>
              </label>
              <div className="relative">
                <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="text"
                  required
                  value={editFormData.mobile}
                  onChange={(e) => setEditFormData({ ...editFormData, mobile: e.target.value })}
                  placeholder="e.g. 0770000000"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Email Address - Optional */}
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between mb-1">
                <span>Email Address</span>
                <span className="text-[10px] text-slate-400 font-semibold bg-slate-800 px-2 py-0.5 rounded">Optional</span>
              </label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="email"
                  value={editFormData.email}
                  onChange={(e) => setEditFormData({ ...editFormData, email: e.target.value })}
                  placeholder="user@example.com (Optional)"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Change Password Optional */}
            <div className="md:col-span-2">
              <label className="text-xs font-bold text-slate-300 flex items-center justify-between mb-1">
                <span>Reset Password</span>
                <span className="text-[10px] text-slate-400 font-semibold bg-slate-800 px-2 py-0.5 rounded">Leave blank to keep current</span>
              </label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="password"
                  value={editFormData.password}
                  onChange={(e) => setEditFormData({ ...editFormData, password: e.target.value })}
                  placeholder="Enter new password (optional)"
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl pl-10 pr-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            {/* Province Selection */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Province</label>
              <select
                value={editFormData.province}
                onChange={handleEditProvinceChange}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="">-- Select Province --</option>
                {Object.keys(SRI_LANKA_LOCATIONS).map((prov) => (
                  <option key={prov} value={prov}>
                    {prov} Province
                  </option>
                ))}
              </select>
            </div>

            {/* District Selection */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">District</label>
              <select
                value={editFormData.district}
                onChange={handleEditDistrictChange}
                disabled={!editFormData.province}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500 disabled:opacity-50"
              >
                <option value="">-- Select District --</option>
                {editAvailableDistricts.map((dist) => (
                  <option key={dist} value={dist}>
                    {dist}
                  </option>
                ))}
              </select>
            </div>

            {/* Divisional Secretariat / Division */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Divisional Secretariat / Division</label>
              {editAvailableDivisions.length > 0 ? (
                <select
                  value={editFormData.division}
                  onChange={(e) => setEditFormData({ ...editFormData, division: e.target.value })}
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="">-- Select DS Division --</option>
                  {editAvailableDivisions.map((div) => (
                    <option key={div} value={div}>
                      {div}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  value={editFormData.division}
                  onChange={(e) => setEditFormData({ ...editFormData, division: e.target.value })}
                  placeholder="Enter Division..."
                  className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
                />
              )}
            </div>

            {/* Preferred Language */}
            <div>
              <label className="text-xs font-bold text-slate-300 block mb-1">Preferred Language</label>
              <select
                value={editFormData.preferredLanguage}
                onChange={(e) => setEditFormData({ ...editFormData, preferredLanguage: e.target.value })}
                className="w-full bg-[#181920] border border-slate-800 rounded-xl px-3.5 py-2.5 text-xs font-bold text-white focus:outline-none focus:border-emerald-500"
              >
                <option value="si">Sinhala (සිංහල)</option>
                <option value="ta">Tamil (தமிழ்)</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              type="button"
              onClick={() => setEditingUser(null)}
              className="px-4 py-2.5 rounded-xl bg-[#252835] text-slate-400 text-xs font-bold hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={editSubmitting}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 text-slate-950 font-black text-xs hover:bg-emerald-400 disabled:opacity-50 shadow-lg"
            >
              {editSubmitting ? 'Saving Updates...' : 'Save User Updates'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Status Update Modal */}
      <Modal
        isOpen={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        title={`Update Status: ${selectedUser?.fullName || selectedUser?.username}`}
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
              <option value="active">Active (Access Allowed)</option>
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
              {updating ? 'Updating Status...' : 'Save Status Change'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default UserManagement;
