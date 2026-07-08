"use client";
import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const result = await signIn("credentials", { username, password, redirect: false });
    if (result?.error) {
      setError("Usuario o contraseña incorrectos");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f]">
      <div className="w-full max-w-md mx-4">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">💸</h1>
          <h2 className="text-2xl font-semibold text-white">Gastos Familiares</h2>
          <p className="text-gray-400 mt-1">Inicia sesión para continuar</p>
        </div>
        <form onSubmit={handleSubmit} className="bg-[#1a1a2e] border border-[#16213e] rounded-2xl p-8 space-y-6">
          {error && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">{error}</div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Usuario</label>
            <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0f3460] focus:border-transparent transition"
              placeholder="victor o nubia" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">Contraseña</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 bg-[#0a0a0f] border border-[#16213e] rounded-lg text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#0f3460] focus:border-transparent transition"
              placeholder="••••••••" required />
          </div>
          <button type="submit" disabled={loading}
            className="w-full py-3 bg-gradient-to-r from-[#0f3460] to-[#1a5276] hover:from-[#1a5276] hover:to-[#0f3460] text-white font-medium rounded-lg transition-all duration-300 disabled:opacity-50">
            {loading ? "Entrando..." : "Iniciar Sesión"}
          </button>
        </form>
        <p className="text-center text-gray-600 text-xs mt-6">Dashboard de control de gastos familiares</p>
      </div>
    </div>
  );
}
