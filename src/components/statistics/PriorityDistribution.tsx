import { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useChartColors } from '../../lib/chartTheme';
import type { PriorityCount } from '../../lib/types';

interface PriorityDistributionProps {
  data: PriorityCount[];
  onSliceClick?: (priority: number) => void;
}

export function PriorityDistribution({ data, onSliceClick }: PriorityDistributionProps) {
  const colors = useChartColors();
  // Memoize data transformation to avoid recalculation when other state changes
  const chartData = useMemo(() => {
    // Filter out zero counts and convert to format compatible with recharts
    return data
      .filter((d) => d.count > 0)
      .map((d) => ({
        priority: d.priority,
        label: d.label,
        count: d.count,
      }));
  }, [data]);

  return (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-medium text-theme mb-2">Priority Distribution</h3>
      <div className="flex-1 min-h-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="label"
              cx="50%"
              cy="50%"
              innerRadius="48%"
              outerRadius="78%"
              paddingAngle={1}
              onClick={(entry) => onSliceClick?.(entry.payload.priority)}
              cursor="pointer"
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.priority}
                  fill={colors.priority[entry.priority] ?? colors.muted}
                  stroke={colors.background}
                  strokeWidth={2}
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={colors.tooltip.contentStyle}
              labelStyle={colors.tooltip.labelStyle}
              itemStyle={colors.tooltip.itemStyle}
              cursor={{ fill: colors.border, opacity: 0.35 }}
              formatter={(value) => [Number(value).toLocaleString(), 'Count']}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px' }}
              iconType="square"
              iconSize={10}
              formatter={(value) => <span className="text-theme">{value}</span>}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
