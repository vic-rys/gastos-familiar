"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Periodo } from "@/types";

export default function Sidebar({ periodos, currentSlug }: { periodos: Periodo[]; currentSlug?: string }) {
  const pathname = usePathname();
  const isActive = (slug: string) => {
    if (pathname === "/" && slug === periodos[periodos.length - 1]?.slug) return true;
    return pathname === `/mes/${slug}`;
  };

  return (
    <aside className="w-64 bg-[#0f0f1a] border-r border-[#16213e] h-full flex flex-col">
      <div className="p-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">💸</span>
          <span className="text-white font-bold text-lg">Gastos</span>
        </Link>
      </div>
      <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
        <p className="text-[10px] uppercase tracking-widest text-gray-600 px-3 mb-2">Periodos</p>
        {[...periodos].reverse().map((p) => (
          <Link key={p.id} href={`/mes/${p.slug}`}
            className={`block px-3 py-2.5 rounded-lg text-sm transition ${isActive(p.slug) ? "bg-[#0f3460] text-white font-medium" : "text-gray-400 hover:text-white hover:bg-[#16213e]"}`}>
            📅 {p.nombre}
          </Link>
        ))}
        <div className="border-t border-[#16213e] my-4" />
        <Link href="/analisis" className={`block px-3 py-2.5 rounded-lg text-sm transition ${pathname === "/analisis" ? "bg-[#0f3460] text-white font-medium" : "text-gray-400 hover:text-white hover:bg-[#16213e]"}`}>
          🧠 Análisis & Meta
        </Link>
        <Link href="/general" className={`block px-3 py-2.5 rounded-lg text-sm transition ${pathname === "/general" ? "bg-[#0f3460] text-white font-medium" : "text-gray-400 hover:text-white hover:bg-[#16213e]"}`}>
          📊 Vista General
        </Link>
        <Link href="/config" className={`block px-3 py-2.5 rounded-lg text-sm transition ${pathname === "/config" ? "bg-[#0f3460] text-white font-medium" : "text-gray-400 hover:text-white hover:bg-[#16213e]"}`}>
          ⚙️ Configuración
        </Link>
      </nav>
      <div className="p-4 border-t border-[#16213e]">
        <div className="flex items-center gap-2 text-xs text-gray-600">
          <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          Live — refresco 30s
        </div>
      </div>
    </aside>
  );
}
