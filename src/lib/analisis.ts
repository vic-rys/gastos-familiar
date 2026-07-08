import type { Gasto, Limites } from '@/types';
import { CATEGORIAS_ATIPICAS, UMBRAL_ATIPICO } from '@/types';

export interface BucketAnalisis {
  nombre: string;
  gastado: number;
  limite: number;
  restante: number;
  porcentaje: number;
  estado: 'ok' | 'warning' | 'over';
}

export interface AnalisisFinanciero {
  totalBruto: number;          // todos los gastos
  totalNeto: number;           // excluyendo los "bypass"
  totalExcluido: number;       // suma de los excluidos
  buckets: BucketAnalisis[];
  metaGlobal: number;
  restanteMeta: number;
  porcentajeMeta: number;
  proyeccionFinMes: number;    // extrapolación lineal a fin de mes
  diasTranscurridos: number;
  diasMes: number;
  promedioDiario: number;
  sugeridosExcluir: Gasto[];   // gastos atípicos sugeridos para bypass
  gastoRecurrenteEstimado: number;
  gastoVariable: number;
}

// Estimación de pagos recurrentes fijos del mes (de la página Notion "Pagos Mensuales Recurrentes")
export const PAGOS_RECURRENTES = [
  { nombre: 'Renta', monto: 12400 },
  { nombre: 'Mantenimiento', monto: 2860 },
  { nombre: 'Ulises impuestos', monto: 2000 },
  { nombre: 'Natación', monto: 1470 },
  { nombre: 'Terreno', monto: 1200 },
  { nombre: 'Fucho (efectivo)', monto: 1100 },
];

export const TOTAL_RECURRENTE = PAGOS_RECURRENTES.reduce((s, p) => s + p.monto, 0);

function estadoBucket(pct: number): 'ok' | 'warning' | 'over' {
  if (pct >= 100) return 'over';
  if (pct >= 80) return 'warning';
  return 'ok';
}

function cuentaEnBucket(cuenta: string, bucketNombre: string): boolean {
  // Amex agrupa "Amex" y variantes; Nu agrupa "Nu"
  const c = cuenta.toLowerCase();
  if (bucketNombre === 'Amex') return c.includes('amex') || c.includes('american');
  if (bucketNombre === 'Nu') return c.includes('nu');
  return false;
}

export function analizarGastos(
  gastos: Gasto[],
  limites: Limites,
  excluidos: string[] = [],
  fechaRef?: Date
): AnalisisFinanciero {
  const excluidosSet = new Set(excluidos);
  const activos = gastos.filter((g) => !excluidosSet.has(g.id));

  const totalBruto = gastos.reduce((s, g) => s + g.total, 0);
  const totalNeto = activos.reduce((s, g) => s + g.total, 0);
  const totalExcluido = totalBruto - totalNeto;

  // Buckets (solo cuentan gastos activos = neto)
  const buckets: BucketAnalisis[] = Object.entries(limites.buckets).map(([nombre, limite]) => {
    const gastado = activos
      .filter((g) => cuentaEnBucket(g.cuenta, nombre))
      .reduce((s, g) => s + g.total, 0);
    const pct = limite > 0 ? (gastado / limite) * 100 : 0;
    return {
      nombre,
      gastado,
      limite,
      restante: limite - gastado,
      porcentaje: pct,
      estado: estadoBucket(pct),
    };
  });

  const metaGlobal = limites.global;
  const restanteMeta = metaGlobal - totalNeto;
  const porcentajeMeta = metaGlobal > 0 ? (totalNeto / metaGlobal) * 100 : 0;

  // Proyección temporal
  const ref = fechaRef || new Date();
  const diasMes = new Date(ref.getFullYear(), ref.getMonth() + 1, 0).getDate();

  // Días transcurridos: usar la fecha máxima de gasto o el día actual del mes
  const fechasValidas = activos.map((g) => g.fecha).filter(Boolean).sort();
  let diasTranscurridos = ref.getDate();
  if (fechasValidas.length > 0) {
    const ultima = fechasValidas[fechasValidas.length - 1];
    const dia = parseInt(ultima.split('-')[2]);
    if (!isNaN(dia)) diasTranscurridos = Math.max(dia, 1);
  }
  diasTranscurridos = Math.min(diasTranscurridos, diasMes);

  const promedioDiario = diasTranscurridos > 0 ? totalNeto / diasTranscurridos : 0;
  const proyeccionFinMes = promedioDiario * diasMes;

  // Sugerencias de exclusión: gastos grandes o de categorías atípicas, aún no excluidos
  const sugeridosExcluir = activos
    .filter(
      (g) =>
        g.total >= UMBRAL_ATIPICO ||
        (CATEGORIAS_ATIPICAS.includes(g.categoria) && g.total >= 2000)
    )
    .sort((a, b) => b.total - a.total)
    .slice(0, 8);

  // Estimación recurrente vs variable
  const gastoRecurrenteEstimado = TOTAL_RECURRENTE;
  const gastoVariable = Math.max(totalNeto - 0, 0);

  return {
    totalBruto,
    totalNeto,
    totalExcluido,
    buckets,
    metaGlobal,
    restanteMeta,
    porcentajeMeta,
    proyeccionFinMes,
    diasTranscurridos,
    diasMes,
    promedioDiario,
    sugeridosExcluir,
    gastoRecurrenteEstimado,
    gastoVariable,
  };
}

