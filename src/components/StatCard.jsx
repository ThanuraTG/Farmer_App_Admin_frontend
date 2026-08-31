import React from 'react';

const StatCard = ({ title, value, icon: Icon, color = 'emerald', subtitle = '' }) => {
  const colorMap = {
    emerald: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
    blue: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
    amber: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
    rose: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
    purple: 'bg-purple-500/10 text-purple-400 border-purple-500/20'
  };

  const badgeStyle = colorMap[color] || colorMap.emerald;

  return (
    <div className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-5 shadow-lg flex items-center justify-between">
      <div>
        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">{title}</p>
        <h3 className="text-2xl font-black text-white mt-1">{value !== undefined && value !== null ? value : 0}</h3>
        {subtitle && <p className="text-[10px] font-semibold text-slate-500 mt-1">{subtitle}</p>}
      </div>

      {Icon && (
        <div className={`p-3 rounded-2xl border ${badgeStyle}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
};

export default StatCard;
