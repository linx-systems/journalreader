import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { useChartColors } from '../../lib/chartTheme';
import { format } from 'date-fns';
import type { TimeseriesPoint } from '../../lib/types';

interface ErrorRateLineProps {
  data: TimeseriesPoint[];
  onPointClick?: (point: TimeseriesPoint) => void;
}

export function ErrorRateLine({ data, onPointClick }: ErrorRateLineProps) {
  const colors = useChartColors();
  const chartData = data.map((point, index) => ({
    ...point,
    index,
    time: format(new Date(point.timestamp), 'MMM d HH:mm'),
    errorRate: point.count > 0 ? (point.errorCount / point.count) * 100 : 0,
  }));

  const avgErrorRate =
    chartData.length > 0
      ? chartData.reduce((sum, p) => sum + p.errorRate, 0) / chartData.length
      : 0;

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-medium text-theme mb-2">
        Error Rate Over Time
        <span className="ml-2 text-xs font-normal text-theme-secondary">
          (avg: {avgErrorRate.toFixed(1)}%)
        </span>
      </h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
            <CartesianGrid vertical={false} stroke={colors.border} strokeOpacity={0.6} />
            <XAxis
              dataKey="time"
              tick={colors.axisTick}
              interval="preserveStartEnd"
            />
            <YAxis
              tick={colors.axisTick}
              domain={[0, 'auto']}
              tickFormatter={(value) => `${value}%`}
            />
            <Tooltip
              contentStyle={colors.tooltip.contentStyle}
              labelStyle={colors.tooltip.labelStyle}
              itemStyle={colors.tooltip.itemStyle}
              cursor={{ fill: colors.border, opacity: 0.35 }}
              formatter={(value) => [`${Number(value).toFixed(1)}%`, 'Error rate']}
            />
            <ReferenceLine
              y={avgErrorRate}
              stroke={colors.muted}
              strokeDasharray="3 3"
              label={{
                value: 'avg',
                position: 'right',
                fontSize: 10,
                fill: colors.muted,
              }}
            />
            <Line
              type="monotone"
              dataKey="errorRate"
              stroke={colors.priority[3]}
              strokeWidth={2}
              dot={{ r: 2.5, cursor: 'pointer', fill: colors.priority[3], strokeWidth: 0 }}
              activeDot={{
                r: 6,
                onClick: (_e, payload) => {
                  const idx = (payload as { index?: number })?.index;
                  if (idx !== undefined && data[idx]) {
                    onPointClick?.(data[idx]);
                  }
                },
              }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