// Genera recomendaciones textuales basadas en el análisis
export function generarRecomendaciones(a: AnalisisFinanciero): string[] {
  const recs: string[] = [];

  if (a.porcentajeMeta >= 100) {
    recs.push(`🚨 Ya superaste la meta de $${a.metaGlobal.toLocaleString('es-MX')}. Excedente de $${Math.abs(a.restanteMeta).toLocaleString('es-MX')}. Revisa gastos atípicos y considera excluir los no recurrentes.`);
  } else if (a.porcentajeMeta >= 80) {
    recs.push(`⚠️ Vas al ${a.porcentajeMeta.toFixed(0)}% de la meta. Te quedan $${a.restanteMeta.toLocaleString('es-MX')} para el resto del mes.`);
  } else {
    recs.push(`✅ Vas al ${a.porcentajeMeta.toFixed(0)}% de la meta. Margen disponible: $${a.restanteMeta.toLocaleString('es-MX')}.`);
  }

  // Proyección
  if (a.proyeccionFinMes > a.metaGlobal) {
    const exceso = a.proyeccionFinMes - a.metaGlobal;
    recs.push(`📈 Al ritmo actual ($${a.promedioDiario.toLocaleString('es-MX', { maximumFractionDigits: 0 })}/día) proyectas cerrar en $${a.proyeccionFinMes.toLocaleString('es-MX', { maximumFractionDigits: 0 })} — $${exceso.toLocaleString('es-MX', { maximumFractionDigits: 0 })} sobre la meta. Baja el gasto diario.`);
    const diasRestantes = a.diasMes - a.diasTranscurridos;
    if (diasRestantes > 0) {
      const maxDiario = a.restanteMeta / diasRestantes;
      recs.push(`🎯 Para no rebasar la meta, limita el gasto a $${maxDiario.toLocaleString('es-MX', { maximumFractionDigits: 0 })}/día durante los ${diasRestantes} días restantes.`);
    }
  } else {
    recs.push(`📈 Proyección a fin de mes: $${a.proyeccionFinMes.toLocaleString('es-MX', { maximumFractionDigits: 0 })} — dentro de la meta. 👍`);
  }

  // Buckets
  a.buckets.forEach((b) => {
    if (b.estado === 'over') {
      recs.push(`🔴 Bucket ${b.nombre}: excedido por $${Math.abs(b.restante).toLocaleString('es-MX')} (límite $${b.limite.toLocaleString('es-MX')}).`);
    } else if (b.estado === 'warning') {
      recs.push(`🟡 Bucket ${b.nombre}: ${b.porcentaje.toFixed(0)}% usado, quedan $${b.restante.toLocaleString('es-MX')}.`);
    }
  });

  if (a.totalExcluido > 0) {
    recs.push(`🔍 Excluiste $${a.totalExcluido.toLocaleString('es-MX')} en gastos atípicos. Tu gasto "real" recurrente es $${a.totalNeto.toLocaleString('es-MX')}.`);
  }

  return recs;
}
