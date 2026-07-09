"use client";
import { useState, useMemo } from "react";
import { useGastos } from "@/hooks/useGastos";
import { usePeriodos } from "@/hooks/usePeriodos";
import { useLimites } from "@/hooks/useLimites";
import { useExclusiones } from "@/hooks/useExclusiones";
import { analizarGastos } from "@/lib/analisis";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import KPICards from "@/components/dashboard/KPICards";
import AlertaBanner from "@/components/dashboard/AlertaBanner";
import BucketsResumen from "@/components/dashboard/BucketsResumen";
import GastoAcumulado from "@/components/dashboard/GastoAcumulado";
import CategoriaDonut from "@/components/dashboard/CategoriaDonut";
import GastoPorDia from "@/components/dashboard/GastoPorDia";
import TablaGastos from "@/components/dashboard/TablaGastos";

export default function DashboardView({ periodoSlug }: { periodoSlug?: string }) {
  const { gastos, periodo, isLoading, mutate } = useGastos(periodoSlug);
  const { periodos } = usePeriodos();
  const { limites } = useLimites();
  const effectiveSlug = periodoSlug || periodo?.slug;
  const { excluidos, toggle } = useExclusiones(effectiveSlug);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const analisis = useMemo(
    () => analizarGastos(gastos, limites, excluidos),
    [gastos, limites, excluidos]
  );

  // Gastos activos (no excluidos) para las gráficas
  const gastosActivos = useMemo(() => {
    const s = new Set(excluidos);
    return gastos.filter((g) => !s.has(g.id));
  }, [gastos, excluidos]);

  if (isLoading) {
    return (
      <div className="flex h-screen">
        <div className="hidden lg:block"><Sidebar periodos={periodos} currentSlug={periodoSlug} /></div>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-[#0f3460] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-gray-400">Cargando gastos desde Notion...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <button className="lg:hidden fixed top-4 left-4 z-50 bg-[#1a1a2e] border border-[#16213e] p-2 rounded-lg text-white"
        onClick={() => setSidebarOpen(!sidebarOpen)}>
        {sidebarOpen ? "✕" : "☰"}
      </button>
      <div className={`fixed lg:static inset-y-0 left-0 z-40 transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <Sidebar periodos={periodos} currentSlug={effectiveSlug} />
      </div>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header totalGastado={analisis.totalNeto} limite={limites.global} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">💸 {periodo?.nombre || "Dashboard"}</h1>
            <p className="text-sm text-gray-500 mt-1">
              {gastos.length} gastos · {excluidos.length} excluidos · Actualización cada 30s
            </p>
          </div>
          <AlertaBanner analisis={analisis} />
          <KPICards analisis={analisis} totalExcluido={analisis.totalExcluido} />
          <BucketsResumen buckets={analisis.buckets} totalNeto={analisis.totalNeto} metaGlobal={analisis.metaGlobal} />
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <div className="xl:col-span-2"><GastoAcumulado gastos={gastosActivos} limites={limites} /></div>
            <div><CategoriaDonut gastos={gastosActivos} /></div>
          </div>
          <GastoPorDia gastos={gastosActivos} />
          <TablaGastos 
            gastos={gastos} 
            excluidos={excluidos} 
            onToggle={toggle} 
            onUpdateProperties={async (ids, updates) => {
              await fetch('/api/gastos', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ids, ...updates })
              });
              mutate();
            }}
          />
        </main>
      </div>
    </div>
  );
}
