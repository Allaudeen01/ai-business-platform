import React from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  subtext?: string;
  trend?: 'up' | 'down' | 'neutral';
  icon: React.ReactNode;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, value, subtext, trend, icon }) => {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 flex items-start space-x-4 transition hover:shadow-md">
      <div className="p-3 rounded-lg bg-indigo-50 text-indigo-600">
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-slate-500 uppercase tracking-wide">{title}</p>
        <h3 className="text-2xl font-bold text-slate-900 mt-1">{value}</h3>
        {subtext && (
          <div className="flex items-center mt-2 space-x-2">
             {trend === 'up' && <span className="text-emerald-500 text-sm font-medium">↑</span>}
             {trend === 'down' && <span className="text-rose-500 text-sm font-medium">↓</span>}
            <span className="text-xs text-slate-400">{subtext}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default KpiCard;