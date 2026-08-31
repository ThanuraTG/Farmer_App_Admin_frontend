import React, { useState } from 'react';
import sriLankaMapImg from '../assets/sri_lanka_provinces_map.png';

/**
 * Position #1 Component displaying the User's exact uploaded Sri Lanka Provinces PNG Image
 * with interactive province overlay filters.
 */
const provinceHotspots = [
  { id: 'northern', name: 'Northern Province', nameSi: 'උතුර', x: '50%', y: '18%', width: '38%', height: '24%', color: '#ff8c69' },
  { id: 'north_central', name: 'North Central Province', nameSi: 'උතුරු මැද', x: '50%', y: '38%', width: '36%', height: '20%', color: '#ffff99' },
  { id: 'eastern', name: 'Eastern Province', nameSi: 'නැගෙනහිර', x: '75%', y: '50%', width: '26%', height: '36%', color: '#6b8e23' },
  { id: 'north_western', name: 'North Western Province', nameSi: 'වයඹ', x: '32%', y: '48%', width: '32%', height: '22%', color: '#6495ed' },
  { id: 'central', name: 'Central Province', nameSi: 'මධ්‍යම', x: '52%', y: '59%', width: '22%', height: '17%', color: '#ff9999' },
  { id: 'uva', name: 'Uva Province', nameSi: 'ඌව', x: '68%', y: '73%', width: '26%', height: '24%', color: '#00ffff' },
  { id: 'western', name: 'Western Province', nameSi: 'බස්නාහිර', x: '28%', y: '72%', width: '24%', height: '22%', color: '#ffc000' },
  { id: 'sabaragamuwa', name: 'Sabaragamuwa Province', nameSi: 'සබරගමුව', x: '45%', y: '75%', width: '24%', height: '18%', color: '#ff69b4' },
  { id: 'southern', name: 'Southern Province', nameSi: 'දකුණ', x: '50%', y: '90%', width: '56%', height: '16%', color: '#a6ff4d' }
];

const SriLankaMap = ({ selectedDistrict, onSelectDistrict }) => {
  const [hoveredProvince, setHoveredProvince] = useState(null);

  const active = hoveredProvince || provinceHotspots.find(p => selectedDistrict && p.name.toLowerCase().includes(selectedDistrict.toLowerCase()));

  return (
    <div className="bg-[#22242e] shadow-[6px_6px_14px_#121318,-6px_-6px_14px_#323544] border border-slate-800/40 rounded-3xl p-5 relative flex flex-col items-center justify-between h-full min-h-[460px] overflow-hidden text-slate-100">
      {/* Header Bar */}
      <div className="w-full flex items-center justify-between border-b border-slate-800/80 pb-3 mb-2 z-20">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center font-black text-xs">
            1
          </div>
          <div>
            <h3 className="text-xs font-black text-white">ශ්‍රී ලංකා පළාත් සිතියම (Sri Lanka Map)</h3>
            <p className="text-[10px] text-slate-400 font-medium">Original Uploaded Map View</p>
          </div>
        </div>

        {selectedDistrict ? (
          <button
            onClick={() => onSelectDistrict('')}
            className="px-2.5 py-1 rounded-full bg-emerald-500 text-slate-950 font-black text-[10px] hover:bg-emerald-400 transition-colors shadow-sm"
          >
            Clear Filter ✕
          </button>
        ) : (
          <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 text-[10px] font-extrabold">
            Interactive Image Map
          </span>
        )}
      </div>

      {/* Image Display Container */}
      <div className="relative w-full flex-1 flex items-center justify-center py-1 select-none min-h-[360px]">
        <div className="relative inline-block max-h-[360px]">
          {/* User's Exact Uploaded Image */}
          <img
            src={sriLankaMapImg}
            alt="Sri Lanka Provinces Map"
            className="max-h-[350px] w-auto object-contain drop-shadow-md rounded-xl"
          />

          {/* Interactive Province Hotspot Overlays */}
          {provinceHotspots.map((p) => {
            const isSelected = selectedDistrict && p.name.toLowerCase().includes(selectedDistrict.toLowerCase());

            return (
              <div
                key={p.id}
                style={{
                  left: p.x,
                  top: p.y,
                  width: p.width,
                  height: p.height,
                  transform: 'translate(-50%, -50%)'
                }}
                className={`absolute rounded-2xl cursor-pointer transition-all duration-200 border-2 ${
                  isSelected
                    ? 'border-emerald-400 bg-emerald-500/30 shadow-lg shadow-emerald-500/30 scale-105'
                    : 'border-transparent hover:border-emerald-400/40 hover:bg-white/10'
                }`}
                onMouseEnter={() => setHoveredProvince(p)}
                onMouseLeave={() => setHoveredProvince(null)}
                onClick={() => onSelectDistrict(p.name.replace(' Province', ''))}
                title={`${p.nameSi} (${p.name})`}
              />
            );
          })}
        </div>

        {/* Floating Active Info Overlay */}
        {active && (
          <div className="absolute bottom-2 left-2 right-2 bg-[#1c1d25]/95 backdrop-blur-md text-white p-2.5 rounded-2xl text-xs z-30 shadow-xl flex items-center justify-between border border-slate-800 animate-fadeIn">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full border border-white" style={{ backgroundColor: active.color }} />
              <div>
                <span className="font-extrabold text-white block">{active.nameSi} ({active.name})</span>
                <span className="text-[10px] text-emerald-400 font-semibold">Click to filter table below</span>
              </div>
            </div>
            <button
              onClick={() => onSelectDistrict(active.name.replace(' Province', ''))}
              className="px-2.5 py-1 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[10px] rounded-lg transition-colors"
            >
              Filter Areas
            </button>
          </div>
        )}
      </div>

      {/* 9 Provinces Legend */}
      <div className="w-full pt-3 border-t border-slate-800/80 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] font-extrabold text-slate-400 z-20">
        {provinceHotspots.map((p) => (
          <span
            key={p.id}
            className="flex items-center gap-1.5 cursor-pointer hover:text-emerald-400 transition-colors"
            onClick={() => onSelectDistrict(p.name.replace(' Province', ''))}
          >
            <span className="w-2.5 h-2.5 rounded-full border border-slate-700" style={{ backgroundColor: p.color }} />
            <span>{p.nameSi}</span>
          </span>
        ))}
      </div>
    </div>
  );
};

export default SriLankaMap;
