"use client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import type { Gasto } from "@/types";

export default function GastoPorDia({ gastos }: { gastos: Gasto[] }) {
  const porDia: Record<string, { victor: number; nubia: number; otro: number }> = {};
  gastos.forEach((g) => {
    if (!g.fecha) return;
    if (!porDia[g.fecha]) porDia[g.fecha] = { victor: 0, nubia: 0, otro: 0 };
    const t = g.titular.toLowerCase();
    if (t === "victor") porDia[g.fecha].victor += g.total;
    else if (t === "nubia") porDia[g.fecha].nubia += g.total;
    else porDia[g.fecha].otro += g.total;
  });
  const data = Object.entries(porDia).sort(([a], [b]) => a.localeCompare(b))
    .map(([f, v]) => ({ fecha: `${parseInt(f.split("-")[2])}`, Victor: v.victor, Nubia: v.nubia, Otro: v.otro }));

  const Tip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    const tot = payload.reduce((s: number, p: any) => s + (p.value || 0), 0);
    return (
      <div className="bg-[#1a1a2e] border border-[#16213e] rounded-lg p-3 shadow-xl">
        <p className="text-gray-400 text-xs mb-2">Día {label}</p>
        {payload.map((p: any) => p.value > 0 && <p key={p.name} className="text-sm" style={{ color: p.fill }}>{p.name}: ${p.value.toLocaleString("es-MX")}</p>)}
        <p className="text-white font-medium text-sm mt-1 pt-1 border-t border-[#16213e]">Total: ${tot.toLocaleString("es-MX")}</p>
      </div>
    );
  };

  return (
    <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
      <h3 className="text-white font-semibold mb-4">📊 Gastos por Día</h3>
      <div className="h-[300px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#16213e" />
            <XAxis dataKey="fecha" stroke="#4a5568" tick={{ fill: "#718096", fontSize: 12 }} />
            <YAxis stroke="#4a5568" tick={{ fill: "#718096", fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
            <Tooltip content={<Tip />} />
            <Bar dataKey="Victor" stackId="a" fill="#45b7d1" />
            <Bar dataKey="Nubia" stackId="a" fill="#f38bac" />
            <Bar dataKey="Otro" stackId="a" fill="#636e72" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-4 mt-3 justify-center">
        <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-[#45b7d1]" /><span className="text-gray-400">Victor</span></div>
        <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-[#f38bac]" /><span className="text-gray-400">Nubia</span></div>
        <div className="flex items-center gap-2 text-xs"><div className="w-3 h-3 rounded-full bg-[#636e72]" /><span className="text-gray-400">Sin asignar</span></div>
      </div>
    </div>
  );
}
