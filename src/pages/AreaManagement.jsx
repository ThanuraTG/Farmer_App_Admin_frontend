import { CheckCircle2, Edit2, Filter, Layers, MapPin, Menu, Plus, RefreshCw, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import API from '../api/axios';
import Modal from '../components/Modal';
import SriLankaMap from '../components/SriLankaMap';

/**
 * Hierarchical Sri Lanka Division & Polling Division dataset
 */
const SRI_LANKA_HIERARCHY = [
  // Western Province
  {
    province: 'Western Province',
    provinceSi: 'බස්නාහිර පළාත',
    district: 'Colombo District',
    districtSi: 'කොළඹ දිස්ත්‍රික්කය',
    latitude: 6.9271,
    longitude: 79.8612,
    pollingDivisions: [
      'Colombo North', 'Colombo Central', 'Borella', 'Colombo East', 'Colombo West',
      'Dehiwala', 'Ratmalana', 'Kolonnawa', 'Kotte', 'Kaduwela',
      'Avissawella', 'Homagama', 'Maharagama', 'Kesbewa', 'Moratuwa'
    ]
  },
  {
    province: 'Western Province',
    provinceSi: 'බස්නාහිර පළාත',
    district: 'Gampaha District',
    districtSi: 'ගම්පහ දිස්ත්‍රික්කය',
    latitude: 7.0840,
    longitude: 79.9925,
    pollingDivisions: [
      'Wattala', 'Negombo', 'Katana', 'Divulapitiya', 'Mirigama',
      'Minuwangoda', 'Attanagalla', 'Gampaha', 'Ja-Ela', 'Mahara', 'Dompe', 'Biyagama'
    ]
  },
  {
    province: 'Western Province',
    provinceSi: 'බස්නාහිර පළාත',
    district: 'Kalutara District',
    districtSi: 'කළුතර දිස්ත්‍රික්කය',
    latitude: 6.5854,
    longitude: 79.9607,
    pollingDivisions: [
      'Panadura', 'Bandaragama', 'Horana', 'Bulathsinhala', 'Matugama',
      'Agalawatta', 'Kalutara', 'Beruwala'
    ]
  },

  // Central Province
  {
    province: 'Central Province',
    provinceSi: 'මධ්‍යම පළාත',
    district: 'Kandy District',
    districtSi: 'මහනුවර දිස්ත්‍රික්කය',
    latitude: 7.2906,
    longitude: 80.6337,
    pollingDivisions: [
      'Galagedara', 'Yatinuwara', 'Udunuwara', 'Kandy', 'Senkadagala',
      'Kundasale', 'Hewaheta', 'Pathadumbara', 'Teldeniya', 'Nawalapitiya'
    ]
  },
  {
    province: 'Central Province',
    provinceSi: 'මධ්‍යම පළාත',
    district: 'Matale District',
    districtSi: 'මාතලේ දිස්ත්‍රික්කය',
    latitude: 7.4675,
    longitude: 80.6234,
    pollingDivisions: ['Dambulla', 'Laggala', 'Rattota', 'Matale', 'Wilgamuwa']
  },
  {
    province: 'Central Province',
    provinceSi: 'මධ්‍යම පළාත',
    district: 'Nuwara Eliya District',
    districtSi: 'නුවරඑළිය දිස්ත්‍රික්කය',
    latitude: 6.9497,
    longitude: 80.7891,
    pollingDivisions: ['Nuwara Eliya-Maskeliya', 'Kotmale', 'Hanguranketha', 'Walapane']
  },

  // Southern Province
  {
    province: 'Southern Province',
    provinceSi: 'දකුණු පළාත',
    district: 'Galle District',
    districtSi: 'ගාල්ල දිස්ත්‍රික්කය',
    latitude: 6.0535,
    longitude: 80.2210,
    pollingDivisions: [
      'Balapitiya', 'Ambalangoda', 'Karandeniya', 'Bentara-Elpitiya', 'Hiniduma',
      'Baddegama', 'Ratgama', 'Galle', 'Akmeemana', 'Habaraduwa'
    ]
  },
  {
    province: 'Southern Province',
    provinceSi: 'දකුණු පළාත',
    district: 'Matara District',
    districtSi: 'මාතර දිස්ත්‍රික්කය',
    latitude: 5.9549,
    longitude: 80.5550,
    pollingDivisions: ['Deniyaya', 'Hakmana', 'Akuressa', 'Kamburupitiya', 'Devinuwara', 'Matara', 'Weligama']
  },
  {
    province: 'Southern Province',
    provinceSi: 'දකුණු පළාත',
    district: 'Hambantota District',
    districtSi: 'හම්බන්තොට දිස්ත්‍රික්කය',
    latitude: 6.1429,
    longitude: 81.1212,
    pollingDivisions: ['Mulkirigala', 'Beliatta', 'Tangalle', 'Tissamaharama']
  },

  // North Western Province
  {
    province: 'North Western Province',
    provinceSi: 'වයඹ පළාත',
    district: 'Kurunegala District',
    districtSi: 'කුරුණෑගල දිස්ත්‍රික්කය',
    latitude: 7.4863,
    longitude: 80.3647,
    pollingDivisions: [
      'Galgamuwa', 'Nikaweratiya', 'Yapahuwa', 'Hiriyala', 'Wariyapola',
      'Panduwasnuwara', 'Bingiriya', 'Katugampola', 'Kuliyapitiya', 'Dambadeniya', 'Kurunegala'
    ]
  },
  {
    province: 'North Western Province',
    provinceSi: 'වයඹ පළාත',
    district: 'Puttalam District',
    districtSi: 'පුත්තලම දිස්ත්‍රික්කය',
    latitude: 8.0362,
    longitude: 79.8283,
    pollingDivisions: ['Puttalam', 'Anamaduwa', 'Chilaw', 'Nattandiya', 'Wennappuwa']
  },

  // North Central Province
  {
    province: 'North Central Province',
    provinceSi: 'උතුරු මැද පළාත',
    district: 'Anuradhapura District',
    districtSi: 'අනුරාධපුර දිස්ත්‍රික්කය',
    latitude: 8.3114,
    longitude: 80.4037,
    pollingDivisions: [
      'Anuradhapura East', 'Anuradhapura West', 'Medawachchiya',
      'Horowpothana', 'Kalawewa', 'Mihintale', 'Kekirawa'
    ]
  },
  {
    province: 'North Central Province',
    provinceSi: 'උතුරු මැද පළාත',
    district: 'Polonnaruwa District',
    districtSi: 'පොළොන්නරුව දිස්ත්‍රික්කය',
    latitude: 7.9403,
    longitude: 81.0188,
    pollingDivisions: ['Minneriya', 'Medirigiriya', 'Polonnaruwa']
  },

  // Uva Province
  {
    province: 'Uva Province',
    provinceSi: 'ඌව පළාත',
    district: 'Badulla District',
    districtSi: 'බදුල්ල දිස්ත්‍රික්කය',
    latitude: 6.9934,
    longitude: 81.0550,
    pollingDivisions: [
      'Mahiyanganaya', 'Wiyaluwa', 'Passara', 'Badulla', 'Hali-Ela',
      'Uva-Paranagama', 'Welimada', 'Keppetipola', 'Bandarawela', 'Haputale'
    ]
  },
  {
    province: 'Uva Province',
    provinceSi: 'ඌව පළාත',
    district: 'Moneragala District',
    districtSi: 'මොනරාගල දිස්ත්‍රික්කය',
    latitude: 6.8724,
    longitude: 81.3507,
    pollingDivisions: ['Bibile', 'Moneragala', 'Wellawaya']
  },

  // Sabaragamuwa Province
  {
    province: 'Sabaragamuwa Province',
    provinceSi: 'සබරගමුව පළාත',
    district: 'Ratnapura District',
    districtSi: 'රත්නපුර දිස්ත්‍රික්කය',
    latitude: 6.6828,
    longitude: 80.3992,
    pollingDivisions: ['Eheliyagoda', 'Ratnapura', 'Pelmadulla', 'Balangoda', 'Rakwana', 'Kalawana', 'Kolonna']
  },
  {
    province: 'Sabaragamuwa Province',
    provinceSi: 'සබරගමුව පළාත',
    district: 'Kegalle District',
    districtSi: 'කෑගල්ල දිස්ත්‍රික්කය',
    latitude: 7.2513,
    longitude: 80.3464,
    pollingDivisions: [
      'Dedigama', 'Galigamuwa', 'Kegalle', 'Rambukkana', 'Mawanella',
      'Aranayaka', 'Yatiyantota', 'Ruwanwella', 'Deraniyagala'
    ]
  },

  // Northern Province
  {
    province: 'Northern Province',
    provinceSi: 'උතුරු පළාත',
    district: 'Jaffna District',
    districtSi: 'යාපනය දිස්ත්‍රික්කය',
    latitude: 9.6615,
    longitude: 80.0255,
    pollingDivisions: ['Kayts', 'Vaddukoddai', 'Kankesanthurai', 'Manipay', 'Kopay', 'Uduvil', 'Jaffna', 'Nallur', 'Chavakachcheri', 'Point Pedro']
  },
  {
    province: 'Northern Province',
    provinceSi: 'උතුරු පළාත',
    district: 'Kilinochchi District',
    districtSi: 'කිලිනොච්චිය දිස්ත්‍රික්කය',
    latitude: 9.3803,
    longitude: 80.3770,
    pollingDivisions: ['Kilinochchi']
  },
  {
    province: 'Northern Province',
    provinceSi: 'උතුරු පළාත',
    district: 'Mannar District',
    districtSi: 'මන්නාරම දිස්ත්‍රික්කය',
    latitude: 8.9810,
    longitude: 79.9044,
    pollingDivisions: ['Mannar']
  },
  {
    province: 'Northern Province',
    provinceSi: 'උතුරු පළාත',
    district: 'Vavuniya District',
    districtSi: 'වවුනියාව දිස්ත්‍රික්කය',
    latitude: 8.7542,
    longitude: 80.4982,
    pollingDivisions: ['Vavuniya']
  },
  {
    province: 'Northern Province',
    provinceSi: 'උතුරු පළාත',
    district: 'Mullaitivu District',
    districtSi: 'මුලතිවු දිස්ත්‍රික්කය',
    latitude: 9.2671,
    longitude: 80.8142,
    pollingDivisions: ['Mullaitivu']
  },

  // Eastern Province
  {
    province: 'Eastern Province',
    provinceSi: 'නැගෙනහිර පළාත',
    district: 'Trincomalee District',
    districtSi: 'ත්‍රිකුණාමලය දිස්ත්‍රික්කය',
    latitude: 8.5874,
    longitude: 81.2152,
    pollingDivisions: ['Seruwila', 'Trincomalee', 'Mutur']
  },
  {
    province: 'Eastern Province',
    provinceSi: 'නැගෙනහිර පළාත',
    district: 'Batticaloa District',
    districtSi: 'මඩකලපුව දිස්ත්‍රික්කය',
    latitude: 7.7310,
    longitude: 81.6747,
    pollingDivisions: ['Kalkudah', 'Batticaloa', 'Paddiruppu']
  },
  {
    province: 'Eastern Province',
    provinceSi: 'නැගෙනහිර පළාත',
    district: 'Ampara District',
    districtSi: 'අම්පාර දිස්ත්‍රික්කය',
    latitude: 7.2886,
    longitude: 81.6734,
    pollingDivisions: ['Sammanturai', 'Kalmunai', 'Potuvil', 'Ampara']
  }
];

const AreaManagement = () => {
  const [areas, setAreas] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProvinceFilter, setSelectedProvinceFilter] = useState('');
  const [selectedDistrictFilter, setSelectedDistrictFilter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedAreaId, setSelectedAreaId] = useState(null);
  
  const [name, setName] = useState('');
  const [province, setProvince] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');

  const fetchAreas = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await API.get('/divisions');
      setAreas(response.data?.data?.items || []);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch agricultural divisions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAreas();
  }, []);

  const clearForm = () => {
    setName('');
    setProvince('');
    setLatitude('');
    setLongitude('');
    setSelectedAreaId(null);
    setError('');
  };

  const handleOpenAddModal = () => {
    clearForm();
    setIsEditMode(false);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (area) => {
    clearForm();
    setSelectedAreaId(area.id || area.division_id);
    setName(area.name);
    setProvince(area.province);
    setLatitude((area.latitude || 0).toString());
    setLongitude((area.longitude || 0).toString());
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !province) {
      setError('Please fill in Division Name and Province.');
      return;
    }

    const latVal = parseFloat(latitude) || 6.9271;
    const lonVal = parseFloat(longitude) || 79.8612;

    setError('');
    
    try {
      const payload = {
        name,
        province,
        latitude: latVal,
        longitude: lonVal
      };

      if (isEditMode) {
        await API.put(`/divisions/${selectedAreaId}`, payload);
        setSuccess('Division updated successfully!');
      } else {
        await API.post('/divisions', payload);
        setSuccess('Division registered successfully!');
      }

      setIsModalOpen(false);
      clearForm();
      fetchAreas();
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Error occurred while saving division.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this division?')) {
      try {
        await API.delete(`/divisions/${id}`);
        setSuccess('Division deleted successfully.');
        fetchAreas();
        setTimeout(() => setSuccess(''), 3000);
      } catch (err) {
        console.error(err);
        setError('Failed to delete division.');
      }
    }
  };

  // Dynamically filter available districts based on selected Province
  const availableDistricts = SRI_LANKA_HIERARCHY.filter(item => {
    if (!selectedProvinceFilter) return true;
    return item.province.toLowerCase().includes(selectedProvinceFilter.toLowerCase());
  });

  // Handle Province filter change with auto-reset for invalid districts
  const handleProvinceChange = (provinceVal) => {
    setSelectedProvinceFilter(provinceVal);
    if (provinceVal) {
      const validDistricts = SRI_LANKA_HIERARCHY
        .filter(item => item.province.toLowerCase().includes(provinceVal.toLowerCase()))
        .map(item => item.district.toLowerCase());

      if (selectedDistrictFilter && !validDistricts.some(d => d.includes(selectedDistrictFilter.toLowerCase()) || selectedDistrictFilter.toLowerCase().includes(d))) {
        setSelectedDistrictFilter('');
      }
    }
  };

  // Combine database registered divisions with complete hierarchy list
  const filteredHierarchy = SRI_LANKA_HIERARCHY.filter(item => {
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !searchQuery ||
      item.province.toLowerCase().includes(q) ||
      item.district.toLowerCase().includes(q) ||
      item.pollingDivisions.some(pd => pd.toLowerCase().includes(q));

    const matchProvince = !selectedProvinceFilter || item.province.toLowerCase().includes(selectedProvinceFilter.toLowerCase());
    const matchDistrict = !selectedDistrictFilter || item.district.toLowerCase().includes(selectedDistrictFilter.toLowerCase());

    return matchSearch && matchProvince && matchDistrict;
  });

  const totalPollingDivisions = SRI_LANKA_HIERARCHY.reduce((acc, curr) => acc + curr.pollingDivisions.length, 0);

  return (
    <div className="space-y-6 text-slate-100 bg-[#181920]">
      {/* Page Header Bar matching Sketch Menu */}
      <div className="p-6 rounded-3xl bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black">
            <Menu size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black text-white">Areas & Divisions Management</h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-black text-[10px]">
                Sri Lanka Structure
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium mt-0.5">
              Comprehensive list of Provinces, Districts, and Polling Divisions (ගම් / ඡන්ද කොට්ඨාස)
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 text-xs font-black px-5 py-3 rounded-2xl transition-all duration-200 flex items-center gap-2 shadow-[4px_4px_12px_rgba(16,185,129,0.35)] hover:opacity-90"
        >
          <Plus size={16} />
          <span>Add Custom Division</span>
        </button>
      </div>

      {/* Success Alert */}
      {success && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-2xl text-xs font-bold flex items-center gap-2 shadow-sm animate-fadeIn">
          <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* TOP SECTION: Grid split matching wireframe sketch */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Side: Search & Filter Box */}
        <div className="lg:col-span-7 p-6 rounded-3xl bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 space-y-4 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
              <h2 className="text-xs font-black text-emerald-400 uppercase tracking-wider flex items-center gap-2">
                <Filter size={14} className="text-emerald-400" />
                <span>Search & Filter Divisions</span>
              </h2>
              <span className="text-[10px] text-emerald-400 font-extrabold bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                Interactive Search
              </span>
            </div>

            {/* Position: Search input */}
            <div className="relative">
              <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search Province, District or Polling Division (e.g. Colombo, Wattala, Horana)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#1c1d25] border border-slate-800 focus:outline-none focus:border-emerald-400 text-xs font-semibold text-slate-100 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36]"
              />
            </div>

            {/* Filter Selectors */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase mb-1">Filter by Province (පළාත)</label>
                <select
                  value={selectedProvinceFilter}
                  onChange={(e) => handleProvinceChange(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#1c1d25] border border-slate-800 text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36]"
                >
                  <option value="">All Provinces (සියලුම පළාත්)</option>
                  <option value="Western">Western Province</option>
                  <option value="Central">Central Province</option>
                  <option value="Southern">Southern Province</option>
                  <option value="North Western">North Western Province</option>
                  <option value="North Central">North Central Province</option>
                  <option value="Uva">Uva Province</option>
                  <option value="Sabaragamuwa">Sabaragamuwa Province</option>
                  <option value="Northern">Northern Province</option>
                  <option value="Eastern">Eastern Province</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-extrabold text-slate-400 uppercase mb-1">Filter by District (දිස්ත්‍රික්කය)</label>
                <select
                  value={selectedDistrictFilter}
                  onChange={(e) => setSelectedDistrictFilter(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-2xl bg-[#1c1d25] border border-slate-800 text-xs font-bold text-emerald-400 focus:outline-none focus:border-emerald-400 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36]"
                >
                  <option value="">
                    {selectedProvinceFilter ? `All Districts in ${selectedProvinceFilter} Province` : 'All Districts (සියලුම දිස්ත්‍රික්ක)'}
                  </option>
                  {availableDistricts.map(d => (
                    <option key={d.district} value={d.district}>{d.district} ({d.districtSi})</option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Quick Summary Cards */}
          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-2xl bg-[#1c1d25] border border-slate-800/80 text-center shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]">
              <span className="block text-xl font-black text-emerald-400">9</span>
              <span className="text-[10px] font-extrabold text-slate-400">Provinces (පළාත්)</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#1c1d25] border border-slate-800/80 text-center shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]">
              <span className="block text-xl font-black text-emerald-400">25</span>
              <span className="text-[10px] font-extrabold text-slate-400">Districts (දිස්ත්‍රික්ක)</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-[#1c1d25] border border-slate-800/80 text-center shadow-[inset_2px_2px_4px_#121318,inset_-2px_-2px_4px_#282a36]">
              <span className="block text-xl font-black text-emerald-400">{totalPollingDivisions}</span>
              <span className="text-[10px] font-extrabold text-slate-400">Polling Divisions</span>
            </div>
          </div>
        </div>

        {/* Right Side (POSITION 1 in Sketch): Sri Lanka Map Component */}
        <div className="lg:col-span-5">
          <SriLankaMap
            selectedDistrict={selectedDistrictFilter}
            onSelectDistrict={(dist) => setSelectedDistrictFilter(dist)}
          />
        </div>
      </div>

      {/* BOTTOM SECTION: "List Areas" Table matching Positions 2, 3, 4 */}
      <div className="p-6 rounded-3xl bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 overflow-hidden animate-fadeIn">
        <div className="pb-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers size={18} className="text-emerald-400" />
            <h2 className="text-base font-black text-white">List Areas (ප්‍රදේශ ලැයිස්තුව)</h2>
          </div>
          <span className="text-xs bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-black px-3 py-1 rounded-full">
            {filteredHierarchy.length} Districts Shown
          </span>
        </div>

        {loading ? (
          <div className="p-12 flex flex-col items-center justify-center text-slate-400">
            <RefreshCw size={24} className="animate-spin mb-2 text-emerald-400" />
            <span className="text-xs font-medium">Loading area records...</span>
          </div>
        ) : filteredHierarchy.length > 0 ? (
          <div className="overflow-x-auto pt-2">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-800 text-[11px] font-black text-emerald-400 uppercase tracking-wider">
                  <th className="px-6 py-4 w-1/5">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center shadow-sm">2</span>
                      <span>Palath (පළාත)</span>
                    </span>
                  </th>
                  <th className="px-6 py-4 w-1/4">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center shadow-sm">3</span>
                      <span>District (දිස්ත්‍රික්කය)</span>
                    </span>
                  </th>
                  <th className="px-6 py-4">
                    <span className="inline-flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-emerald-500 text-slate-950 font-black text-[10px] flex items-center justify-center shadow-sm">4</span>
                      <span>Gam / Polling Divisions (ගම් / ඡන්ද කොට්ඨාස)</span>
                    </span>
                  </th>
                  <th className="px-4 py-4 text-right w-24">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-xs font-semibold text-slate-200">
                {filteredHierarchy.map((row, idx) => {
                  const dbMatch = areas.find(a => a.name.toLowerCase().includes(row.district.replace(' District', '').toLowerCase()));

                  return (
                    <tr key={idx} className="hover:bg-emerald-500/10 transition-colors">
                      {/* Column 2: Palath (Province) */}
                      <td className="px-6 py-4 align-top">
                        <span className="inline-block px-3 py-1.5 rounded-xl bg-[#1c1d25] border border-emerald-500/30 text-emerald-400 font-extrabold text-xs">
                          {row.province}
                        </span>
                        <span className="block text-[10px] text-slate-400 font-semibold mt-1">
                          {row.provinceSi}
                        </span>
                      </td>

                      {/* Column 3: District */}
                      <td className="px-6 py-4 align-top">
                        <div className="flex items-center gap-2">
                          <MapPin size={16} className="text-emerald-400 shrink-0" />
                          <div>
                            <span className="font-extrabold text-white text-sm block">{row.district}</span>
                            <span className="text-[10px] text-slate-400 font-semibold">{row.districtSi}</span>
                          </div>
                        </div>
                      </td>

                      {/* Column 4: Gam / Polling Divisions */}
                      <td className="px-6 py-4 align-top">
                        <div className="flex flex-wrap gap-1.5">
                          {row.pollingDivisions.map((pd, pIdx) => (
                            <span
                              key={pIdx}
                              className="px-3 py-1 rounded-xl bg-[#1c1d25] hover:border-emerald-500/50 border border-slate-800 text-slate-200 font-bold text-[11px] transition-colors"
                            >
                              {pd}
                            </span>
                          ))}
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="px-4 py-4 align-top text-right">
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleOpenEditModal(dbMatch || { id: idx, name: row.district, province: row.province, latitude: row.latitude, longitude: row.longitude })}
                            className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors"
                            title="Edit Area"
                          >
                            <Edit2 size={14} />
                          </button>
                          {dbMatch && (
                            <button
                              onClick={() => handleDelete(dbMatch.id || dbMatch.division_id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 transition-colors"
                              title="Delete Division"
                            >
                              <Trash2 size={14} />
                            </button>
                          )}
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
            <MapPin size={36} className="mx-auto stroke-[1.5] mb-2 text-emerald-500" />
            <p className="text-xs font-semibold">No areas found matching your filters.</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={isEditMode ? 'Edit Division Profile' : 'Register New Custom Division'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Division Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Dambulla"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Province Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Central Province"
              value={province}
              onChange={(e) => setProvince(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Latitude (lat)
              </label>
              <input
                type="text"
                placeholder="e.g. 7.8608"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Longitude (lon)
              </label>
              <input
                type="text"
                placeholder="e.g. 80.6517"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-emerald-500 text-xs font-medium bg-gray-50/50"
              />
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md shadow-emerald-500/10 hover:shadow-lg transition-all"
            >
              {isEditMode ? 'Save Changes' : 'Register Division'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default AreaManagement;
