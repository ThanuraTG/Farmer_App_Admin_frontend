import React from 'react';

const DashboardCard = ({ title, value, icon: Icon, color = 'blue', description }) => {
  const colorSchemes = {
    blue: {
      bg: 'bg-blue-50 border-blue-100',
      text: 'text-blue-600',
      iconBg: 'bg-blue-100 text-blue-600',
    },
    green: {
      bg: 'bg-emerald-50 border-emerald-100',
      text: 'text-emerald-600',
      iconBg: 'bg-emerald-100 text-emerald-600',
    },
    amber: {
      bg: 'bg-amber-50 border-amber-100',
      text: 'text-amber-600',
      iconBg: 'bg-amber-100 text-amber-600',
    },
    red: {
      bg: 'bg-rose-50 border-rose-100',
      text: 'text-rose-600',
      iconBg: 'bg-rose-100 text-rose-600',
    },
    indigo: {
      bg: 'bg-indigo-50 border-indigo-100',
      text: 'text-indigo-600',
      iconBg: 'bg-indigo-100 text-indigo-600',
    },
  };

  const scheme = colorSchemes[color] || colorSchemes.blue;

  return (
    <div className={`p-6 rounded-2xl border bg-white shadow-sm hover:shadow-md transition-all duration-300 transform hover:-translate-y-0.5 animate-fade-in`}>
      <div className="flex items-center justify-between">
        <div>
          <span className="block text-xs font-semibold uppercase tracking-wider text-gray-500 mb-1">
            {title}
          </span>
          <span className="block text-3xl font-bold text-gray-800 tracking-tight">
            {value}
          </span>
        </div>
        {Icon && (
          <div className={`p-3 rounded-xl ${scheme.iconBg}`}>
            <Icon size={24} className="stroke-[2px]" />
          </div>
        )}
      </div>
      {description && (
        <p className="mt-3 text-xs text-gray-500 font-medium leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

export default DashboardCard;
