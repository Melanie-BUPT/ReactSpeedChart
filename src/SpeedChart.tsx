import { useState, useMemo } from 'react';
import { useSpeedData } from './helpers/useSpeedData';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';
import './style.css';

// Custom bar shape to include error bars
const CustomBar = (props: any) => {
  const { fill, x, y, width, height, value, error } = props;
  
  if (width === undefined || value === undefined) return null;

  // Calculate pixels per unit to determine error bar width
  // width represents the length of the bar for the given value
  const pixelsPerUnit = value !== 0 ? width / value : 0;
  const errorWidthInPixels = error * pixelsPerUnit;
  
  const barEnd = x + width;
  const errorStart = barEnd - errorWidthInPixels;
  const errorEnd = barEnd + errorWidthInPixels;
  const centerY = y + height / 2;

  return (
    <g>
      {/* Main bar */}
      <rect x={x} y={y} width={width} height={height} fill={fill} />
      
      {/* Error bar line (horizontal) */}
      <line
        x1={errorStart}
        y1={centerY}
        x2={errorEnd}
        y2={centerY}
        stroke="black"
        strokeWidth={2}
      />
      
      {/* Left cap */}
      <line
        x1={errorStart}
        y1={centerY - 3}
        x2={errorStart}
        y2={centerY + 3}
        stroke="black"
        strokeWidth={2}
      />
      
      {/* Right cap */}
      <line
        x1={errorEnd}
        y1={centerY - 3}
        x2={errorEnd}
        y2={centerY + 3}
        stroke="black"
        strokeWidth={2}
      />
    </g>
  );
};

export default function SpeedChart() {
  const data = useSpeedData();
  const [count, setCount] = useState(6);

  const displayData = useMemo(() => {
    if (!data) return [];
    // Data is sorted by perf descending in useSpeedData
    // We want top performers at the top, so we take the first N
    return data.slice(0, count);
  }, [data, count]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = parseInt(e.target.value, 10);
    // Clamp value between 3 and 15
    if (val < 3) val = 3;
    if (val > 15) val = 15;
    setCount(val);
  };

  if (!data || data.length === 0) {
    return <div>Loading...</div>;
  }

  return (
    <div className="chart-container">
      <div style={{ marginBottom: '20px' }}>
        <label htmlFor="performer-count" style={{ marginRight: '10px' }}>
          Number of Performers: {count}
        </label>
        <input
          id="performer-count"
          type="range"
          min="3"
          max="15"
          value={count}
          onChange={handleSliderChange}
        />
      </div>

      <ResponsiveContainer width="100%" height={Math.max(400, count * 60)}>
        <BarChart
          data={displayData}
          layout="vertical"
          margin={{ top: 20, right: 50, left: 50, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis type="category" dataKey="name" width={150} />
          <Tooltip />
          <Bar
            dataKey="perf"
            fill="#8884d8"
            shape={<CustomBar />}
            isAnimationActive={true}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
