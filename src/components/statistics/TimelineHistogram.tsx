import { useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
  CartesianGrid,
} from 'recharts';
import { useChartColors } from '../../lib/chartTheme';
import { format } from 'date-fns';
import type { TimeseriesPoint } from '../../lib/types';

interface TimelineHistogramProps {
  data: TimeseriesPoint[];
  onBarClick?: (point: TimeseriesPoint) => void;
}

export function TimelineHistogram({ data, onBarClick }: TimelineHistogramProps) {
  const colors = useChartColors();
  // Memoize data transformation to avoid recalculation when other state changes
  const chartData = useMemo(
    () =>
      data.map((point) => ({
        ...point,
        time: format(new Date(point.timestamp), 'MMM d HH:mm'),
        normal: point.count - point.errorCount - point.warningCount,
      })),
    [data]
  );

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-medium text-theme mb-2">Log Volume Over Time</h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid vertical={false} stroke={colors.border} strokeOpacity={0.6} />
            <XAxis
              dataKey="time"
              tick={colors.axisTick}
              interval="preserveStartEnd"
            />
            <YAxis tick={colors.axisTick} axisLine={false} tickLine={false} width={40} />
            <Tooltip
              contentStyle={colors.tooltip.contentStyle}
              labelStyle={colors.tooltip.labelStyle}
              itemStyle={colors.tooltip.itemStyle}
              cursor={{ fill: colors.border, opacity: 0.35 }}
            />
            <Legend wrapperStyle={{ fontSize: '12px', color: colors.muted }} iconType="square" iconSize={10} />
            <Bar
              dataKey="normal"
              name="Normal"
              stackId="a"
              fill={colors.priority[6]}
              fillOpacity={0.55}
              onClick={(data) => onBarClick?.(data as unknown as TimeseriesPoint)}
              cursor="pointer"
            />
            <Bar
              dataKey="warningCount"
              name="Warning"
              stackId="a"
              fill={colors.priority[4]}
              onClick={(data) => onBarClick?.(data as unknown as TimeseriesPoint)}
              cursor="pointer"
            />
            <Bar
              dataKey="errorCount"
              name="Error"
              stackId="a"
              fill={colors.priority[3]}
              onClick={(data) => onBarClick?.(data as unknown as TimeseriesPoint)}
              cursor="pointer"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
