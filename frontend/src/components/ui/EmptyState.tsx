import React from 'react';
import { GlassCard } from './GlassCard';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action
}) => {
  return (
    <GlassCard className="flex flex-col items-center justify-center p-12 text-center border-dashed border-2">
      {icon && <div className="text-slate-400 mb-4">{icon}</div>}
      <h4 className="text-lg font-bold text-slate-800 tracking-tight">{title}</h4>
      <p className="text-sm text-slate-500 max-w-sm mt-2 leading-relaxed">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </GlassCard>
  );
};
