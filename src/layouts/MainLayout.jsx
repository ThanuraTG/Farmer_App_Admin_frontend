import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  LayoutDashboard, 
  MapPin, 
  ShoppingBag, 
  DollarSign, 
  TrendingUp, 
  BarChart3, 
  LogOut, 
  Menu, 
  X, 
  User as UserIcon,
  Shield,
  Users,
  Sprout,
  CloudSun
} from 'lucide-react';

const MainLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState({ name: 'Guest', role: 'farmer' });
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const userString = sessionStorage.getItem('user');
    if (userString) {
      try {
        setUser(JSON.parse(userString));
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
    {
      name: 'Dashboard',
      path: '/dashboard',
      icon: LayoutDashboard,
      roles: ['admin', 'manager', 'data_entry', 'farmer']
    },
    {
      name: 'Weather Updates',
      path: '/weather',
      icon: CloudSun,
      roles: ['admin', 'manager', 'data_entry', 'farmer']
    },
    {
      name: 'Areas (Divisions)',
      path: '/areas',
      icon: MapPin,
      roles: ['admin', 'manager']
    },
    {
      name: 'Products (Crops)',
      path: '/products',
      icon: ShoppingBag,
      roles: ['admin', 'manager', 'data_entry']
    },
    {
      name: 'Crop List',
      path: '/crops',
      icon: Sprout,
      roles: ['admin', 'manager', 'data_entry', 'farmer']
    },
    {
      name: 'Mobile Users',
      path: '/users',
      icon: Users,
      roles: ['admin']
    },
    {
      name: 'Price Records',
      path: '/prices',
      icon: DollarSign,
      roles: ['admin', 'manager', 'data_entry', 'farmer']
    },
    {
      name: 'Demand & Stock',
      path: '/demand',
      icon: TrendingUp,
      roles: ['admin', 'manager', 'data_entry']
    },
    {
      name: 'Reports',
      path: '/reports',
      icon: BarChart3,
      roles: ['admin', 'manager', 'data_entry']
    }
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(user.role?.toLowerCase()));

  const getPageTitle = () => {
    const current = menuItems.find(item => item.path === location.pathname);
    return current ? current.name : 'Digital Agriculture';
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-gray-900/40 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-100 flex flex-col justify-between
        transition-transform duration-300 lg:static lg:translate-x-0
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div>
          {/* Sidebar Brand Logo */}
          <div className="h-16 flex items-center justify-between px-6 border-b border-gray-100">
            <Link to="/dashboard" className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-green-600 flex items-center justify-center text-white font-bold text-lg shadow-sm shadow-emerald-500/20">
                D
              </div>
              <span className="font-extrabold text-lg bg-gradient-to-r from-emerald-600 to-green-600 bg-clip-text text-transparent">
                Digital Agri
              </span>
            </Link>
            <button 
              className="p-1 rounded-lg hover:bg-gray-100 lg:hidden text-gray-500"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={18} />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="p-4 space-y-1">
            {filteredMenuItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200
                    ${isActive 
                      ? 'bg-emerald-50 text-emerald-600 shadow-sm shadow-emerald-500/5' 
                      : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}
                  `}
                >
                  <Icon size={18} className={isActive ? 'text-emerald-600' : 'text-gray-400'} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Info & Sign Out */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 px-4 py-3 mb-2 rounded-xl bg-gray-50 border border-gray-100">
            <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600">
              <UserIcon size={16} />
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-semibold text-gray-700 truncate">{user.name}</h4>
              <div className="flex items-center gap-1 mt-0.5">
                {user.role?.toLowerCase() === 'admin' ? (
                  <>
                    <Shield size={10} className="text-amber-500 fill-amber-500" />
                    <span className="text-[9px] font-extrabold text-amber-600 uppercase tracking-wider">Admin</span>
                  </>
                ) : user.role?.toLowerCase() === 'manager' ? (
                  <>
                    <Shield size={10} className="text-blue-500 fill-blue-500" />
                    <span className="text-[9px] font-extrabold text-blue-600 uppercase tracking-wider">Manager</span>
                  </>
                ) : user.role?.toLowerCase() === 'data_entry' ? (
                  <>
                    <Shield size={10} className="text-purple-500 fill-purple-500" />
                    <span className="text-[9px] font-extrabold text-purple-600 uppercase tracking-wider">Data Entry</span>
                  </>
                ) : (
                  <span className="text-[9px] font-extrabold text-gray-500 uppercase tracking-wider">Farmer</span>
                )}
              </div>
            </div>
          </div>
          
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold text-rose-500 hover:text-rose-600 hover:bg-rose-50/50 transition-all duration-200"
          >
            <LogOut size={18} className="text-rose-400" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 lg:hidden"
            >
              <Menu size={20} />
            </button>
            <h1 className="font-bold text-lg text-gray-800 tracking-tight">
              {getPageTitle()}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-semibold text-gray-700">{user.email}</span>
              <span className="text-[10px] text-gray-400 font-medium">Logged in session</span>
            </div>
          </div>
        </header>

        {/* Content Body Router Outlet */}
        <main className="p-6 max-w-[1600px] w-full mx-auto flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
