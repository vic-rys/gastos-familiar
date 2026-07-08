"use client";
import { useState, useEffect } from "react";
import { usePeriodos } from "@/hooks/usePeriodos";
import { useLimites } from "@/hooks/useLimites";
import Sidebar from "@/components/layout/Sidebar";
import Header from "@/components/layout/Header";
import type { Limites } from "@/types";

const CATEGORIAS = [
  "Alimentos", "Transporte", "Tecnología/Compras", "Salud", "Educación/Hijos",
  "Servicios", "Vivienda", "Viajes", "Suscripciones", "Deuda", "Otros",
];

export default function ConfigPage() {
  const { periodos } = usePeriodos();
  const { limites, updateLimites } = useLimites();
  const [global, setGlobal] = useState(50000);
  const [amex, setAmex] = useState(30000);
  const [nu, setNu] = useState(20000);
  const [porCat, setPorCat] = useState<Record<string, number>>({});
  const [saved, setSaved] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setGlobal(limites.global);
    setAmex(limites.buckets?.Amex ?? 30000);
    setNu(limites.buckets?.Nu ?? 20000);
    setPorCat(limites.porCategoria || {});
  }, [limites]);

  const bucketsSum = amex + nu;
  const mismatch = bucketsSum !== global;

  const handleSave = async () => {
    const payload: Limites = { global, buckets: { Amex: amex, Nu: nu }, porCategoria: porCat };
    await updateLimites(payload);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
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
        <Header totalGastado={0} limite={global} />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6 space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-white">⚙️ Configuración</h1>
            <p className="text-sm text-gray-500 mt-1">Establece la meta mensual y su distribución por cuenta</p>
          </div>

          {saved && (
            <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-lg text-sm">
              ✅ Configuración guardada correctamente
            </div>
          )}

          {/* Meta global */}
          <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-6">
            <h3 className="text-white font-semibold mb-4">💰 Meta Global Mensual</h3>
            <div className="flex items-center gap-4">
              <span className="text-gray-400">$</span>
              <input type="number" value={global} onChange={(e) => setGlobal(Number(e.target.value))}
                className="w-48 px-4 py-3 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white text-lg font-medium focus:outline-none focus:ring-2 focus:ring-[#0f3460]" />
              <span className="text-gray-500">MXN</span>
            </div>
          </div>

          {/* Buckets */}
          <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-6">
            <h3 className="text-white font-semibold mb-1">🎯 Distribución por Cuenta (Buckets)</h3>
            <p className="text-xs text-gray-500 mb-4">Cómo se reparte la meta entre tus cuentas de gasto</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-300 mb-2">💳 American Express</label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">$</span>
                  <input type="number" value={amex} onChange={(e) => setAmex(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#0f3460]" />
                </div>
              </div>
              <div>
                <label className="block text-sm text-gray-300 mb-2">🟣 Nu · "Restante de mes"</label>
                <div className="flex items-center gap-2">
                  <span className="text-gray-500">$</span>
                  <input type="number" value={nu} onChange={(e) => setNu(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white focus:outline-none focus:ring-1 focus:ring-[#0f3460]" />
                </div>
              </div>
            </div>
            <div className={`mt-3 text-sm ${mismatch ? "text-yellow-400" : "text-emerald-400"}`}>
              {mismatch
                ? `⚠️ La suma de buckets ($${bucketsSum.toLocaleString("es-MX")}) no coincide con la meta global ($${global.toLocaleString("es-MX")}).`
                : `✅ Buckets suman exactamente la meta global.`}
            </div>
          </div>

          {/* Límites por categoría */}
          <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-6">
            <h3 className="text-white font-semibold mb-4">📂 Límites por Categoría (opcional)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CATEGORIAS.map((cat) => (
                <div key={cat} className="flex items-center gap-3">
                  <label className="text-sm text-gray-300 w-40 truncate" title={cat}>{cat}</label>
                  <div className="flex items-center gap-2 flex-1">
                    <span className="text-gray-500 text-sm">$</span>
                    <input type="number" value={porCat[cat] || 0}
                      onChange={(e) => setPorCat({ ...porCat, [cat]: Number(e.target.value) })}
                      className="w-full px-3 py-2 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white text-sm focus:outline-none focus:ring-1 focus:ring-[#0f3460]" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <button onClick={handleSave}
            className="px-6 py-3 bg-gradient-to-r from-[#0f3460] to-[#1a5276] hover:from-[#1a5276] hover:to-[#0f3460] text-white font-medium rounded-lg transition-all duration-300">
            💾 Guardar Configuración
          </button>
        </main>
      </div>
    </div>
  );
}
