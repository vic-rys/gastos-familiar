"use client";
import type { BucketAnalisis } from "@/lib/analisis";

interface Props {
  buckets: BucketAnalisis[];
  totalNeto: number;
  metaGlobal: number;
}

const BUCKET_INFO: Record<string, { emoji: string; alias: string; gradient: string }> = {
  Amex: { emoji: "💳", alias: "American Express", gradient: "from-[#0f3460] to-[#1a5276]" },
  Nu: { emoji: "🟣", alias: "Nu · Restante de mes", gradient: "from-[#4a1942] to-[#6b2557]" },
};

function fmt(n: number) {
  return `$${n.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`;
}

export default function BucketsResumen({ buckets, totalNeto, metaGlobal }: Props) {
  return (
    <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold">🎯 Meta {fmt(metaGlobal)} · Distribución por cuenta</h3>
        <span className="text-xs text-gray-500">Neto real: <span className="text-white font-medium">{fmt(totalNeto)}</span></span>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {buckets.map((b) => {
          const info = BUCKET_INFO[b.nombre] || { emoji: "💰", alias: b.nombre, gradient: "from-[#1a3a5c] to-[#0f3460]" };
          const barColor = b.estado === "over" ? "bg-red-500" : b.estado === "warning" ? "bg-yellow-500" : "bg-emerald-500";
          const pctClamp = Math.min(b.porcentaje, 100);
          return (
            <div key={b.nombre} className={`bg-gradient-to-br ${info.gradient} rounded-xl p-4 border border-white/5`}>
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl">{info.emoji}</span>
                  <div>
                    <p className="text-white font-medium text-sm">{info.alias}</p>
                    <p className="text-xs text-gray-300">límite {fmt(b.limite)}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-lg font-bold ${b.estado === "over" ? "text-red-300" : "text-white"}`}>{fmt(b.gastado)}</p>
                  <p className={`text-xs ${b.restante < 0 ? "text-red-300" : "text-emerald-300"}`}>
                    {b.restante < 0 ? `excedido ${fmt(Math.abs(b.restante))}` : `restan ${fmt(b.restante)}`}
                  </p>
                </div>
              </div>
              <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                <div className={`h-full ${barColor} rounded-full transition-all duration-1000`} style={{ width: `${pctClamp}%` }} />
              </div>
              <p className="text-right text-xs text-gray-300 mt-1">{b.porcentaje.toFixed(0)}%</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
