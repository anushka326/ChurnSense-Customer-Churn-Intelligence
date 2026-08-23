import React from 'react';

interface LoadingStateProps {
  message?: string;
  heightClass?: string;
}

export const LoadingState: React.FC<LoadingStateProps> = ({
  message = 'Retrieving data from ChurnSense engine...',
  heightClass = 'min-h-[300px]'
}) => {
  return (
    <div className={`flex flex-col items-center justify-center p-8 ${heightClass}`}>
      <div className="relative w-12 h-12">
        <div className="absolute inset-0 rounded-full border-4 border-indigo-100"></div>
        <div className="absolute inset-0 rounded-full border-4 border-indigo-600 border-t-transparent animate-spin"></div>
      </div>
      <p className="mt-4 text-sm font-semibold text-slate-500 tracking-wide animate-pulse">
        {message}
      </p>
    </div>
  );
};
