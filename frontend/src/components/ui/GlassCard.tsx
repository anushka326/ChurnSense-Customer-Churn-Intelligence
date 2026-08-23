import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hoverEffect?: boolean;
}

export const GlassCard: React.FC<GlassCardProps> = ({ children, className = '', hoverEffect = false }) => {
  return (
    <div
      className={`bg-white/90 border border-slate-200/60 rounded-2xl p-6 shadow-[0_8px_30px_rgba(15,23,42,0.03)] transition-all duration-300 ${
        hoverEffect ? 'hover:shadow-[0_12px_40px_rgba(15,23,42,0.05)] hover:-translate-y-0.5' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};
