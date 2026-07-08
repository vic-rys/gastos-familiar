import fs from 'fs';
import path from 'path';

const FILE = path.join(process.cwd(), 'data', 'exclusiones.json');

type ExclusionesMap = Record<string, string[]>; // slug -> [gastoId]

function readAll(): ExclusionesMap {
  try {
    if (fs.existsSync(FILE)) return JSON.parse(fs.readFileSync(FILE, 'utf-8'));
  } catch {}
  return {};
}

function writeAll(map: ExclusionesMap): void {
  const dir = path.dirname(FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(FILE, JSON.stringify(map, null, 2));
}

export function getExclusiones(slug: string): string[] {
  return readAll()[slug] || [];
}

export function setExclusiones(slug: string, ids: string[]): void {
  const map = readAll();
  map[slug] = ids;
  writeAll(map);
}
