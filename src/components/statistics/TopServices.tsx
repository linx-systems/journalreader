import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useChartColors } from '../../lib/chartTheme';
import type { ServiceCount } from '../../lib/types';

interface TopServicesProps {
  data: ServiceCount[];
  onBarClick?: (service: string) => void;
}

interface ChartDataItem {
  service: string;
  count: number;
  shortName: string;
}

export function TopServices({ data, onBarClick }: TopServicesProps) {
  const colors = useChartColors();
  // Take top 10 and shorten service names
  const chartData: ChartDataItem[] = data.slice(0, 10).map((s) => ({
    service: s.service,
    count: s.count,
    shortName: s.service
      .replace('.service', '')
      .replace('.scope', '')
      .replace('.slice', ''),
  }));

  const handleBarClick = (entry: ChartDataItem) => {
    onBarClick?.(entry.service);
  };

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-medium text-theme mb-2">Top Services</h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            layout="vertical"
            margin={{ top: 5, right: 20, bottom: 5, left: 0 }}
          >
            <XAxis type="number" tick={colors.axisTick} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="shortName"
              tick={colors.axisTick}
              width={120}
            />
            <Tooltip
              contentStyle={colors.tooltip.contentStyle}
              labelStyle={colors.tooltip.labelStyle}
              itemStyle={colors.tooltip.itemStyle}
              cursor={{ fill: colors.border, opacity: 0.35 }}
              formatter={(value) => [Number(value).toLocaleString(), 'Entries']}
              labelFormatter={(label) => `Service: ${label}`}
            />
            <Bar
              dataKey="count"
              fill={colors.accent}
              onClick={(data) => handleBarClick(data as unknown as ChartDataItem)}
              cursor="pointer"
              radius={[0, 3, 3, 0]}
              maxBarSize={18}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
