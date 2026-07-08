"use client";
import type { AnalisisFinanciero } from "@/lib/analisis";

export default function AlertaBanner({ analisis }: { analisis: AnalisisFinanciero }) {
  const { porcentajeMeta, restanteMeta, metaGlobal, totalNeto } = analisis;
  if (porcentajeMeta < 80) return null;
  const isOver = porcentajeMeta >= 100;
  return (
    <div className={`rounded-xl p-4 border ${isOver ? "bg-red-500/10 border-red-500/30 text-red-400" : "bg-yellow-500/10 border-yellow-500/30 text-yellow-400"}`}>
      <div className="flex items-center gap-3">
        <span className={`text-2xl ${isOver ? "animate-pulse" : ""}`}>{isOver ? "🚨" : "⚠️"}</span>
        <div>
          <p className="font-semibold">
            {isOver
              ? `¡Meta de $${metaGlobal.toLocaleString("es-MX")} excedida por $${Math.abs(restanteMeta).toLocaleString("es-MX", { minimumFractionDigits: 0 })}!`
              : `${porcentajeMeta.toFixed(0)}% de la meta utilizada — gasto real $${totalNeto.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`}
          </p>
          <p className="text-sm opacity-75">
            {isOver
              ? "Considera excluir gastos atípicos (bypass) o revisa el análisis para ajustar."
              : `Te quedan $${restanteMeta.toLocaleString("es-MX", { maximumFractionDigits: 0 })} para el resto del mes.`}
          </p>
        </div>
      </div>
    </div>
  );
}
