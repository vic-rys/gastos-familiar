import fs from 'fs';
import path from 'path';
import type { Limites } from '@/types';

const LIMITES_FILE = path.join(process.cwd(), 'data', 'limites.json');

const DEFAULT_LIMITES: Limites = {
  global: 50000,
  buckets: { Amex: 30000, Nu: 20000 },
  porCategoria: {
    'Alimentos': 12000, 'Transporte': 3000, 'Tecnología/Compras': 5000,
    'Salud': 5000, 'Educación/Hijos': 10000, 'Servicios': 8000,
    'Vivienda': 5000, 'Viajes': 5000, 'Suscripciones': 2000,
    'Deuda': 5000, 'Otros': 3000,
  },
};

export function getLimites(): Limites {
  try {
    if (fs.existsSync(LIMITES_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(LIMITES_FILE, 'utf-8'));
      // Merge con defaults para robustez ante archivos viejos
      return {
        global: parsed.global ?? DEFAULT_LIMITES.global,
        buckets: { ...DEFAULT_LIMITES.buckets, ...(parsed.buckets || {}) },
        porCategoria: { ...DEFAULT_LIMITES.porCategoria, ...(parsed.porCategoria || {}) },
      };
    }
  } catch {}
  return DEFAULT_LIMITES;
}

export function setLimites(limites: Limites): void {
  const dir = path.dirname(LIMITES_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(LIMITES_FILE, JSON.stringify(limites, null, 2));
}
