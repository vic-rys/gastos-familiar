"use client";
import { useState } from "react";
import type { Gasto } from "@/types";
import { COLORES_CATEGORIA } from "@/types";

interface Props {
  gastos: Gasto[];
  excluidos?: string[];
  onToggle?: (id: string) => void;
}

export default function TablaGastos({ gastos, excluidos = [], onToggle }: Props) {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<"fecha" | "total">("fecha");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);
  const perPage = 15;
  const exclSet = new Set(excluidos);

  const filtered = gastos.filter((g) =>
    g.descripcion.toLowerCase().includes(search.toLowerCase()) ||
    g.categoria.toLowerCase().includes(search.toLowerCase()) ||
    g.titular.toLowerCase().includes(search.toLowerCase())
  );
  const sorted = [...filtered].sort((a, b) => {
    const m = sortDir === "asc" ? 1 : -1;
    return sortField === "total" ? (a.total - b.total) * m : a.fecha.localeCompare(b.fecha) * m;
  });
  const totalPages = Math.ceil(sorted.length / perPage);
  const visible = sorted.slice(page * perPage, (page + 1) * perPage);

  const toggleSort = (f: "fecha" | "total") => {
    if (sortField === f) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(f); setSortDir("desc"); }
  };

  return (
    <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-white font-semibold">📋 Detalle de Gastos</h3>
          {onToggle && (
            <p className="text-xs text-gray-500 mt-1">
              Desmarca un gasto para <span className="text-yellow-400">excluirlo</span> del cálculo real (bypass)
            </p>
          )}
        </div>
        <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          placeholder="Buscar..." className="w-full sm:w-64 px-3 py-2 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#0f3460]" />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#16213e]">
              {onToggle && <th className="text-center py-3 px-2 text-gray-400 font-medium w-10">✓</th>}
              <th className="text-left py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white" onClick={() => toggleSort("fecha")}>
                Fecha {sortField === "fecha" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium">Descripción</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white" onClick={() => toggleSort("total")}>
                Total {sortField === "total" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium hidden md:table-cell">Categoría</th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium hidden lg:table-cell">Titular</th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium hidden xl:table-cell">Cuenta</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((g) => {
              const excluido = exclSet.has(g.id);
              return (
                <tr key={g.id} className={`border-b border-[#16213e]/50 transition ${excluido ? "opacity-40" : "hover:bg-[#16213e]/30"}`}>
                  {onToggle && (
                    <td className="py-3 px-2 text-center">
                      <input type="checkbox" checked={!excluido} onChange={() => onToggle(g.id)}
                        className="w-4 h-4 rounded border-[#16213e] bg-[#0a0a0f] accent-[#0f3460] cursor-pointer" title={excluido ? "Excluido del cálculo" : "Incluido"} />
                    </td>
                  )}
                  <td className="py-3 px-2 text-gray-300 whitespace-nowrap">
                    {g.fecha ? new Date(g.fecha + "T12:00:00").toLocaleDateString("es-MX", { day: "numeric", month: "short" }) : "—"}
                  </td>
                  <td className={`py-3 px-2 max-w-[200px] truncate ${excluido ? "line-through text-gray-500" : "text-white"}`} title={g.descripcion}>{g.descripcion}</td>
                  <td className={`py-3 px-2 text-right font-medium whitespace-nowrap ${excluido ? "text-gray-500 line-through" : "text-white"}`}>
                    ${g.total.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3 px-2 hidden md:table-cell">
                    <span className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                      style={{ backgroundColor: `${COLORES_CATEGORIA[g.categoria] || "#636e72"}20`, color: COLORES_CATEGORIA[g.categoria] || "#636e72" }}>
                      {g.categoria}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-gray-400 hidden lg:table-cell">{g.titular}</td>
                  <td className="py-3 px-2 text-gray-500 hidden xl:table-cell">{g.cuenta}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-between mt-4">
          <p className="text-xs text-gray-500">{filtered.length} resultados</p>
          <div className="flex gap-2">
            <button onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}
              className="px-3 py-1 text-xs bg-[#0a0a0f] border border-[#16213e] rounded text-gray-400 disabled:opacity-30 hover:text-white">← Anterior</button>
            <span className="text-xs text-gray-500 self-center">{page + 1} / {totalPages}</span>
            <button onClick={() => setPage(Math.min(totalPages - 1, page + 1))} disabled={page >= totalPages - 1}
              className="px-3 py-1 text-xs bg-[#0a0a0f] border border-[#16213e] rounded text-gray-400 disabled:opacity-30 hover:text-white">Siguiente →</button>
          </div>
        </div>
      )}
    </div>
  );
}
