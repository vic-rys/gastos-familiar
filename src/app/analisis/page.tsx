"use client";
import { useState, useMemo } from "react";
import { useGastos } from "@/hooks/useGastos";
import { usePeriodos } from "@/hooks/usePeriodos";
import { useLimites } from "@/hooks/useLimites";
import { useExclusiones } from "@/hooks/useExclusiones";
import { analizarGastos, generarRecomendaciones, PAGOS_RECURRENTES, TOTAL_RECURRENTE } from "@/lib/analisis";
import { COLORES_CATEGORIA } from "@/types";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import BucketsResumen from "@/components/dashboard/BucketsResumen";

function fmt(n: number) {
  return `$${n.toLocaleString("es-MX", { maximumFractionDigits: 0 })}`;
}

export default function AnalisisPage() {
  const { gastos, periodo, isLoading } = useGastos();
  const { periodos } = usePeriodos();
  const { limites } = useLimites();
  const { excluidos, toggle } = useExclusiones(periodo?.slug);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const analisis = useMemo(() => analizarGastos(gastos, limites, excluidos), [gastos, limites, excluidos]);
  const recomendaciones = useMemo(() => generarRecomendaciones(analisis), [analisis]);
  const exclSet = new Set(excluidos);

  return (
    <div className="flex h-screen overflow-hidden">
      <button className="lg:hidden fixed top-4 left-4 z-50 bg-[#1a1a2e] border border-[#16213e] p-2 rounded-lg text-white"
        onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? "✕" : "☰"}</button>
      <div className={`fixed lg:static inset-y-0 left-0 z-40 transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <Sidebar periodos={periodos} />
      </div>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header totalGastado={analisis.totalNeto} limite={limites.global} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">🧠 Análisis & Meta Financiera</h1>
            <p className="text-sm text-gray-500 mt-1">
              {periodo?.nombre || "Periodo actual"} · Objetivo: no rebasar {fmt(limites.global)}
            </p>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-12 h-12 border-4 border-[#0f3460] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              {/* Comparativo Bruto vs Neto */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Gasto bruto (todo)</p>
                  <p className="text-3xl font-bold text-white mt-1">{fmt(analisis.totalBruto)}</p>
                  <p className="text-xs text-gray-500 mt-1">{gastos.length} gastos totales</p>
                </div>
                <div className="bg-gradient-to-br from-[#1a3d2e] to-[#1a5c3a] border border-white/5 rounded-xl p-5">
                  <p className="text-xs text-gray-300 uppercase tracking-wider">Gasto real (neto)</p>
                  <p className="text-3xl font-bold text-emerald-300 mt-1">{fmt(analisis.totalNeto)}</p>
                  <p className="text-xs text-gray-400 mt-1">excluyendo atípicos</p>
                </div>
                <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                  <p className="text-xs text-gray-400 uppercase tracking-wider">Bypass (excluido)</p>
                  <p className="text-3xl font-bold text-yellow-400 mt-1">{fmt(analisis.totalExcluido)}</p>
                  <p className="text-xs text-gray-500 mt-1">{excluidos.length} gastos excluidos</p>
                </div>
              </div>

              {/* Buckets */}
              <BucketsResumen buckets={analisis.buckets} totalNeto={analisis.totalNeto} metaGlobal={analisis.metaGlobal} />

              {/* Recomendaciones */}
              <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                <h3 className="text-white font-semibold mb-4">💡 Recomendaciones del Analista</h3>
                <div className="space-y-3">
                  {recomendaciones.map((r, i) => (
                    <div key={i} className="flex items-start gap-3 text-sm bg-[#0a0a0f] border border-[#16213e] rounded-lg p-3">
                      <span className="text-gray-300 leading-relaxed">{r}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Proyección visual */}
              <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                <h3 className="text-white font-semibold mb-4">📈 Proyección a fin de mes</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-400">Ritmo diario</p>
                    <p className="text-xl font-bold text-white">{fmt(analisis.promedioDiario)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Días transcurridos</p>
                    <p className="text-xl font-bold text-white">{analisis.diasTranscurridos}/{analisis.diasMes}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Proyección cierre</p>
                    <p className={`text-xl font-bold ${analisis.proyeccionFinMes > analisis.metaGlobal ? "text-red-400" : "text-emerald-300"}`}>
                      {fmt(analisis.proyeccionFinMes)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-400">Margen a meta</p>
                    <p className={`text-xl font-bold ${analisis.restanteMeta < 0 ? "text-red-400" : "text-emerald-300"}`}>
                      {fmt(analisis.restanteMeta)}
                    </p>
                  </div>
                </div>
                {/* Barra proyección vs meta */}
                <div className="mt-4">
                  <div className="h-3 bg-[#0a0a0f] rounded-full overflow-hidden relative">
                    <div className={`h-full rounded-full transition-all duration-1000 ${analisis.proyeccionFinMes > analisis.metaGlobal ? "bg-red-500" : "bg-emerald-500"}`}
                      style={{ width: `${Math.min((analisis.proyeccionFinMes / analisis.metaGlobal) * 100, 100)}%` }} />
                  </div>
                  <div className="flex justify-between text-xs text-gray-500 mt-1">
                    <span>$0</span>
                    <span>meta {fmt(analisis.metaGlobal)}</span>
                  </div>
                </div>
              </div>

              {/* Pagos recurrentes fijos */}
              <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-white font-semibold">📋 Pagos Recurrentes Fijos</h3>
                  <span className="text-sm text-gray-400">Total: <span className="text-white font-medium">{fmt(TOTAL_RECURRENTE)}</span></span>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {PAGOS_RECURRENTES.map((p) => (
                    <div key={p.nombre} className="flex items-center justify-between bg-[#0a0a0f] border border-[#16213e] rounded-lg p-3">
                      <span className="text-sm text-gray-300">{p.nombre}</span>
                      <span className="text-sm text-white font-medium">{fmt(p.monto)}</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-500 mt-3">
                  Estos pagos fijos consumen {((TOTAL_RECURRENTE / limites.global) * 100).toFixed(0)}% de tu meta. Margen para gasto variable: {fmt(limites.global - TOTAL_RECURRENTE)}.
                </p>
              </div>

              {/* Sugerencias de bypass */}
              <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                <h3 className="text-white font-semibold mb-2">🔍 Candidatos a Bypass (gastos atípicos)</h3>
                <p className="text-xs text-gray-500 mb-4">
                  Gastos grandes o esporádicos que quizás no aplican todos los meses. Márcalos para excluirlos del cálculo real.
                </p>
                <div className="space-y-2">
                  {analisis.sugeridosExcluir.length === 0 && (
                    <p className="text-sm text-gray-500">No hay gastos atípicos evidentes este periodo. 👍</p>
                  )}
                  {analisis.sugeridosExcluir.map((g) => {
                    const excluido = exclSet.has(g.id);
                    return (
                      <div key={g.id} className={`flex items-center gap-3 rounded-lg p-3 border transition ${excluido ? "bg-yellow-500/5 border-yellow-500/20" : "bg-[#0a0a0f] border-[#16213e]"}`}>
                        <input type="checkbox" checked={excluido} onChange={() => toggle(g.id)}
                          className="w-4 h-4 rounded accent-yellow-500 cursor-pointer" title="Excluir del cálculo real" />
                        <span className="inline-block px-2 py-1 rounded-full text-xs font-medium flex-shrink-0"
                          style={{ backgroundColor: `${COLORES_CATEGORIA[g.categoria] || "#636e72"}20`, color: COLORES_CATEGORIA[g.categoria] || "#636e72" }}>
                          {g.categoria}
                        </span>
                        <span className={`text-sm flex-1 truncate ${excluido ? "text-gray-500 line-through" : "text-white"}`}>{g.descripcion}</span>
                        <span className="text-xs text-gray-500">{g.cuenta}</span>
                        <span className={`text-sm font-medium whitespace-nowrap ${excluido ? "text-yellow-400" : "text-white"}`}>{fmt(g.total)}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
