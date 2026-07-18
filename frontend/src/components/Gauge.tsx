import React from 'react';

interface GaugeProps {
  value: number; // 0 to 100
  size?: number; // width/height in px
  strokeWidth?: number;
  label?: string;
  showPulse?: boolean;
}

export const Gauge: React.FC<GaugeProps> = ({
  value,
  size = 120,
  strokeWidth = 10,
  label = "Risk",
  showPulse = false
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (value / 100) * circumference;

  // Determine colors based on value
  const getColor = (val: number) => {
    if (val <= 15) return '#10B981'; // Green
    if (val <= 35) return '#3B82F6'; // Blue
    if (val <= 60) return '#F59E0B'; // Orange
    if (val <= 85) return '#EF4444'; // Red
    return '#7F1D1D'; // Dark Red / Crimson
  };

  const strokeColor = getColor(value);

  return (
    <div className="flex flex-col items-center justify-center relative" style={{ width: size, height: size + 24 }}>
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Track Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke="currentColor"
          className="text-slate-200 dark:text-slate-800"
          strokeWidth={strokeWidth}
        />
        {/* Progress Circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="transparent"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`transition-all duration-1000 ease-out ${showPulse ? 'gauge-pulse' : ''}`}
          style={{ filter: `drop-shadow(0 0 6px ${strokeColor}66)` }}
        />
      </svg>
      {/* Central label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center -translate-y-2">
        <span className="text-2xl font-extrabold text-slate-800 dark:text-slate-100">{value}%</span>
        <span className="text-[10px] tracking-wider uppercase font-semibold text-slate-400 dark:text-slate-500">{label}</span>
      </div>
    </div>
  );
};
export default Gauge;
