"use client";

import { PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer } from "recharts";


export function ScoreChart({ score }: { score: number }) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <RadialBarChart innerRadius="60%" outerRadius="95%" data={[{ name: "Score", value: score }]} startAngle={90} endAngle={-270}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar background dataKey="value" fill="#0e7490" cornerRadius={20} />
        </RadialBarChart>
      </ResponsiveContainer>
      <p className="-mt-32 text-center text-4xl font-semibold text-ink">{score}</p>
      <p className="text-center text-sm text-slate-500">Resume Score</p>
    </div>
  );
}

