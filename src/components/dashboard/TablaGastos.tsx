"use client";
import { useState, useMemo, useEffect } from "react";
import type { Gasto } from "@/types";
import { COLORES_CATEGORIA } from "@/types";

interface Props {
  gastos: Gasto[];
  excluidos?: string[];
  onToggle?: (id: string) => void;
  onUpdateProperties?: (ids: string[], updates: { cuenta?: string, categoria?: string, titular?: string }) => Promise<void>;
}

const normalizeStr = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export default function TablaGastos({ gastos, excluidos = [], onToggle, onUpdateProperties }: Props) {
  const [search, setSearch] = useState("");
  const [sortField, setSortField] = useState<"fecha" | "total" | "categoria" | "titular" | "cuenta" | "tienda">("fecha");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [updatingIds, setUpdatingIds] = useState<Set<string>>(new Set());

  const exclSet = new Set(excluidos);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedIds(new Set());
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const cuentasUnicas = useMemo(() => {
    const cuentas = new Set(gastos.map(g => g.cuenta).filter(c => c && c !== "Sin asignar"));
    return Array.from(cuentas).sort();
  }, [gastos]);

  const categoriasUnicas = useMemo(() => {
    const categorias = new Set(gastos.map(g => g.categoria).filter(c => c && c !== "Sin categoría"));
    return Array.from(categorias).sort();
  }, [gastos]);

  const titularesUnicos = useMemo(() => {
    const titulares = new Set(gastos.map(g => g.titular).filter(c => c && c !== "Sin asignar"));
    return Array.from(titulares).sort();
  }, [gastos]);

  const searchNormalized = normalizeStr(search);
  const filtered = gastos.filter((g) =>
    normalizeStr(g.descripcion).includes(searchNormalized) ||
    normalizeStr(g.categoria).includes(searchNormalized) ||
    normalizeStr(g.titular).includes(searchNormalized) ||
    normalizeStr(g.cuenta).includes(searchNormalized) ||
    normalizeStr(g.tienda || "").includes(searchNormalized) ||
    normalizeStr(g.notas || "").includes(searchNormalized)
  );

  const visible = [...filtered].sort((a, b) => {
    const m = sortDir === "asc" ? 1 : -1;
    if (sortField === "total") return (a.total - b.total) * m;
    if (sortField === "categoria") return a.categoria.localeCompare(b.categoria) * m;
    if (sortField === "titular") return a.titular.localeCompare(b.titular) * m;
    if (sortField === "cuenta") return a.cuenta.localeCompare(b.cuenta) * m;
    if (sortField === "tienda") return (a.tienda || "").localeCompare(b.tienda || "") * m;
    return a.fecha.localeCompare(b.fecha) * m;
  });

  const totalMontoMostrado = filtered.reduce((acc, g) => acc + (exclSet.has(g.id) ? 0 : g.total), 0);
  
  const totalSeleccionado = Array.from(selectedIds).reduce((acc, id) => {
    const g = visible.find(x => x.id === id);
    if (g && !exclSet.has(id)) return acc + g.total;
    return acc;
  }, 0);

  const toggleSort = (f: typeof sortField) => {
    if (sortField === f) setSortDir(sortDir === "asc" ? "desc" : "asc");
    else { setSortField(f); setSortDir("desc"); }
  };

  const handlePropertyChange = async (ids: string[], updates: { cuenta?: string, categoria?: string, titular?: string }) => {
    if (!onUpdateProperties) return;
    setUpdatingIds(new Set([...updatingIds, ...ids]));
    await onUpdateProperties(ids, updates);
    setUpdatingIds(prev => {
      const next = new Set(prev);
      ids.forEach(id => next.delete(id));
      return next;
    });
    if (ids.length > 1) {
      setSelectedIds(new Set()); // clear selection after bulk update
    }
  };

  const toggleSelection = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  const toggleSelectAll = () => {
    if (selectedIds.size === visible.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(visible.map(g => g.id)));
  };

  return (
    <div className="bg-[#1a1a2e] border border-[#16213e] rounded-xl p-5">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-white font-semibold flex items-center gap-2 flex-wrap">
            📋 Detalle de Gastos
            <span className="text-base px-3 py-1 bg-[#0f3460] rounded-full text-blue-200">
              {search ? "Total encontrados:" : "Total listado:"} ${totalMontoMostrado.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
            </span>
            {search && visible.length > 0 && (
              <button 
                onClick={toggleSelectAll} 
                className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-full hover:bg-blue-500 transition font-medium shadow-sm"
              >
                {selectedIds.size === visible.length ? "Deseleccionar encontrados" : `Seleccionar los ${visible.length} encontrados`}
              </button>
            )}
          </h3>
          {onToggle && (
            <p className="text-xs text-gray-500 mt-1">
              Desmarca un gasto para <span className="text-yellow-400">excluirlo</span> del cálculo real (bypass)
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
          {selectedIds.size > 0 && (
            <div className="flex items-center gap-3 bg-[#0f3460]/30 px-3 py-1.5 rounded-lg border border-[#0f3460]">
              <span className="text-sm font-bold bg-red-600 text-white px-2 py-0.5 rounded shadow whitespace-nowrap">
                Total selec: ${totalSeleccionado.toLocaleString("es-MX", { minimumFractionDigits: 2 })}
              </span>
              <span className="text-xs text-blue-200 font-medium whitespace-nowrap">{selectedIds.size} gastos</span>
              
              {onUpdateProperties && (
                <>
                  <select 
                    value=""
                    onChange={(e) => {
                      if (e.target.value) handlePropertyChange(Array.from(selectedIds), { cuenta: e.target.value });
                    }}
                    className="bg-[#0a0a0f] border border-[#16213e] rounded text-gray-400 text-xs focus:ring-0 focus:outline-none cursor-pointer py-1 px-2 max-w-[100px]"
                  >
                    <option value="">Cuenta...</option>
                    <option value="Sin asignar">Sin asignar</option>
                    {cuentasUnicas.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>

                  <select 
                    value=""
                    onChange={(e) => {
                      if (e.target.value) handlePropertyChange(Array.from(selectedIds), { categoria: e.target.value });
                    }}
                    className="bg-[#0a0a0f] border border-[#16213e] rounded text-gray-400 text-xs focus:ring-0 focus:outline-none cursor-pointer py-1 px-2 max-w-[100px]"
                  >
                    <option value="">Categoría...</option>
                    <option value="Sin categoría">Sin categoría</option>
                    {categoriasUnicas.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>

                  <select 
                    value=""
                    onChange={(e) => {
                      if (e.target.value) handlePropertyChange(Array.from(selectedIds), { titular: e.target.value });
                    }}
                    className="bg-[#0a0a0f] border border-[#16213e] rounded text-gray-400 text-xs focus:ring-0 focus:outline-none cursor-pointer py-1 px-2 max-w-[100px]"
                  >
                    <option value="">Titular...</option>
                    <option value="Sin asignar">Sin asignar</option>
                    {titularesUnicos.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </>
              )}
              
              <button 
                onClick={() => setSelectedIds(new Set())}
                className="text-xs text-gray-400 hover:text-white underline ml-1"
                title="Deseleccionar todos (Escape)"
              >
                Deseleccionar
              </button>
            </div>
          )}
          <input type="text" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar..." className="w-full sm:w-64 px-3 py-2 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-1 focus:ring-[#0f3460]" />
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#16213e]">
              <th className="text-center py-3 px-2 w-10">
                <input type="checkbox" checked={visible.length > 0 && selectedIds.size === visible.length} onChange={toggleSelectAll}
                  className="w-4 h-4 rounded border-[#16213e] bg-[#0a0a0f] accent-blue-500 cursor-pointer" title="Seleccionar todos" />
              </th>
              {onToggle && <th className="text-center py-3 px-2 text-gray-400 font-medium w-10">✓</th>}
              <th className="text-left py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white select-none whitespace-nowrap" onClick={() => toggleSort("fecha")}>
                Fecha {sortField === "fecha" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium">Descripción</th>
              <th className="text-right py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white select-none whitespace-nowrap" onClick={() => toggleSort("total")}>
                Total {sortField === "total" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white hidden md:table-cell select-none whitespace-nowrap" onClick={() => toggleSort("categoria")}>
                Categoría {sortField === "categoria" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white hidden lg:table-cell select-none whitespace-nowrap" onClick={() => toggleSort("titular")}>
                Titular {sortField === "titular" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white hidden xl:table-cell select-none whitespace-nowrap" onClick={() => toggleSort("cuenta")}>
                Cuenta {sortField === "cuenta" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium cursor-pointer hover:text-white hidden xl:table-cell select-none whitespace-nowrap" onClick={() => toggleSort("tienda")}>
                Tienda {sortField === "tienda" ? (sortDir === "asc" ? "↑" : "↓") : "↕"}
              </th>
              <th className="text-left py-3 px-2 text-gray-400 font-medium hidden 2xl:table-cell">Comentarios</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((g) => {
              const excluido = exclSet.has(g.id);
              const isUpdating = updatingIds.has(g.id);
              const isSelected = selectedIds.has(g.id);
              return (
                <tr key={g.id} onClick={() => toggleSelection(g.id)} className={`border-b border-[#16213e]/50 transition ${isSelected ? "bg-[#0f3460]/20" : "hover:bg-[#16213e]/30"} ${excluido ? "opacity-40" : ""} ${isUpdating ? "opacity-50 pointer-events-none" : "cursor-pointer"}`}>
                  <td className="py-3 px-2 text-center" onClick={(e) => e.stopPropagation()}>
                    <input type="checkbox" checked={isSelected} onChange={() => toggleSelection(g.id)}
                      className="w-4 h-4 rounded border-[#16213e] bg-[#0a0a0f] accent-blue-500 cursor-pointer" />
                  </td>
                  {onToggle && (
                    <td className="py-3 px-2 text-center" onClick={(e) => e.stopPropagation()}>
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
                  <td className="py-3 px-2 hidden md:table-cell" onClick={(e) => e.stopPropagation()}>
                    {onUpdateProperties ? (
                      <div className="inline-block px-2 py-1 rounded-full text-xs font-medium" style={{ backgroundColor: `${COLORES_CATEGORIA[g.categoria] || "#636e72"}20` }}>
                        <select 
                          value={g.categoria} 
                          onChange={(e) => {
                            const ids = isSelected ? Array.from(selectedIds) : [g.id];
                            handlePropertyChange(ids, { categoria: e.target.value });
                          }}
                          className="bg-transparent border-none p-0 focus:ring-0 focus:outline-none cursor-pointer hover:opacity-80"
                          style={{ color: COLORES_CATEGORIA[g.categoria] || "#636e72" }}
                        >
                          {g.categoria !== "Sin categoría" && !categoriasUnicas.includes(g.categoria) && (
                            <option value={g.categoria} className="bg-[#1a1a2e]">{g.categoria}</option>
                          )}
                          <option value="Sin categoría" className="bg-[#1a1a2e]">Sin categoría</option>
                          {categoriasUnicas.map(c => (
                            <option key={c} value={c} className="bg-[#1a1a2e]">{c}</option>
                          ))}
                        </select>
                      </div>
                    ) : (
                      <span className="inline-block px-2 py-1 rounded-full text-xs font-medium"
                        style={{ backgroundColor: `${COLORES_CATEGORIA[g.categoria] || "#636e72"}20`, color: COLORES_CATEGORIA[g.categoria] || "#636e72" }}>
                        {g.categoria}
                      </span>
                    )}
                  </td>
                  <td className="py-3 px-2 text-gray-400 hidden lg:table-cell" onClick={(e) => e.stopPropagation()}>
                    {onUpdateProperties ? (
                      <select 
                        value={g.titular} 
                        onChange={(e) => {
                          const ids = isSelected ? Array.from(selectedIds) : [g.id];
                          handlePropertyChange(ids, { titular: e.target.value });
                        }}
                        className="bg-transparent border-none text-gray-400 text-sm focus:ring-0 focus:outline-none cursor-pointer hover:text-white p-0"
                      >
                        {g.titular !== "Sin asignar" && !titularesUnicos.includes(g.titular) && (
                          <option value={g.titular} className="bg-[#1a1a2e]">{g.titular}</option>
                        )}
                        <option value="Sin asignar" className="bg-[#1a1a2e]">Sin asignar</option>
                        {titularesUnicos.map(c => (
                          <option key={c} value={c} className="bg-[#1a1a2e]">{c}</option>
                        ))}
                      </select>
                    ) : (
                      g.titular
                    )}
                  </td>
                  <td className="py-3 px-2 text-gray-500 hidden xl:table-cell" onClick={(e) => e.stopPropagation()}>
                    {onUpdateProperties ? (
                      <select 
                        value={g.cuenta} 
                        onChange={(e) => {
                          const ids = isSelected ? Array.from(selectedIds) : [g.id];
                          handlePropertyChange(ids, { cuenta: e.target.value });
                        }}
                        className="bg-transparent border-none text-gray-400 text-sm focus:ring-0 focus:outline-none cursor-pointer hover:text-white p-0"
                      >
                        {g.cuenta !== "Sin asignar" && !cuentasUnicas.includes(g.cuenta) && (
                          <option value={g.cuenta} className="bg-[#1a1a2e]">{g.cuenta}</option>
                        )}
                        <option value="Sin asignar" className="bg-[#1a1a2e]">Sin asignar</option>
                        {cuentasUnicas.map(c => (
                          <option key={c} value={c} className="bg-[#1a1a2e]">{c}</option>
                        ))}
                      </select>
                    ) : (
                      g.cuenta
                    )}
                  </td>
                  <td className="py-3 px-2 text-gray-400 hidden xl:table-cell max-w-[120px] truncate" title={g.tienda}>{g.tienda}</td>
                  <td className="py-3 px-2 text-gray-500 hidden 2xl:table-cell text-xs max-w-[150px] truncate" title={g.notas}>{g.notas}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between mt-4">
        <p className="text-xs text-gray-500">{filtered.length} resultados listados</p>
      </div>
    </div>
  );
}
