import React from 'react';
import { Link } from 'react-router-dom';

export const Navbar: React.FC = () => {
  return (
    <header className="w-full bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <span className="text-3xl text-indigo-600 font-extrabold">◈</span>
          <div>
            <h1 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none m-0">CHURNSENSE</h1>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mt-0.5">
              Customer Intelligence
            </span>
          </div>
        </Link>
        <Link
          to="/dashboard"
          className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-xl px-5 py-2.5 shadow-md shadow-indigo-600/10 transition-all duration-200"
        >
          Launch Platform
        </Link>
      </div>
    </header>
  );
};
