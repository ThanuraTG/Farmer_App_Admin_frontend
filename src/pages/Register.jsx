import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Mail, Lock, User as UserIcon, ShieldAlert, UserPlus, ArrowRight, Phone, CreditCard, MapPin, Building, Home } from 'lucide-react';
import API from '../api/axios';

// Sri Lanka Location Cascading Data (Provinces -> Districts -> Cities/Divisions)
const SRI_LANKA_LOCATIONS = {
  'Western': {
    'Colombo': ['Colombo', 'Pettah', 'Narahenpita', 'Dehiwala', 'Moratuwa', 'Kotte'],
    'Gampaha': ['Gampaha', 'Negombo', 'Kelaniya', 'Ja-Ela', 'Veyangoda'],
    'Kalutara': ['Kalutara', 'Panadura', 'Horana', 'Matugama']
  },
  'Central': {
    'Kandy': ['Kandy', 'Peradeniya', 'Gampola', 'Nawalapitiya'],
    'Matale': ['Matale', 'Dambulla', 'Galewela', 'Sigiriya'],
    'Nuwara Eliya': ['Nuwara Eliya', 'Hatton', 'Walapane', 'Ginigathena']
  },
  'Southern': {
    'Galle': ['Galle', 'Ambalangoda', 'Hikkaduwa', 'Elpitiya'],
    'Matara': ['Matara', 'Weligama', 'Akuressa', 'Hakmana'],
    'Hambantota': ['Hambantota', 'Tangalle', 'Tissamaharama', 'Ambalantota']
  },
  'Northern': {
    'Jaffna': ['Jaffna', 'Nallur', 'Chavakachcheri', 'Point Pedro'],
    'Kilinochchi': ['Kilinochchi', 'Pallai'],
    'Mannar': ['Mannar', 'Nanaddan'],
    'Mullaitivu': ['Mullaitivu', 'Puthukkudiyiruppu'],
    'Vavuniya': ['Vavuniya', 'Cheddikulam']
  },
  'Eastern': {
    'Trincomalee': ['Trincomalee', 'Kinniya', 'Kantalai'],
    'Batticaloa': ['Batticaloa', 'Kattankudy', 'Valachchenai'],
    'Ampara': ['Ampara', 'Kalmunai', 'Sammanthurai', 'Akkaraipattu']
  },
  'North Western': {
    'Kurunegala': ['Kurunegala', 'Kuliyapitiya', 'Pannala', 'Maho'],
    'Puttalam': ['Puttalam', 'Chilaw', 'Wennappuwa', 'Nattandiya']
  },
  'North Central': {
    'Anuradhapura': ['Anuradhapura', 'Kekirawa', 'Eppawala', 'Medawachchiya'],
    'Polonnaruwa': ['Polonnaruwa', 'Hingurakgoda', 'Kaduruwela']
  },
  'Uva': {
    'Badulla': ['Badulla', 'Keppetipola', 'Bandarawela', 'Welimada', 'Hali-Ela'],
    'Moneragala': ['Moneragala', 'Wellawaya', 'Bibile', 'Kataragama']
  },
  'Sabaragamuwa': {
    'Ratnapura': ['Ratnapura', 'Embilipitiya', 'Balangoda', 'Eheliyagoda'],
    'Kegalle': ['Kegalle', 'Mawanella', 'Rambukkana', 'Warakapola']
  }
};

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [nic, setNic] = useState('');
  const [phone, setPhone] = useState('');
  const [province, setProvince] = useState('');
  const [district, setDistrict] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState('data_entry');
  
  const [availableDistricts, setAvailableDistricts] = useState([]);
  const [availableCities, setAvailableCities] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already logged in
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    }
  }, [navigate]);

  // Handle Province change -> Update District options
  const handleProvinceChange = (e) => {
    const selectedProv = e.target.value;
    setProvince(selectedProv);
    setDistrict('');
    setCity('');
    if (selectedProv && SRI_LANKA_LOCATIONS[selectedProv]) {
      setAvailableDistricts(Object.keys(SRI_LANKA_LOCATIONS[selectedProv]));
    } else {
      setAvailableDistricts([]);
    }
    setAvailableCities([]);
  };

  // Handle District change -> Update City options
  const handleDistrictChange = (e) => {
    const selectedDist = e.target.value;
    setDistrict(selectedDist);
    setCity('');
    if (province && selectedDist && SRI_LANKA_LOCATIONS[province]?.[selectedDist]) {
      setAvailableCities(SRI_LANKA_LOCATIONS[province][selectedDist]);
    } else {
      setAvailableCities([]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!firstName || !lastName || !nic || !phone || !province || !district || !city || !email || !username || !password || !confirmPassword) {
      setError('Please fill in all required fields including location details.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter your password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await API.post('/auth/register', {
        username,
        first_name: firstName,
        last_name: lastName,
        nic,
        phone_number: phone,
        province,
        district,
        city,
        email,
        password,
        role
      });
      
      // Store credentials and sign in automatically
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify({
        id: response.data._id || response.data.user_id,
        username: response.data.username,
        name: `${response.data.first_name || ''} ${response.data.last_name || ''}`.trim() || response.data.username,
        email: response.data.email,
        role: response.data.role
      }));

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Registration failed. Please check your details and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-tr from-slate-50 via-blue-50/50 to-indigo-50/30 flex items-center justify-center p-4 py-8">
      <div className="w-full max-w-2xl bg-white rounded-3xl border border-gray-100 shadow-xl shadow-blue-500/5 p-8 relative overflow-hidden animate-fade-in">
        
        {/* Visual Brand Accents */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-100/40 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-indigo-100/40 rounded-full blur-2xl pointer-events-none" />

        {/* Heading */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white font-black text-2xl mx-auto shadow-md shadow-blue-500/20 mb-4">
            A
          </div>
          <h2 className="text-2xl font-black text-gray-800 tracking-tight">Create Account</h2>
          <p className="text-gray-400 text-xs font-semibold mt-1">
            Join the Area Based Product Price & Demand Analysis System
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-semibold leading-relaxed">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Name Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* First Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                First Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <UserIcon size={16} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="John"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>

            {/* Last Name */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Last Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <UserIcon size={16} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="Doe"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>
          </div>

          {/* NIC & Phone Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* NIC */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                NIC Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <CreditCard size={16} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="199512345678 or 951234567V"
                  value={nic}
                  onChange={(e) => setNic(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Phone Number
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Phone size={16} />
                </div>
                <input
                  type="tel"
                  required
                  placeholder="+94 77 123 4567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>
          </div>

          {/* Location Details (Cascading Dropdowns) */}
          <div className="p-4 bg-blue-50/40 rounded-2xl border border-blue-100/60 space-y-3">
            <h3 className="text-xs font-black uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
              <MapPin size={14} /> Location Details (Sri Lanka)
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Province Dropdown */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  Province
                </label>
                <div className="relative">
                  <select
                    value={province}
                    onChange={handleProvinceChange}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-semibold bg-white text-gray-700"
                  >
                    <option value="">Select Province</option>
                    {Object.keys(SRI_LANKA_LOCATIONS).map((prov) => (
                      <option key={prov} value={prov}>{prov} Province</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* District Dropdown */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  District
                </label>
                <div className="relative">
                  <select
                    value={district}
                    onChange={handleDistrictChange}
                    disabled={!province}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-semibold bg-white text-gray-700 disabled:opacity-50 disabled:bg-gray-100"
                  >
                    <option value="">Select District</option>
                    {availableDistricts.map((dist) => (
                      <option key={dist} value={dist}>{dist}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* City / Division Dropdown */}
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-1">
                  City / Division
                </label>
                <div className="relative">
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    disabled={!district}
                    required
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-xs font-semibold bg-white text-gray-700 disabled:opacity-50 disabled:bg-gray-100"
                  >
                    <option value="">Select City</option>
                    {availableCities.map((ct) => (
                      <option key={ct} value={ct}>{ct}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Email & Username Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email Address */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Mail size={16} />
                </div>
                <input
                  type="email"
                  required
                  placeholder="name@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>

            {/* Username */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Username
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <UserIcon size={16} />
                </div>
                <input
                  type="text"
                  required
                  placeholder="johndoe95"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>
          </div>

          {/* Password & Confirm Password Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <Lock size={16} />
                </div>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-medium transition-colors bg-gray-50/50"
                />
              </div>
            </div>
          </div>

          {/* Account Role */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
              Account Role
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <ShieldAlert size={16} />
              </div>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 focus:outline-none focus:border-blue-500 text-sm font-semibold transition-colors bg-gray-50/50 text-gray-600 appearance-none"
              >
                <option value="data_entry">Data Entry User (Monthly Logs)</option>
                <option value="manager">Manager (View Reports & Analysis)</option>
                <option value="admin">System Administrator (Full Management)</option>
              </select>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold py-3.5 rounded-xl transition-all duration-200 shadow-md shadow-blue-500/10 hover:shadow-lg flex items-center justify-center gap-2"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Complete Registration</span>
                <UserPlus size={16} />
              </>
            )}
          </button>
        </form>

        {/* Login redirect */}
        <div className="mt-6 pt-5 border-t border-gray-100 text-center">
          <p className="text-gray-500 text-xs font-semibold">
            Already have an account?{' '}
            <Link 
              to="/login" 
              className="text-blue-600 hover:text-blue-700 inline-flex items-center gap-0.5 hover:underline"
            >
              <span>Sign in instead</span>
              <ArrowRight size={12} />
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
};

export default Register;
