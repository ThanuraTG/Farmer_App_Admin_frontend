import { ArrowRight, Lock, User } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

const Login = () => {
  const [mobileOrEmail, setMobileOrEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Redirect if already logged in
    const token = sessionStorage.getItem('token');
    if (token) {
      navigate('/dashboard');
    }
  }, [navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!mobileOrEmail || !password) {
      setError('Please enter both mobile number/email and password.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const isEmail = mobileOrEmail.includes('@');
      const response = await API.post('/auth/admin-login', {
        ...(isEmail ? { email: mobileOrEmail } : { mobile: mobileOrEmail }),
        password
      });

      const data = response.data;
      const userObj = data.user || data.data?.user || {};
      const userRole = (userObj.role || data.role || '').toLowerCase();

      if (userRole === 'farmer') {
        setError('Access denied. Farmer user accounts can only access the mobile app.');
        setLoading(false);
        return;
      }
      
      // Store credentials in sessionStorage per security guidelines
      sessionStorage.setItem('token', data.token || data.data?.token);
      sessionStorage.setItem('user', JSON.stringify({
        id: userObj._id || userObj.id || data.user_id,
        fullName: userObj.fullName || userObj.username || data.username || 'Admin User',
        mobile: userObj.mobile || data.email,
        role: userRole
      }));

      // Redirect to dashboard
      navigate('/dashboard');
    } catch (err) {
      console.error(err);
      setError(
        err.response?.data?.message || 
        'Failed to log in. Please check your network or credentials.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#181920] flex items-center justify-center p-4 text-slate-100">
      <div className="w-full max-w-md bg-[#22242e] rounded-3xl border border-slate-800/40 shadow-[8px_8px_20px_#101115,-8px_-8px_20px_#343747] p-8 relative overflow-hidden animate-fadeIn">
        
        {/* Visual Brand Accents */}
        <div className="absolute -top-10 -right-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        {/* Heading */}
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-500 flex items-center justify-center text-slate-950 font-black text-2xl mx-auto shadow-[4px_4px_12px_rgba(16,185,129,0.35)] mb-4">
            FA
          </div>
          <h2 className="text-2xl font-black text-white tracking-tight">Farmer Aswanna</h2>
          <p className="text-slate-400 text-xs font-semibold mt-1">
            Official Web Admin Portal Sign In
          </p>
        </div>

        {/* Error message */}
        {error && (
          <div className="mb-6 p-4 bg-rose-950/40 border border-rose-800/60 rounded-2xl text-rose-400 text-xs font-bold shadow-sm">
            {error}
          </div>
        )}

        {/* Login form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-400 uppercase mb-1.5">Mobile Number / Email</label>
            <div className="relative">
              <User size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                required
                value={mobileOrEmail}
                onChange={(e) => setMobileOrEmail(e.target.value)}
                placeholder="Enter mobile (e.g. 0770000000) or email..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#1c1d25] border border-slate-800 focus:outline-none focus:border-emerald-400 text-xs font-semibold text-slate-100 placeholder-slate-500 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-400 uppercase mb-1.5">Password</label>
            <div className="relative">
              <Lock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full pl-11 pr-4 py-3 rounded-2xl bg-[#1c1d25] border border-slate-800 focus:outline-none focus:border-emerald-400 text-xs font-semibold text-slate-100 placeholder-slate-500 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#282a36]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-3.5 bg-gradient-to-r from-emerald-500 to-green-500 text-slate-950 font-black rounded-2xl text-xs tracking-wider uppercase shadow-[4px_4px_12px_rgba(16,185,129,0.35)] hover:opacity-90 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <span>{loading ? 'Authenticating...' : 'Sign In to Admin Portal'}</span>
            {!loading && <ArrowRight size={16} />}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
