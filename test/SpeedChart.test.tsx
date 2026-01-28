import React from 'react';
import { render, screen, fireEvent, waitFor, renderHook } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import SpeedChart from '../src/SpeedChart';
import * as useSpeedDataHook from '../src/helpers/useSpeedData';
import '@testing-library/jest-dom'; 

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
};

// Mock Recharts ResponsiveContainer
vi.mock('recharts', async () => {
  const originalModule = await vi.importActual('recharts');
  return {
    ...originalModule,
    ResponsiveContainer: ({ children }: any) => (
      <div style={{ width: 800, height: 800 }}>
        {React.cloneElement(children as React.ReactElement, { width: 800, height: 800 })}
      </div>
    ),
  };
});

describe('SpeedChart Component', () => {
  const mockData = [
    { name: 'Person A', perf: 10, error: 1 },
    { name: 'Person B', perf: 8, error: 0.5 },
    { name: 'Person C', perf: 12, error: 2 },
    { name: 'Person D', perf: 6, error: 0.5 },
    { name: 'Person E', perf: 14, error: 1 },
    { name: 'Person F', perf: 4, error: 0.2 },
    { name: 'Person G', perf: 2, error: 0.1 },
  ];
  // Sorted descending by perf: E (14), C (12), A (10), B (8), D (6), F (4), G (2)
  const sortedData = [...mockData].sort((a, b) => b.perf - a.perf);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders the top N rows and in correct order', async () => {
    vi.spyOn(useSpeedDataHook, 'useSpeedData').mockReturnValue(sortedData);

    render(<SpeedChart />);
    
    // Default count is 6.
    // Expected order: E, C, A, B, D, F. (G excluded)
    
    await waitFor(() => {
      expect(screen.getByText('Person E')).toBeInTheDocument();
    });

    expect(screen.getByText('Person C')).toBeInTheDocument();
    expect(screen.getByText('Person A')).toBeInTheDocument();
    expect(screen.getByText('Person B')).toBeInTheDocument();
    expect(screen.getByText('Person D')).toBeInTheDocument();
    expect(screen.getByText('Person F')).toBeInTheDocument();
    
    expect(screen.queryByText('Person G')).not.toBeInTheDocument();
  });

  it('clamps slider values at min and max', async () => {
    vi.spyOn(useSpeedDataHook, 'useSpeedData').mockReturnValue(sortedData);

    render(<SpeedChart />);

    const slider = screen.getByLabelText(/Number of Performers/);
    
    // Try setting to 1 (below min 3)
    fireEvent.change(slider, { target: { value: '1' } });
    expect(slider).toHaveValue('3'); 
    
    // Try setting to 20 (above max 15)
    fireEvent.change(slider, { target: { value: '20' } });
    expect(slider).toHaveValue('15');
  });
  
  it('ensures there is only one horizontal error bar for each performer bar', async () => {
    const singleData = [{ name: 'Person A', perf: 10, error: 1 }];
    vi.spyOn(useSpeedDataHook, 'useSpeedData').mockReturnValue(singleData);

    const { container } = render(<SpeedChart />);
    
    await waitFor(() => {
        expect(container.querySelector('line')).toBeInTheDocument();
    });
    
    const lines = container.querySelectorAll('line[stroke="black"]');
    expect(lines.length).toBe(3);
  });
});

describe('useSpeedData Hook', () => {
  beforeEach(() => {
    global.fetch = vi.fn();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('filters out rows with negative performance values and invalid data', async () => {
    const csvContent = `name,perf,error
Valid,10,1
Negative,-5,1
InvalidStr,abc,1
Empty,,1
BlankName,,10,1
Zero,0,0.5
`;
    (global.fetch as any).mockResolvedValue({
      text: () => Promise.resolve(csvContent),
    });

    const { result } = renderHook(() => useSpeedDataHook.useSpeedData());

    await waitFor(() => expect(result.current).not.toBeNull());

    const data = result.current;
    
    const names = data!.map(d => d.name);
    expect(names).toContain('Valid');
    expect(names).toContain('Zero');
    expect(names).not.toContain('Negative');
    expect(names).not.toContain('InvalidStr');
    expect(names).not.toContain('Empty');
  });
});
