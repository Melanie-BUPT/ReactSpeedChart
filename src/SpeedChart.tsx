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
import './style.css'; // Ensure styles are imported if needed

// Custom bar shape to include error bars
const CustomBar = (props: any) => {
  const { fill, x, y, width, height, value, error } = props;
  const errorWidth = error * 2; // Assuming error is symmetric

  return (
    <g>
      {/* Main bar */}
      <rect x={x} y={y} width={width} height={height} fill={fill} />
      {/* Error bars: vertical lines at +/- error */}
      <line
        x1={x + width / 2 - errorWidth / 2}
        y1={y}
        x2={x + width / 2 - errorWidth / 2}
        y2={y + height}
        stroke="black"
        strokeWidth={2}
      />
      <line
        x1={x + width / 2 + errorWidth / 2}
        y1={y}
        x2={x + width / 2 + errorWidth / 2}
        y2={y + height}
        stroke="black"
        strokeWidth={2}
      />
      {/* Caps for error bars */}
      <line
        x1={x + width / 2 - errorWidth / 2 - 3}
        y1={y + height / 2}
        x2={x + width / 2 - errorWidth / 2 + 3}
        y2={y + height / 2}
        stroke="black"
        strokeWidth={2}
      />
      <line
        x1={x + width / 2 + errorWidth / 2 - 3}
        y1={y + height / 2}
        x2={x + width / 2 + errorWidth / 2 + 3}
        y2={y + height / 2}
        stroke="black"
        strokeWidth={2}
      />
    </g>
  );
};

export default function SpeedChart() {
  const data = useSpeedData();

  if (!data || data.length === 0) {
    return <div>Loading...</div>;
  }

  return (
    <div className="chart-container">
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={data}
          layout="horizontal"
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis type="category" dataKey="name" />
          <Tooltip />
          <Bar
            dataKey="perf"
            fill="#8884d8"
            shape={<CustomBar />}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}