import React, { useEffect, useState } from 'react';
import Card from './Card';
import { clsx } from 'clsx';
import { motion, useMotionValue, useTransform, animate } from 'framer-motion';

export const StatCard = ({
  value,
  label,
  delta = null, // e.g. "+12%" or "-5%"
  icon = null,
  color = 'teal',
  trend = null, // Array of numbers for sparkline, e.g. [10, 15, 8, 22, 19, 30]
  className = ''
}) => {
  const [displayValue, setDisplayValue] = useState(0);
  const isNumeric = typeof value === 'number';

  useEffect(() => {
    if (isNumeric) {
      const controls = animate(0, value, {
        duration: 1.2,
        ease: 'easeOut',
        onUpdate: (latest) => setDisplayValue(Math.round(latest))
      });
      return () => controls.stop();
    } else {
      setDisplayValue(value);
    }
  }, [value, isNumeric]);

  // Generate SVG path for sparkline
  const renderSparkline = () => {
    if (!trend || trend.length < 2) return null;
    
    const width = 100;
    const height = 30;
    const padding = 2;
    const maxVal = Math.max(...trend);
    const minVal = Math.min(...trend);
    const range = maxVal - minVal || 1;
    
    const points = trend.map((val, index) => {
      const x = (index / (trend.length - 1)) * (width - padding * 2) + padding;
      const y = height - ((val - minVal) / range) * (height - padding * 2) - padding;
      return `${x},${y}`;
    });

    const colorMap = {
      teal: '#00d4aa',
      amber: '#f5a623',
      red: '#ff4757',
      blue: '#3d9be9'
    };

    return (
      <svg width={width} height={height} className="overflow-visible opacity-80">
        <polyline
          fill="none"
          stroke={colorMap[color] || '#00d4aa'}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points.join(' ')}
        />
      </svg>
    );
  };

  const deltaColor = delta && delta.startsWith('+') ? 'text-[var(--color-teal)]' : 'text-[var(--color-red)]';

  const colorIconBackgrounds = {
    teal: 'bg-[var(--color-teal-dim)] text-[var(--color-teal)]',
    amber: 'bg-[var(--color-amber-dim)] text-[var(--color-amber)]',
    red: 'bg-[var(--color-red-dim)] text-[var(--color-red)]',
    blue: 'bg-[rgba(61,155,233,0.1)] text-[var(--color-blue)]'
  };

  return (
    <Card variant="elevated" className={clsx("flex flex-col gap-4 relative overflow-hidden", className)}>
      <div className="flex justify-between items-start">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-mono font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">{label}</span>
          <span className="text-3xl font-display font-bold tracking-tight text-[var(--color-text-primary)]">
            {isNumeric ? displayValue.toLocaleString() : value}
          </span>
        </div>
        {icon && (
          <div className={clsx("p-2.5 rounded-[var(--radius-md)] flex items-center justify-center", colorIconBackgrounds[color])}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex justify-between items-end mt-auto pt-2">
        {delta && (
          <span className={clsx("text-xs font-mono font-bold flex items-center gap-1", deltaColor)}>
            {delta}
          </span>
        )}
        {trend && <div className="ml-auto">{renderSparkline()}</div>}
      </div>
    </Card>
  );
};

export default StatCard;
