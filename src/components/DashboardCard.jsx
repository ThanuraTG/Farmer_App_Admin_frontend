import React from 'react';

const DashboardCard = ({ title, value, icon: Icon, color = 'emerald', description }) => {
  return (
    <div className="p-6 rounded-3xl bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 hover:shadow-[8px_8px_18px_#101115,-8px_-8px_18px_#343747] transition-all duration-300 transform hover:-translate-y-1 animate-fadeIn flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <div>
          <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-1">
            {title}
          </span>
          <span className="block text-3xl font-black text-emerald-400 tracking-tight">
            {value}
          </span>
        </div>
        {Icon && (
          <div className="p-3.5 rounded-2xl bg-[#1c1d26] text-emerald-400 shadow-[inset_2px_2px_5px_#121318,inset_-2px_-2px_5px_#2a2c38] border border-emerald-500/20">
            <Icon size={22} className="stroke-[2.5px]" />
          </div>
        )}
      </div>
      {description && (
        <p className="mt-3 text-[11px] text-slate-400 font-medium leading-relaxed">
          {description}
        </p>
      )}
    </div>
  );
};

export default DashboardCard;
