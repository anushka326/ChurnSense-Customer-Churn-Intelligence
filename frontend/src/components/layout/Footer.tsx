import React from 'react';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-white border-t border-slate-100 py-12">
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="flex items-center gap-3">
          <span className="text-3xl text-indigo-600 font-extrabold">◈</span>
          <div>
            <h2 className="text-base font-extrabold text-slate-900 tracking-tight leading-none m-0">CHURNSENSE</h2>
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">
              Customer Intelligence
            </span>
          </div>
        </div>
        <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">
          © {new Date().getFullYear()} ChurnSense. All rights reserved. Real ML-powered Customer Intelligence.
        </p>
      </div>
    </footer>
  );
};
