"use client";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from "recharts";
import type { Gasto, Limites } from "@/types";

export default function GastoAcumulado({ gastos, limites }: { gastos: Gasto[]; limites: Limites }) {
  const porDia: Record<string, number> = {};
  gastos.forEach((g) => { if (g.fecha) porDia[g.fecha] = (porDia[g.fecha] || 0) + g.total; });
  let acum = 0;
  const data = Object.keys(porDia).sort().map((f) => { acum += porDia[f]; return { fecha: `${parseInt(f.split("-")[2])}`, diario: porDia[f], acumulado: acum }; });

  const Tip = ({ active, payload, label }: any) => {
    if (!active || !payload?.length) return null;
    return (
      <div className="bg-[#1a1a2e] border border-[#16213e] rounded-lg p-3 shadow-xl">
        <p className="text-gray-400 text-xs mb-1">Día {label}</p>
        <p className="text-white font-medium">Acumulado: ${payload[0]?.value?.toLocaleString("es-MX") || 0}</p>
        <p className="text-gray-300 text-sm">Del día: ${payload[0]?.payload?.diario?.toLocaleString("es-MX") || 0}</p>
      </div>
    );
  };

  return (
    <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">📈 Gasto Acumulado vs Límite</h3>
        <span className="text-xs text-gray-500">Límite: ${limites.global.toLocaleString("es-MX")}</span>
      </div>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
            <defs>
              <linearGradient id="gradAcum" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0f3460" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#0f3460" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#16213e" />
            <XAxis dataKey="fecha" stroke="#4a5568" tick={{ fill: "#718096", fontSize: 12 }} />
            <YAxis stroke="#4a5568" tick={{ fill: "#718096", fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
            <Tooltip content={<Tip />} />
            <ReferenceLine y={limites.global} stroke="#e94560" strokeDasharray="8 4" strokeWidth={2} />
            <ReferenceLine y={limites.global * 0.8} stroke="#ffc107" strokeDasharray="4 4" strokeWidth={1} />
            <Area type="monotone" dataKey="acumulado" stroke="#0f3460" strokeWidth={2} fill="url(#gradAcum)"
              dot={{ fill: "#1a5276", r: 3, strokeWidth: 0 }} activeDot={{ fill: "#00d2a0", r: 5, strokeWidth: 0 }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
