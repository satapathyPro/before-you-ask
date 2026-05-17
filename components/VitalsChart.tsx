"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";

export type VitalsPoint = {
  date: string;
  resting_hr_bpm: number | null;
  hrv_ms: number | null;
};

const TEAL = "#00c896";
const PURPLE = "#b39dff";

function shortDate(d: string): string {
  // d is YYYY-MM-DD
  const parts = d.split("-");
  if (parts.length !== 3) return d;
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[month - 1] ?? ""} ${day}`;
}

export default function VitalsChart({ data }: { data: VitalsPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
          <CartesianGrid stroke="#ffffff10" vertical={false} />
          <XAxis
            dataKey="date"
            tick={{ fill: "#9aa0a4", fontSize: 11 }}
            tickFormatter={shortDate}
            tickLine={false}
            axisLine={{ stroke: "#ffffff10" }}
            minTickGap={20}
          />
          <YAxis
            yAxisId="left"
            tick={{ fill: "#9aa0a4", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "#ffffff10" }}
            width={36}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fill: "#9aa0a4", fontSize: 11 }}
            tickLine={false}
            axisLine={{ stroke: "#ffffff10" }}
            width={36}
          />
          <Tooltip
            contentStyle={{
              background: "#11171a",
              border: "1px solid #ffffff20",
              borderRadius: 12,
              color: "#fff",
              fontSize: 12,
            }}
            labelFormatter={(label) => shortDate(String(label))}
            labelStyle={{ color: "#9aa0a4" }}
          />
          <Legend
            wrapperStyle={{ fontSize: 12, color: "#9aa0a4", paddingTop: 8 }}
            iconType="plainline"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="resting_hr_bpm"
            name="Resting HR (bpm)"
            stroke={TEAL}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: TEAL }}
            connectNulls
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="hrv_ms"
            name="HRV (ms)"
            stroke={PURPLE}
            strokeWidth={2}
            dot={false}
            activeDot={{ r: 4, fill: PURPLE }}
            connectNulls
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
