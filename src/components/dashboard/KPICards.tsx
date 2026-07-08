"use client";
import type { AnalisisFinanciero } from "@/lib/analisis";

interface Props { analisis: AnalisisFinanciero; totalExcluido: number; }

function fmt(n: number): string {
  if (Math.abs(n) >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}K`;
  return `$${n.toFixed(0)}`;
}

export default function KPICards({ analisis, totalExcluido }: Props) {
  const { totalNeto, metaGlobal, porcentajeMeta, proyeccionFinMes, promedioDiario, restanteMeta } = analisis;
  const proyOver = proyeccionFinMes > metaGlobal;

  const kpis = [
    {
      label: "Gasto real (neto)", value: fmt(totalNeto),
      detail: totalExcluido > 0 ? `${fmt(totalExcluido)} excluido` : "sin exclusiones",
      bg: "from-[#0f3460] to-[#1a5276]", color: "text-white",
    },
    {
      label: "Promedio diario", value: fmt(promedioDiario),
      detail: `${analisis.diasTranscurridos}/${analisis.diasMes} días`,
      bg: "from-[#1a3a5c] to-[#0f3460]", color: "text-white",
    },
    {
      label: "Proyección fin de mes", value: fmt(proyeccionFinMes),
      detail: proyOver ? `${fmt(proyeccionFinMes - metaGlobal)} sobre meta` : "dentro de meta",
      bg: proyOver ? "from-[#5c1a1a] to-[#7a2020]" : "from-[#1a3d2e] to-[#1a5c3a]",
      color: proyOver ? "text-red-300" : "text-emerald-300",
    },
    {
      label: "vs Meta $50K", value: `${porcentajeMeta.toFixed(0)}%`,
      detail: restanteMeta >= 0 ? `restan ${fmt(restanteMeta)}` : `excedido ${fmt(Math.abs(restanteMeta))}`,
      bg: porcentajeMeta > 100 ? "from-[#5c1a1a] to-[#7a2020]" : porcentajeMeta > 80 ? "from-[#5c4a1a] to-[#6b5520]" : "from-[#1a3d2e] to-[#1a5c3a]",
      color: porcentajeMeta > 100 ? "text-red-400" : porcentajeMeta > 80 ? "text-yellow-400" : "text-emerald-400",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {kpis.map((k) => (
        <div key={k.label} className={`bg-gradient-to-br ${k.bg} rounded-xl p-5 border border-white/5`}>
          <p className="text-xs text-gray-300 uppercase tracking-wider mb-1">{k.label}</p>
          <p className={`text-2xl lg:text-3xl font-bold ${k.color} mb-1`}>{k.value}</p>
          <p className="text-xs text-gray-400 truncate">{k.detail}</p>
        </div>
      ))}
    </div>
  );
}
