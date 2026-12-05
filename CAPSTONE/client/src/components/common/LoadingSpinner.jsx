import React from 'react';
import { Loader2 } from 'lucide-react';

const LoadingSpinner = ({ text = 'Loading...', fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
        <div className="relative">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-100 dark:border-indigo-950 animate-pulse"></div>
          <Loader2 className="w-12 h-12 text-indigo-600 dark:text-indigo-400 animate-spin absolute top-0 left-0" />
        </div>
        {text && <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-400">{text}</p>}
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-4 gap-2 text-slate-500 dark:text-slate-400">
      <Loader2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400 animate-spin" />
      {text && <span className="text-sm font-medium">{text}</span>}
    </div>
  );
};

export default LoadingSpinner;
