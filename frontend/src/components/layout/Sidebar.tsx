import React, { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { checkBackendHealth } from '../../services/predictionService';
import { LayoutDashboard, UserCheck, BarChart3, Users, Cpu } from 'lucide-react';

export const Sidebar: React.FC = () => {
  const [modelLoaded, setModelLoaded] = useState<boolean | null>(null);

  useEffect(() => {
    async function fetchHealth() {
      try {
        const res = await checkBackendHealth();
        setModelLoaded(res.model_loaded);
      } catch {
        setModelLoaded(false);
      }
    }
    fetchHealth();
    // Poll health status every 15 seconds
    const interval = setInterval(fetchHealth, 15000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { to: '/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} /> },
    { to: '/customer-analysis', label: 'Customer Predictor', icon: <UserCheck size={20} /> },
    { to: '/analytics', label: 'Behavioral Explorer', icon: <BarChart3 size={20} /> },
    { to: '/retention', label: 'Retention Queue', icon: <Users size={20} /> },
    { to: '/model-insights', label: 'Model Evaluation', icon: <Cpu size={20} /> },
  ];

  return (
    <aside className="w-68 min-h-screen bg-white border-r border-slate-200/80 flex flex-col justify-between sticky top-0">
      <div className="p-6">
        {/* Branding */}
        <div className="flex items-center gap-3">
          <span className="text-3xl text-indigo-600 font-extrabold">◈</span>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight leading-none">CHURNSENSE</h2>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block mt-1">
              Customer Intelligence
            </span>
          </div>
        </div>

        {/* Live Status Badge */}
        <div className="mt-6">
          {modelLoaded === null ? (
            <div className="inline-flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500">
              <span className="w-2 h-2 rounded-full bg-slate-300 animate-pulse"></span>
              Checking Engine...
            </div>
          ) : modelLoaded ? (
            <div className="inline-flex items-center gap-2 bg-emerald-50/60 border border-emerald-200/60 px-3 py-1.5 rounded-xl text-xs font-semibold text-emerald-700">
              <span className="status-pulse-green"></span>
              ML Model Ready
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 bg-rose-50/60 border border-rose-200/60 px-3 py-1.5 rounded-xl text-xs font-semibold text-rose-700">
              <span className="status-pulse-red"></span>
              ML Model Offline
            </div>
          )}
        </div>

        {/* Nav Links */}
        <nav className="mt-8 flex flex-col gap-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3.5 px-4 py-3 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-50/60 to-violet-50/60 border-indigo-200 text-indigo-600 shadow-[0_2px_10px_rgba(99,102,241,0.03)]'
                    : 'bg-transparent border-transparent text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1'
                }`
              }
            >
              {item.icon}
              {item.label}
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Footer Info */}
      <div className="p-6 border-t border-slate-100">
        <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider">
          Platform Version 1.0.0
        </p>
      </div>
    </aside>
  );
};
