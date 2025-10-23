import { PieLabelRenderProps } from "recharts";

// Type-safe label renderer
export function RenderPieLabel({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  percent,
}: PieLabelRenderProps) {
  // Ensure we are doing math with numbers, not strings
  const numericCx = Number(cx) || 0;
  const numericCy = Number(cy) || 0;
  const numericInner = Number(innerRadius) || 0;
  const numericOuter = Number(outerRadius) || 0;
  const numericPercent = percent ?? 0;
  
  const RADIAN = Math.PI / 180;
  const radius = numericInner + (numericOuter - numericInner) * 0.5;
  const x = numericCx + radius * Math.cos(-midAngle * RADIAN);
  const y = numericCy + radius * Math.sin(-midAngle * RADIAN);
  
  return (
    <text
      x={x}
      y={y}
      fill="#ffffff"
      textAnchor="middle"
      dominantBaseline="central"
      style={{ fontSize: "16px" }}
    >
      {(numericPercent * 100).toFixed(1)}%
    </text>
  );
}
