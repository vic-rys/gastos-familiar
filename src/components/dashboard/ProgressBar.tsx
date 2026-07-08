"use client";

interface Props { total: number; limite: number; }

export default function ProgressBar({ total, limite }: Props) {
  const pct = Math.min((total / limite) * 100, 100);
  const over = total > limite;
  const color = over ? "bg-red-500" : pct > 80 ? "bg-yellow-500" : "bg-emerald-500";
  return (
    <div className="w-full">
      <div className="flex justify-between text-xs mb-1">
        <span className="text-gray-400">${total.toLocaleString("es-MX", { minimumFractionDigits: 0 })}</span>
        <span className={over ? "text-red-400 font-bold" : "text-gray-400"}>
          {over ? `${((total / limite) * 100).toFixed(0)}%` : `${pct.toFixed(0)}%`} de ${limite.toLocaleString("es-MX")}
        </span>
      </div>
      <div className="h-2 bg-[#1a1a2e] rounded-full overflow-hidden">
        <div className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
