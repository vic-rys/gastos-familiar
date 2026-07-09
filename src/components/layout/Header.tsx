"use client";
import { signOut, useSession } from "next-auth/react";
import ProgressBar from "@/components/dashboard/ProgressBar";
import packageJson from "../../../package.json";

export default function Header({ totalGastado, limite }: { totalGastado: number; limite: number }) {
  const { data: session } = useSession();
  return (
    <header className="bg-[#0f0f1a] border-b border-[#16213e] px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex-1 max-w-md">
          <ProgressBar total={totalGastado} limite={limite} />
        </div>
        <div className="flex items-center gap-4 ml-6">
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600 font-mono hidden md:inline">v{packageJson.version}</span>
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse ml-2" />
            <span className="text-xs text-gray-500 hidden sm:inline">Live</span>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0f3460] to-[#1a5276] flex items-center justify-center text-white text-sm font-bold">
              {session?.user?.name?.[0] || "?"}
            </div>
            <p className="text-sm text-white font-medium hidden sm:block">{session?.user?.name}</p>
            <button onClick={() => signOut({ callbackUrl: "/login" })}
              className="text-xs text-gray-500 hover:text-red-400 transition ml-2" title="Cerrar sesión">
              Salir
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
