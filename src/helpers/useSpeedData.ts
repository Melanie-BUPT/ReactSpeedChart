import { useState, useEffect } from 'react';

interface SpeedData {
  name: string;
  perf: number;
  error: number;
}

export function useSpeedData(): SpeedData[] | null {
  const [data, setData] = useState<SpeedData[] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/data/speeds.csv');
        const text = await response.text();
        const lines = text.trim().split('\n').slice(1); // Skip header
        const parsedData: SpeedData[] = [];

        lines.forEach((line) => {
          const [name, perfStr, errorStr] = line.split(',');
          const perf = parseFloat(perfStr);
          const error = parseFloat(errorStr);

          // Skip invalid or missing data
          if (
            !isNaN(perf) &&
            !isNaN(error) &&
            perf >= 0 &&
            error >= 0 &&
            name &&
            perfStr &&
            errorStr
          ) {
            parsedData.push({ name, perf, error });
          }
        });

        // Sort by perf descending
        const sorted = parsedData.sort((a, b) => b.perf - a.perf);

        setData(sorted);
      } catch (error) {
        console.error('Error fetching data:', error);
        setData([]);
      }
    };

    fetchData();
  }, []);

  return data;
}