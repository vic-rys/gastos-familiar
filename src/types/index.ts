export interface Gasto {
  id: string;
  descripcion: string;
  total: number;
  categoria: string;
  titular: string;
  cuenta: string;
  formaPago: string;
  fecha: string;
  destino: string;
  moneda: string;
  iva: number;
  tienda: string;
  facturado: boolean;
  notas: string;
  ticket: string;
}

export interface Periodo {
  id: string;
  databaseId: string;
  nombre: string;
  slug: string;
}

export interface Limites {
  global: number;
  buckets: {
    Amex: number;
    Nu: number;
  };
  porCategoria: Record<string, number>;
}

// Cuentas que componen cada bucket de la meta $50k
export const BUCKET_CUENTAS: Record<string, string[]> = {
  Amex: ['Amex'],
  Nu: ['Nu'],
};

export const COLORES_CATEGORIA: Record<string, string> = {
  'Alimentos': '#ff6b6b',
  'Transporte': '#4ecdc4',
  'Tecnología/Compras': '#45b7d1',
  'Salud': '#f38bac',
  'Educación/Hijos': '#a06cd5',
  'Servicios': '#ffd93d',
  'Vivienda': '#c4a35a',
  'Viajes': '#ff6348',
  'Suscripciones': '#95afc0',
  'Deuda': '#eb4d4b',
  'Otros': '#636e72',
};

// Categorías que suelen contener gastos atípicos / no recurrentes.
// Se usan como heurística para sugerir exclusiones ("bypass").
export const CATEGORIAS_ATIPICAS = ['Salud', 'Educación/Hijos', 'Viajes', 'Vivienda'];

// Umbral de monto para marcar un gasto como atípico sugerido a excluir.
export const UMBRAL_ATIPICO = 5000;
