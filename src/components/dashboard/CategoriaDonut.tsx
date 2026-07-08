"use client";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import type { Gasto } from "@/types";
import { COLORES_CATEGORIA } from "@/types";

export default function CategoriaDonut({ gastos }: { gastos: Gasto[] }) {
  const porCat = gastos.reduce((a, g) => { a[g.categoria] = (a[g.categoria] || 0) + g.total; return a; }, {} as Record<string, number>);
  const total = Object.values(porCat).reduce((s, v) => s + v, 0);
  const data = Object.entries(porCat).map(([name, value]) => ({ name, value, pct: total > 0 ? ((value / total) * 100).toFixed(1) : "0" })).sort((a, b) => b.value - a.value);

  const Tip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-[#1a1a2e] border border-[#16213e] rounded-lg p-3 shadow-xl">
        <p className="text-white font-medium">{d.name}</p>
        <p className="text-gray-300 text-sm">${d.value.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p>
        <p className="text-gray-400 text-xs">{d.pct}% del total</p>
      </div>
    );
  };

  return (
    <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">🍩 Por Categoría</h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value">
              {data.map((e) => <Cell key={e.name} fill={COLORES_CATEGORIA[e.name] || "#636e72"} stroke="transparent" />)}
            </Pie>
            <Tooltip content={<Tip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="grid grid-cols-2 gap-2 mt-4">
        {data.slice(0, 6).map((d) => (
          <div key={d.name} className="flex items-center gap-2 text-xs">
            <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORES_CATEGORIA[d.name] || "#636e72" }} />
            <span className="text-gray-300 truncate">{d.name}</span>
            <span className="text-gray-500 ml-auto">{d.pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
