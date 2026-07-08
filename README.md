# 💸 Gastos Familiares — Dashboard Financiero

Dashboard web en tiempo real para el control de gastos familiares, conectado a Notion. Diseñado para la familia Reyes (Victor & Nubia) con enfoque analítico para mantener el gasto mensual dentro de una meta de **$50,000 MXN**.

## ✨ Características

- **📊 Dashboard live** — Datos actualizados cada 30s desde Notion (SWR polling)
- **🎯 Meta por buckets** — $30,000 AMEX + $20,000 Nu "Restante de mes"
- **🔍 Bypass de gastos atípicos** — Excluye gastos no recurrentes (InsigniaLife anual, inscripciones, etc.) para ver el gasto "real"
- **🧠 Análisis financiero** — Proyección a fin de mes, recomendaciones automáticas, detección de gastos atípicos
- **📅 Multi-periodo** — Auto-descubre bases de datos de Notion por mes (crea "💸 Gastos de Agosto 2026" y aparece solo)
- **📈 Gráficas** — Acumulado vs límite, dona por categoría, barras por día (Victor vs Nubia)
- **🔐 Autenticación** — Login por usuario/contraseña (Victor y Nubia)
- **📱 Responsive** — Funciona en móvil y escritorio

## 🏗️ Stack

- **Next.js 16** (App Router) + React 19
- **Tailwind CSS 4** + shadcn/ui
- **Recharts** — gráficas
- **NextAuth v5** — autenticación
- **SWR** — data fetching + polling
- **Notion REST API** — fuente de datos

## 🚀 Setup local

```bash
npm install
cp .env.example .env.local   # completa las variables
npm run dev
```

Abre http://localhost:3000

### Variables de entorno (`.env.local`)

```env
NOTION_API_KEY=ntn_xxxxx          # Token de integración de Notion
AUTH_SECRET=xxxxx                 # openssl rand -base64 32
AUTH_TRUST_HOST=true
NEXTAUTH_URL=http://localhost:3000
```

> ⚠️ Recuerda compartir cada base de datos de Notion con tu integración (menú `...` → `Connect to`).

## 👤 Usuarios

Definidos en `src/lib/auth.ts` (hashes bcrypt). Para cambiar contraseñas:

```bash
node -e "require('bcryptjs').hash('NUEVA_PASS', 10).then(console.log)"
```

Pega el hash resultante en el campo `passwordHash` del usuario.

## 📂 Estructura

```
src/
├── app/
│   ├── page.tsx              # Dashboard (periodo más reciente)
│   ├── mes/[periodo]/        # Dashboard por mes específico
│   ├── analisis/             # 🧠 Centro de análisis financiero
│   ├── general/              # Comparativa entre meses
│   ├── config/               # Meta, buckets y límites
│   ├── login/                # Autenticación
│   └── api/                  # gastos, periodos, limites, exclusiones, auth
├── lib/
│   ├── notion.ts             # Cliente Notion + auto-discovery de periodos
│   ├── analisis.ts           # Motor financiero (buckets, proyección, recomendaciones)
│   ├── limites.ts            # Persistencia de meta/buckets
│   ├── exclusiones.ts        # Persistencia de bypass por periodo
│   └── auth.ts               # NextAuth config
├── components/dashboard/     # KPIs, gráficas, buckets, tabla, alertas
├── components/layout/        # Sidebar, Header
├── hooks/                    # useGastos, usePeriodos, useLimites, useExclusiones
└── types/                    # Tipos + colores de categorías
```

## 🧮 Lógica financiera

- **Gasto bruto** — Suma de todos los gastos del periodo
- **Gasto neto (real)** — Bruto menos los gastos excluidos (bypass)
- **Buckets** — El gasto neto se reparte por cuenta (AMEX / Nu) contra sus límites
- **Proyección** — Extrapolación lineal del ritmo diario a fin de mes
- **Recomendaciones** — Generadas según % de meta, proyección y estado de buckets

## 📝 Datos persistidos localmente (`data/`)

- `limites.json` — Meta global, buckets, límites por categoría
- `exclusiones.json` — IDs de gastos excluidos por periodo

> Para producción, considera migrar estos a una base de datos.

---

Hecho con ❤️ para la familia Reyes.
