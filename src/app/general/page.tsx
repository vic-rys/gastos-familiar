"use client";
import { useState, useEffect } from "react";
import { usePeriodos } from "@/hooks/usePeriodos";
import { useLimites } from "@/hooks/useLimites";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from "recharts";
import type { Periodo } from "@/types";

interface PeriodoTotal {
  nombre: string;
  total: number;
  gastos: number;
}

export default function GeneralPage() {
  const { periodos } = usePeriodos();
  const { limites } = useLimites();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [data, setData] = useState<PeriodoTotal[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch all periods sequentially in one effect (avoids hooks-in-loop)
  useEffect(() => {
    if (periodos.length === 0) return;
    let cancelled = false;
    setLoading(true);
    (async () => {
      const results: PeriodoTotal[] = [];
      for (const p of periodos) {
        try {
          const res = await fetch(`/api/gastos?periodo=${p.slug}`);
          const json = await res.json();
          const gastos = json.gastos || [];
          const total = gastos.reduce((s: number, g: any) => s + g.total, 0);
          results.push({ nombre: p.nombre, total, gastos: gastos.length });
        } catch {
          results.push({ nombre: p.nombre, total: 0, gastos: 0 });
        }
      }
      if (!cancelled) {
        setData(results);
        setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [periodos]);

  const grandTotal = data.reduce((s, d) => s + d.total, 0);

  const Tip = ({ active, payload }: any) => {
    if (!active || !payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div className="bg-[#1a1a2e] border border-[#16213e] rounded-lg p-3 shadow-xl">
        <p className="text-white font-medium">{d.nombre}</p>
        <p className="text-gray-300 text-sm">Total: ${d.total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</p>
        <p className="text-gray-400 text-xs">{d.gastos} registros</p>
      </div>
    );
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <button className="lg:hidden fixed top-4 left-4 z-50 bg-[#1a1a2e] border border-[#16213e] p-2 rounded-lg text-white"
        onClick={() => setSidebarOpen(!sidebarOpen)}>{sidebarOpen ? "✕" : "☰"}</button>
      <div className={`fixed lg:static inset-y-0 left-0 z-40 transform transition-transform duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
        <Sidebar periodos={periodos} />
      </div>
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header totalGastado={grandTotal} limite={limites.global * Math.max(periodos.length, 1)} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">📊 Vista General</h1>
            <p className="text-sm text-gray-500 mt-1">Comparativa de todos los periodos registrados</p>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <div className="w-12 h-12 border-4 border-[#0f3460] border-t-transparent rounded-full animate-spin" />
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-[#0f3460] to-[#1a5276] rounded-xl p-5 border border-white/5">
                  <p className="text-xs text-gray-300 uppercase tracking-wider">Total Histórico</p>
                  <p className="text-3xl font-bold text-white mt-1">${grandTotal.toLocaleString("es-MX", { minimumFractionDigits: 0 })}</p>
                </div>
                <div className="bg-gradient-to-br from-[#1a3a5c] to-[#0f3460] rounded-xl p-5 border border-white/5">
                  <p className="text-xs text-gray-300 uppercase tracking-wider">Periodos</p>
                  <p className="text-3xl font-bold text-white mt-1">{periodos.length}</p>
                </div>
                <div className="bg-gradient-to-br from-[#4a1942] to-[#6b2557] rounded-xl p-5 border border-white/5">
                  <p className="text-xs text-gray-300 uppercase tracking-wider">Promedio por Periodo</p>
                  <p className="text-3xl font-bold text-white mt-1">
                    ${data.length > 0 ? (grandTotal / data.length).toLocaleString("es-MX", { minimumFractionDigits: 0 }) : "0"}
                  </p>
                </div>
              </div>

              <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                <h3 className="text-white font-semibold mb-4">📊 Total por Periodo</h3>
                <div className="h-[350px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={data} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#16213e" />
                      <XAxis dataKey="nombre" stroke="#4a5568" tick={{ fill: "#718096", fontSize: 12 }} />
                      <YAxis stroke="#4a5568" tick={{ fill: "#718096", fontSize: 12 }} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} />
                      <Tooltip content={<Tip />} />
                      <Bar dataKey="total" radius={[8, 8, 0, 0]}>
                        {data.map((_, i) => <Cell key={i} fill={i === data.length - 1 ? "#0f3460" : "#1a3a5c"} />)}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
                <h3 className="text-white font-semibold mb-4">📋 Resumen por Periodo</h3>
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[#16213e]">
                      <th className="text-left py-3 px-2 text-gray-400">Periodo</th>
                      <th className="text-right py-3 px-2 text-gray-400">Total</th>
                      <th className="text-right py-3 px-2 text-gray-400">Registros</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((d) => (
                      <tr key={d.nombre} className="border-b border-[#16213e]/50">
                        <td className="py-3 px-2 text-white">{d.nombre}</td>
                        <td className="py-3 px-2 text-right text-white font-medium">${d.total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}</td>
                        <td className="py-3 px-2 text-right text-gray-400">{d.gastos}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
