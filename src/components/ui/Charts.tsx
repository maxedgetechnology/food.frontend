import React from "react";

// 1. Line Chart
export const LineChart: React.FC = () => {
  const points = [
    { x: 10, y: 140 },
    { x: 30, y: 110 },
    { x: 50, y: 125 },
    { x: 70, y: 80 },
    { x: 90, y: 95 },
    { x: 100, y: 50 },
  ];

  // Map to SVG coordinates
  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x}% ${p.y}px`)
    .join(" ");

  const areaD = `${pathD} L 100% 180px L 10% 180px Z`;

  return (
    <div className="w-full h-full relative">
      <svg className="w-full h-[180px] overflow-visible">
        <defs>
          <linearGradient id="lineGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ff4c00" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#ff4c00" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1="0" y1="30" x2="100%" y2="30" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />
        <line x1="0" y1="80" x2="100%" y2="80" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />
        <line x1="0" y1="130" x2="100%" y2="130" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />

        {/* Fill Area */}
        <path d={areaD} fill="url(#lineGrad)" />

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke="#ff4c00"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Points */}
        {points.map((p, idx) => (
          <circle
            key={idx}
            cx={`${p.x}%`}
            cy={p.y}
            r="4"
            fill="#ff4c00"
            stroke="#FAF7F0"
            strokeWidth="2"
            className="hover:scale-125 transition-transform cursor-pointer"
          />
        ))}
      </svg>

      {/* X Axis Labels */}
      <div className="flex justify-between text-[10px] text-bark/40 mt-2 px-1">
        <span>Jan</span>
        <span>Feb</span>
        <span>Mar</span>
        <span>Apr</span>
        <span>May</span>
        <span>Jun</span>
      </div>
    </div>
  );
};

// 2. Bar Chart
export const BarChart: React.FC = () => {
  const data = [
    { label: "Cotton", val: 85, color: "bg-olive" },
    { label: "Linen", val: 60, color: "bg-sand" },
    { label: "Hemp", val: 40, color: "bg-forest" },
    { label: "Wool", val: 35, color: "bg-olive-light" },
    { label: "Tencel", val: 20, color: "bg-terracotta" },
  ];

  return (
    <div className="w-full h-full flex flex-col justify-between">
      <div className="flex-1 flex items-end gap-5 px-2 h-[150px]">
        {data.map((item, idx) => (
          <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
            {/* Tooltip value */}
            <span className="opacity-0 group-hover:opacity-100 transition-opacity bg-forest text-cream text-[9px] px-1.5 py-0.5 rounded absolute -translate-y-8 select-none">
              {item.val}%
            </span>
            <div
              className={`w-full rounded-t-md ${item.color} transition-all duration-500 hover:brightness-95`}
              style={{ height: `${item.val}%` }}
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between text-[10px] text-bark/40 mt-3">
        {data.map((item) => (
          <span key={item.label} className="flex-1 text-center truncate">
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
};

// 3. Doughnut Chart
export const DoughnutChart: React.FC = () => {
  return (
    <div className="w-full h-full flex items-center justify-center gap-6">
      <div className="relative w-36 h-36">
        <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
          {/* Base Background Track */}
          <circle cx="18" cy="18" r="15.915" fill="none" stroke="#FAF7F0" strokeWidth="3" />

          {/* Segment 1: Outdoor (40%) - Terracotta */}
          <circle
            cx="18"
            cy="18"
            r="15.915"
            fill="none"
            stroke="#C4704B"
            strokeWidth="3.2"
            strokeDasharray="40 100"
            strokeDashoffset="0"
          />

          {/* Segment 2: Commuting (32%) - Forest */}
          <circle
            cx="18"
            cy="18"
            r="15.915"
            fill="none"
            stroke="#ff4c00"
            strokeWidth="3.2"
            strokeDasharray="32 100"
            strokeDashoffset="-40"
          />

          {/* Segment 3: Home (28%) - Olive */}
          <circle
            cx="18"
            cy="18"
            r="15.915"
            fill="none"
            stroke="#6B7C5E"
            strokeWidth="3.2"
            strokeDasharray="28 100"
            strokeDashoffset="-72"
          />
        </svg>
        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="font-serif text-sm font-semibold text-forest">Capsule</span>
          <span className="text-[9px] text-bark/40 uppercase tracking-wider">Shares</span>
        </div>
      </div>

      {/* Legends */}
      <div className="flex flex-col gap-1.5 text-xs text-bark/70 select-none">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-terracotta" />
          <span>Outdoor: 40%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-forest" />
          <span>Commuting: 32%</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-olive" />
          <span>Home: 28%</span>
        </div>
      </div>
    </div>
  );
};

// 4. Area Chart
export const AreaChart: React.FC = () => {
  const points = [
    { x: 0, y: 150 },
    { x: 20, y: 130 },
    { x: 40, y: 100 },
    { x: 60, y: 70 },
    { x: 80, y: 55 },
    { x: 100, y: 25 },
  ];

  const pathD = points
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x}% ${p.y}px`)
    .join(" ");

  const areaD = `${pathD} L 100% 180px L 0% 180px Z`;

  return (
    <div className="w-full h-full relative">
      <svg className="w-full h-[180px] overflow-visible">
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4704B" stopOpacity="0.15" />
            <stop offset="100%" stopColor="#C4704B" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Grid lines */}
        <line x1="0" y1="35" x2="100%" y2="35" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />
        <line x1="0" y1="85" x2="100%" y2="85" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />
        <line x1="0" y1="135" x2="100%" y2="135" stroke="#C4A882" strokeOpacity="0.1" strokeDasharray="4 4" />

        {/* Fill Area */}
        <path d={areaD} fill="url(#areaGrad)" />

        {/* Line */}
        <path
          d={pathD}
          fill="none"
          stroke="#C4704B"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      {/* X Axis Labels */}
      <div className="flex justify-between text-[10px] text-bark/40 mt-2 px-1">
        <span>Jan</span>
        <span>Feb</span>
        <span>Mar</span>
        <span>Apr</span>
        <span>May</span>
        <span>Jun</span>
      </div>
    </div>
  );
};
