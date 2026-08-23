import React from 'react';
import { GlassCard } from './GlassCard';

interface MetricCardProps {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  accentColor?: string;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  icon,
  description,
  trend,
  accentColor = 'indigo'
}) => {
  const accentBgs: Record<string, string> = {
    indigo: 'bg-indigo-50 text-indigo-600',
    violet: 'bg-violet-50 text-violet-600',
    blue: 'bg-blue-50 text-blue-600',
    emerald: 'bg-emerald-50 text-emerald-600',
    amber: 'bg-amber-50 text-amber-600',
    rose: 'bg-rose-50 text-rose-600',
  };

  const selectedBg = accentBgs[accentColor] || accentBgs.indigo;

  return (
    <GlassCard hoverEffect={true} className="flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <div>
          <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</span>
          <h3 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">{value}</h3>
        </div>
        {icon && (
          <div className={`p-3 rounded-xl ${selectedBg}`}>
            {icon}
          </div>
        )}
      </div>
      {(description || trend) && (
        <div className="flex items-center gap-2 mt-4 text-sm text-slate-500">
          {trend && (
            <span
              className={`font-semibold ${
                trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
              }`}
            >
              {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
          )}
          {description && <span>{description}</span>}
        </div>
      )}
    </GlassCard>
  );
};
