import React, { useState } from 'react';
import { Sliders, CheckCircle, RotateCcw, AlertTriangle, Info } from 'lucide-react';

const DEFAULT_WEIGHTS = {
  weather: 25,
  market: 20,
  supply: 20,
  season: 15,
  location: 10,
  profitability: 10
};

const RuleSettings = () => {
  const [weights, setWeights] = useState(DEFAULT_WEIGHTS);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState('');

  const totalWeight = Object.values(weights).reduce((a, b) => Number(a) + Number(b), 0);

  const handleWeightChange = (key, val) => {
    setWeights({
      ...weights,
      [key]: Number(val)
    });
    setSaved(false);
    setError('');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (totalWeight !== 100) {
      setError(`Total weight must equal exactly 100%. Current total: ${totalWeight}%`);
      return;
    }
    setSaved(true);
    setError('');
  };

  const handleReset = () => {
    setWeights(DEFAULT_WEIGHTS);
    setSaved(false);
    setError('');
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-[#1e202a] border border-slate-800/80 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sliders size={22} />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-white">Rule-Based Decision Support Configuration</h2>
            <p className="text-xs text-slate-400 font-semibold">Configure explainable factor weights for crop decision-support score calculation</p>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#252835] text-slate-300 text-xs font-bold hover:text-white transition-colors border border-slate-700/60"
        >
          <RotateCcw size={15} />
          <span>Reset to Defaults</span>
        </button>
      </div>

      {/* Explanatory Research Note */}
      <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-2xl flex items-start gap-3 text-xs text-blue-300">
        <Info size={18} className="shrink-0 mt-0.5" />
        <div>
          <span className="font-extrabold block">Explainable Rule-Based Mechanism (No ML/AI):</span>
          <p className="font-semibold text-blue-200/90 mt-0.5">
            The system decision-support score is calculated deterministically using weighted factor evaluation. If any required data factor is missing, the backend automatically renormalizes active factor weights without fabricating missing values.
          </p>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-400 text-xs font-bold flex items-center gap-2">
          <AlertTriangle size={16} />
          <span>{error}</span>
        </div>
      )}

      {saved && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 text-xs font-bold flex items-center gap-2">
          <CheckCircle size={16} />
          <span>Decision support factor weights saved successfully</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSave} className="bg-[#1e202a] border border-slate-800/80 rounded-2xl p-6 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h3 className="text-sm font-extrabold text-white">Sub-Score Weight Allocations</h3>
          <span className={`text-xs font-black px-3 py-1 rounded-full border ${totalWeight === 100 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-rose-500/10 text-rose-400 border-rose-500/20'}`}>
            Total Weight: {totalWeight}% / 100%
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2">
            <label className="text-xs font-extrabold text-white block">Weather Factor Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={weights.weather}
              onChange={(e) => handleWeightChange('weather', e.target.value)}
              className="w-full bg-[#1e202a] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-emerald-400"
            />
            <p className="text-[10px] text-slate-500 font-semibold">Temperature, rainfall, and climate match</p>
          </div>

          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2">
            <label className="text-xs font-extrabold text-white block">Market Factor Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={weights.market}
              onChange={(e) => handleWeightChange('market', e.target.value)}
              className="w-full bg-[#1e202a] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-amber-400"
            />
            <p className="text-[10px] text-slate-500 font-semibold">30-day historical market trend analysis</p>
          </div>

          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2">
            <label className="text-xs font-extrabold text-white block">Indicative Supply Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={weights.supply}
              onChange={(e) => handleWeightChange('supply', e.target.value)}
              className="w-full bg-[#1e202a] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-purple-400"
            />
            <p className="text-[10px] text-slate-500 font-semibold">Aggregated cultivation plans supply risk</p>
          </div>

          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2">
            <label className="text-xs font-extrabold text-white block">Season Factor Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={weights.season}
              onChange={(e) => handleWeightChange('season', e.target.value)}
              className="w-full bg-[#1e202a] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-blue-400"
            />
            <p className="text-[10px] text-slate-500 font-semibold">Planting month vs Yala / Maha seasons</p>
          </div>

          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2">
            <label className="text-xs font-extrabold text-white block">Location Factor Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={weights.location}
              onChange={(e) => handleWeightChange('location', e.target.value)}
              className="w-full bg-[#1e202a] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-teal-400"
            />
            <p className="text-[10px] text-slate-500 font-semibold">District vs recommended agro-climatic zones</p>
          </div>

          <div className="p-4 bg-[#181920] border border-slate-800 rounded-xl space-y-2">
            <label className="text-xs font-extrabold text-white block">Profitability Weight (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              value={weights.profitability}
              onChange={(e) => handleWeightChange('profitability', e.target.value)}
              className="w-full bg-[#1e202a] border border-slate-700 rounded-xl px-3 py-2 text-xs font-bold text-rose-400"
            />
            <p className="text-[10px] text-slate-500 font-semibold">Estimated revenue minus cost & ROI</p>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-800">
          <button type="submit" className="px-6 py-2.5 bg-emerald-500 text-slate-950 font-black text-xs rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20">
            Save Weight Configuration
          </button>
        </div>
      </form>
    </div>
  );
};

export default RuleSettings;
