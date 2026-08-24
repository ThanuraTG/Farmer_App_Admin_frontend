import React from 'react';

export const LoadingSkeleton: React.FC = () => {
  return (
    <div className="space-y-6 animate-pulse">
      {/* Current Weather Skeleton */}
      <div className="glass-card p-8 h-56 bg-slate-900/60 flex flex-col justify-between">
        <div className="space-y-3">
          <div className="h-5 w-48 bg-slate-800 rounded-full" />
          <div className="h-16 w-36 bg-slate-800 rounded-2xl" />
          <div className="h-4 w-32 bg-slate-800 rounded-full" />
        </div>
        <div className="h-4 w-40 bg-slate-800/80 rounded-full" />
      </div>

      {/* Metrics Skeleton */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="glass-card p-5 h-28 flex flex-col justify-between">
            <div className="flex justify-between items-center">
              <div className="h-3 w-16 bg-slate-800 rounded" />
              <div className="h-8 w-8 bg-slate-800 rounded-xl" />
            </div>
            <div className="h-6 w-20 bg-slate-800 rounded-lg" />
          </div>
        ))}
      </div>

      {/* Forecast Skeleton */}
      <div className="space-y-3">
        <div className="h-5 w-40 bg-slate-800 rounded-full" />
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {[...Array(7)].map((_, i) => (
            <div key={i} className="glass-card p-4 h-48 flex flex-col justify-between">
              <div className="h-4 w-16 bg-slate-800 rounded mx-auto" />
              <div className="h-10 w-10 bg-slate-800 rounded-full mx-auto" />
              <div className="h-6 w-20 bg-slate-800 rounded mx-auto" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
