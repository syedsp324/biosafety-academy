import React from 'react';

const ScoreChart = ({ attempts = [], title = "Performance Trend" }) => {
  // Extract scores in chronological order (oldest first)
  const scores = [...attempts]
    .reverse()
    .map(a => Number(a.score || 0));

  if (scores.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 border border-dashed border-biosafe-border rounded-biosafe-lg bg-white p-4">
        <span className="text-2xl mb-1">📈</span>
        <p className="text-xs text-biosafe-muted">No attempts logged yet. Take a quiz to view charts.</p>
      </div>
    );
  }

  // Padding and dimensions
  const width = 500;
  const height = 180;
  const paddingX = 40;
  const paddingY = 25;

  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  // X coordinate calculation
  const getX = (index) => {
    if (scores.length <= 1) return paddingX + chartWidth / 2;
    return paddingX + (index * (chartWidth / (scores.length - 1)));
  };

  // Y coordinate calculation (score is 0-100)
  const getY = (score) => {
    return paddingY + chartHeight - (score / 100) * chartHeight;
  };

  // Generate path data string
  let pathD = '';
  let areaD = '';

  if (scores.length > 0) {
    const startX = getX(0);
    const startY = getY(scores[0]);
    pathD = `M ${startX} ${startY}`;
    areaD = `M ${startX} ${paddingY + chartHeight} L ${startX} ${startY}`;

    for (let i = 1; i < scores.length; i++) {
      const nextX = getX(i);
      const nextY = getY(scores[i]);
      pathD += ` L ${nextX} ${nextY}`;
      areaD += ` L ${nextX} ${nextY}`;
    }
    
    const endX = getX(scores.length - 1);
    areaD += ` L ${endX} ${paddingY + chartHeight} Z`;
  }

  return (
    <div className="bg-white border border-biosafe-border rounded-biosafe-lg p-5">
      <h3 className="text-xs font-bold text-biosafe-muted uppercase tracking-wider mb-4">
        {title} ({scores.length} {scores.length === 1 ? 'attempt' : 'attempts'})
      </h3>

      <div className="relative w-full overflow-x-auto">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible min-w-[320px]">
          {/* Gradients */}
          <defs>
            <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1D9E75" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#1D9E75" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Grid lines (25%, 50%, 75%, 100%) */}
          {[0, 25, 50, 75, 100].map((level, i) => {
            const y = getY(level);
            return (
              <g key={i}>
                <line
                  x1={paddingX}
                  y1={y}
                  x2={width - paddingX}
                  y2={y}
                  stroke="#f1efe8"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={paddingX - 10}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="9"
                  fontWeight="600"
                  fill="#6b6b66"
                >
                  {level}%
                </text>
              </g>
            );
          })}

          {/* Area under the line */}
          {scores.length > 1 && (
            <path d={areaD} fill="url(#areaGradient)" />
          )}

          {/* Line path */}
          {scores.length > 1 && (
            <path
              d={pathD}
              fill="none"
              stroke="#1D9E75"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Data Points */}
          {scores.map((score, idx) => {
            const cx = getX(idx);
            const cy = getY(score);

            return (
              <g key={idx} className="group">
                <circle
                  cx={cx}
                  cy={cy}
                  r="4"
                  fill="#ffffff"
                  stroke="#1D9E75"
                  strokeWidth="2.5"
                />
                {/* Tooltip background */}
                <rect
                  x={cx - 16}
                  y={cy - 20}
                  width="32"
                  height="14"
                  rx="3"
                  fill="#085041"
                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                />
                {/* Tooltip text */}
                <text
                  x={cx}
                  y={cy - 10}
                  textAnchor="middle"
                  fontSize="8"
                  fontWeight="bold"
                  fill="#ffffff"
                  className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none"
                >
                  {score}%
                </text>
              </g>
            );
          })}

          {/* Bottom X-axis labels */}
          {scores.map((_, idx) => {
            const x = getX(idx);
            return (
              <text
                key={idx}
                x={x}
                y={height - 5}
                textAnchor="middle"
                fontSize="8"
                fontWeight="500"
                fill="#6b6b66"
              >
                #{scores.length - idx}
              </text>
            );
          })}
        </svg>
      </div>
      
      <div className="flex justify-between items-center mt-3 text-[10px] text-biosafe-muted font-medium px-2 border-t border-biosafe-border/60 pt-2">
        <span>⬅️ Oldest Attempt</span>
        <span>Latest Attempt ➡️</span>
      </div>
    </div>
  );
};

export default ScoreChart;
