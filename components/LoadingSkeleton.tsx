import React from 'react';

interface LoadingSkeletonProps {
  type?: 'card' | 'subject' | 'challenge';
  count?: number;
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = React.memo(({ 
  type = 'card', 
  count = 1 
}) => {
  if (type === 'card') {
    return (
      <>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="w-full h-32 rounded-lg border-l-[6px] border-slate-300 bg-slate-100 animate-pulse"
          >
            <div className="p-3 space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-slate-300 rounded"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-slate-300 rounded w-3/4"></div>
                  <div className="h-3 bg-slate-300 rounded w-1/2"></div>
                </div>
              </div>
              <div className="h-3 bg-slate-300 rounded w-full"></div>
              <div className="h-3 bg-slate-300 rounded w-5/6"></div>
            </div>
          </div>
        ))}
      </>
    );
  }

  if (type === 'subject') {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="bg-slate-100 rounded-xl p-6 border-2 border-slate-200 animate-pulse"
          >
            <div className="w-12 h-12 bg-slate-300 rounded mb-3"></div>
            <div className="h-5 bg-slate-300 rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-slate-300 rounded w-full mb-1"></div>
            <div className="h-4 bg-slate-300 rounded w-5/6 mb-3"></div>
            <div className="flex gap-1">
              <div className="h-6 bg-slate-300 rounded-full w-16"></div>
              <div className="h-6 bg-slate-300 rounded-full w-20"></div>
              <div className="h-6 bg-slate-300 rounded-full w-14"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'challenge') {
    return (
      <div className="p-4 bg-slate-100 rounded-lg animate-pulse">
        <div className="h-6 bg-slate-300 rounded w-3/4 mb-3"></div>
        <div className="h-4 bg-slate-300 rounded w-full mb-2"></div>
        <div className="h-4 bg-slate-300 rounded w-5/6 mb-4"></div>
        <div className="space-y-2">
          <div className="h-4 bg-slate-300 rounded w-full"></div>
          <div className="h-4 bg-slate-300 rounded w-4/5"></div>
          <div className="h-4 bg-slate-300 rounded w-3/4"></div>
        </div>
      </div>
    );
  }

  return null;
});

LoadingSkeleton.displayName = 'LoadingSkeleton';
