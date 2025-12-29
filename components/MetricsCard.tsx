
import React from 'react';
import { COLORS } from '../constants';

interface MetricsCardProps {
  label: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: React.ReactNode;
  suffix?: string;
}

const MetricsCard: React.FC<MetricsCardProps> = ({ label, value, change, isPositive, icon, suffix = '' }) => {
  return (
    <div className="bg-[#0f172a] border border-slate-800 p-5 rounded-lg shadow-xl hover:border-slate-700 transition-all duration-300">
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">{label}</span>
        <div className="text-cyan-400">
          {icon}
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-bold font-mono tracking-tight text-slate-100">
          {value}{suffix}
        </span>
        {change && (
          <span className={`text-xs font-medium ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>
            {isPositive ? '▲' : '▼'} {change}
          </span>
        )}
      </div>
    </div>
  );
};

export default MetricsCard;
