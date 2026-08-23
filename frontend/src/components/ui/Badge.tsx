import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'primary';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const styles = {
    default: 'bg-slate-100 text-slate-700 border-slate-200',
    primary: 'bg-indigo-50 text-indigo-700 border-indigo-150',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-150',
    warning: 'bg-amber-50 text-amber-700 border-amber-150',
    danger: 'bg-rose-50 text-rose-700 border-rose-150',
    info: 'bg-blue-50 text-blue-700 border-blue-150',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};

interface RiskBadgeProps {
  riskLevel: string;
  className?: string;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ riskLevel, className = '' }) => {
  const cleanRisk = riskLevel ? riskLevel.trim().toLowerCase() : 'low';
  
  if (cleanRisk === 'low') {
    return <Badge variant="success" className={className}>Low Risk</Badge>;
  } else if (cleanRisk === 'medium') {
    return <Badge variant="warning" className={className}>Medium Risk</Badge>;
  } else if (cleanRisk === 'high') {
    return <Badge variant="danger" className="bg-orange-50 text-orange-700 border-orange-200">High Risk</Badge>;
  } else if (cleanRisk === 'critical') {
    return <Badge variant="danger" className={className}>Critical Risk</Badge>;
  }
  return <Badge variant="default" className={className}>{riskLevel}</Badge>;
};
