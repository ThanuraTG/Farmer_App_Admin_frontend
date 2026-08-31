import React, { useState, useEffect } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Sprout,
  Store,
  Building2,
  CalendarCheck,
  PieChart,
  CloudSun,
  Bell,
  MapPin,
  Sliders,
  BarChart3,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  Shield
} from 'lucide-react';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState({ fullName: 'Administrator', role: 'admin' });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const userString = sessionStorage.getItem('user');
    if (userString) {
      try {
        const parsed = JSON.parse(userString);
        setUser(parsed);
      } catch (e) {
        console.error('Error parsing user data', e);
      }
    }
  }, []);

  const handleLogout = () => {
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    navigate('/login');
  };

  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Farmers', path: '/users', icon: Users },
    { name: 'Crop Master & Cultivation', path: '/crops', icon: Sprout },
    { name: 'Market Prices & CSV Import', path: '/market-prices', icon: Store },
    { name: 'Economic Centres', path: '/economic-centres', icon: Building2 },
    { name: 'Cultivation Plans', path: '/cultivation-plans', icon: CalendarCheck },
    { name: 'Indicative Supply Analysis', path: '/supply-analysis', icon: PieChart },
    { name: 'Weather & Advisories', path: '/advisories', icon: CloudSun },
    { name: 'Notifications', path: '/notifications', icon: Bell },
    { name: 'Location Hierarchy', path: '/locations', icon: MapPin },
    { name: 'Decision Support Rules', path: '/settings', icon: Sliders },
    { name: 'Reports & Export', path: '/reports', icon: BarChart3 }
  ];

  const getPageTitle = () => {
    const current = menuItems.find(item => item.path === location.pathname);
    return current ? current.name : 'Digital Agriculture Admin';
  };

  return (
    <div className="min-h-screen bg-[#181920] text-slate-100 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-md lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#1e202a] border-r border-slate-800/80 flex flex-col justify-between
        transition-transform duration-300 lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}
      >
        <div>
          {/* Brand Header */}
          <div className="h-20 flex items-center justify-between px-6 border-b border-slate-800/80">
            <Link to="/dashboard" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 to-green-400 flex items-center justify-center text-slate-950 font-black text-xl shadow-lg shadow-emerald-500/20">
                FA
              </div>
              <div>
                <span className="font-black text-base text-white tracking-wide block">
                  Farmer Aswanna
                </span>
                <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest block -mt-0.5">
                  Web Admin Panel
                </span>
              </div>
            </Link>
            <button
              className="p-2 rounded-xl bg-[#252834] text-slate-400 hover:text-emerald-400 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100vh-160px)]">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-150
                    ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : 'text-slate-400 hover:text-white hover:bg-[#252835]'
                    }
                  `}
                >
                  <Icon size={16} className={isActive ? 'text-emerald-400' : 'text-slate-400'} />
                  <span className="truncate">{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Admin Footer */}
        <div className="p-4 border-t border-slate-800/80">
          <div className="flex items-center gap-3 px-3 py-2.5 mb-2.5 rounded-xl bg-[#22242e] border border-slate-800/60">
            <div className="w-8 h-8 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 font-bold text-xs">
              <UserIcon size={14} />
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-extrabold text-slate-200 truncate">{user.fullName || user.username || 'Admin User'}</h4>
              <div className="flex items-center gap-1 mt-0.5">
                <Shield size={10} className="text-emerald-400 fill-emerald-400" />
                <span className="text-[9px] font-black text-emerald-400 uppercase tracking-wider">{user.role || 'Admin'}</span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 px-3 py-2 rounded-xl text-xs font-bold bg-[#22242e] text-rose-400 hover:bg-rose-500/10 transition-colors"
          >
            <LogOut size={15} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#181920]">
        {/* Top Bar */}
        <header className="h-20 bg-[#1e202a]/90 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 rounded-xl bg-[#252835] text-slate-300 hover:text-emerald-400 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <h1 className="font-black text-lg sm:text-xl text-white tracking-wide">
                {getPageTitle()}
              </h1>
              <p className="text-[11px] text-emerald-400/90 font-semibold">BSc Research Control Center • Single Shared Backend REST API</p>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3">
            <div className="text-right px-3.5 py-1.5 rounded-xl bg-[#22242e] border border-slate-800/60">
              <span className="text-xs font-extrabold text-slate-200 block">{user.mobile || 'System Admin'}</span>
              <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest">Authorized Session</span>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="p-6 max-w-[1600px] w-full mx-auto flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
