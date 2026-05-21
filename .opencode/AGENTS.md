# AGENTS.md — Rifas App

Especificaciones completas del proyecto para agentes de IA y desarrolladores.
Este archivo es la fuente de verdad para cualquier agente que trabaje en este repositorio.

---

## 1. Visión general

**Nombre:** Rifas App
**Descripción:** Plataforma web para crear y gestionar rifas y sorteos en línea. Permite a organizadores registrados crear rifas únicas (venta de números del 1 a N) y listas de rifas (múltiples series de números). Los compradores pueden ser usuarios registrados o invitados. Incluye panel administrativo completo.

**Stack tecnológico:**
- **Framework:** Next.js 14 (App Router)
- **Estilos:** Tailwind CSS + clase de componentes propios
- **Base de datos:** Supabase PostgreSQL
- **Auth:** Supabase Auth (email/password + OAuth + google)
- **Storage:** Supabase Storage (imágenes, comprobantes, documentos)
- **Estado global:** Zustand
- **Validación:** Zod + React Hook Form
- **Lenguaje:** TypeScript estricto

---

## 2. Arquitectura del proyecto

```
rifas-app/
├── AGENTS.md                        ← este archivo
├── next.config.js
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── .env.local                       ← variables de entorno (NO commitear)
├── .env.example
│
├── supabase/
│   ├── migrations/                  ← migraciones SQL en orden cronológico
│   │   ├── 001_init_schema.sql
│   │   ├── 002_rls_policies.sql
│   │   ├── 003_functions.sql
│   │   └── 004_seed_data.sql
│   └── functions/                   ← Edge Functions de Supabase
│       ├── realizar-sorteo/
│       └── notificar-ganador/
│
└── src/
    ├── app/                         ← Next.js App Router
    │   ├── layout.tsx               ← root layout (fuentes, providers, toaster)
    │   ├── globals.css
    │   │
    │   ├── (auth)/                  ← grupo: páginas sin navbar principal
    │   │   ├── login/page.tsx
    │   │   ├── register/page.tsx
    │   │   └── reset-password/page.tsx
    │   │
    │   ├── (main)/                  ← grupo: páginas con navbar y footer
    │   │   ├── layout.tsx           ← navbar + footer compartido
    │   │   ├── page.tsx             ← home público
    │   │   ├── rifas/
    │   │   │   ├── page.tsx         ← listado de rifas activas
    │   │   │   ├── crear/page.tsx   ← crear rifa (requiere auth)
    │   │   │   └── [id]/
    │   │   │       ├── page.tsx     ← detalle de rifa + grilla de números
    │   │   │       └── editar/page.tsx
    │   │   ├── listas/
    │   │   │   ├── page.tsx
    │   │   │   ├── crear/page.tsx
    │   │   │   └── [id]/page.tsx
    │   │   └── perfil/page.tsx
    │   │
    │   ├── dashboard/               ← panel administrativo
    │   │   ├── layout.tsx           ← sidebar admin + guard de rol
    │   │   ├── page.tsx             ← estadísticas generales
    │   │   ├── rifas/
    │   │   │   ├── page.tsx
    │   │   │   └── [id]/page.tsx
    │   │   ├── listas/page.tsx
    │   │   ├── usuarios/page.tsx
    │   │   ├── pagos/page.tsx
    │   │   └── sorteos/page.tsx
    │   │
    │   └── api/                     ← Route Handlers
    │       ├── rifas/
    │       │   ├── route.ts         ← GET (listar), POST (crear)
    │       │   └── [id]/
    │       │       ├── route.ts     ← GET, PATCH, DELETE
    │       │       └── sorteo/route.ts
    │       ├── listas/
    │       │   ├── route.ts
    │       │   └── [id]/route.ts
    │       ├── numeros/
    │       │   ├── route.ts         ← GET disponibles
    │       │   └── comprar/route.ts ← POST reservar/comprar
    │       ├── pagos/
    │       │   ├── route.ts
    │       │   └── confirmar/route.ts
    │       ├── storage/
    │       │   └── upload/route.ts  ← POST subir archivos
    │       └── admin/
    │           ├── stats/route.ts
    │           └── usuarios/route.ts
    │
    ├── components/
    │   ├── ui/                      ← componentes base reutilizables
    │   │   ├── Button.tsx
    │   │   ├── Input.tsx
    │   │   ├── Card.tsx
    │   │   ├── Badge.tsx
    │   │   ├── Modal.tsx
    │   │   ├── Spinner.tsx
    │   │   ├── Avatar.tsx
    │   │   ├── Tabs.tsx
    │   │   ├── Select.tsx
    │   │   ├── FileUpload.tsx
    │   │   ├── EmptyState.tsx
    │   │   └── Pagination.tsx
    │   │
    │   ├── layout/
    │   │   ├── Navbar.tsx
    │   │   ├── Footer.tsx
    │   │   ├── Sidebar.tsx          ← sidebar del dashboard admin
    │   │   └── MobileMenu.tsx
    │   │
    │   ├── auth/
    │   │   ├── LoginForm.tsx
    │   │   ├── RegisterForm.tsx
    │   │   ├── GuestForm.tsx        ← formulario para compra como invitado
    │   │   └── AuthGuard.tsx
    │   │
    │   ├── rifas/
    │   │   ├── RifaCard.tsx         ← card de rifa en listados
    │   │   ├── RifaGrid.tsx         ← grilla de números de una rifa
    │   │   ├── NumeroCell.tsx       ← celda individual (libre/reservado/comprado)
    │   │   ├── RifaForm.tsx         ← formulario crear/editar rifa
    │   │   ├── CompraModal.tsx      ← modal de compra de número(s)
    │   │   ├── SorteoModal.tsx      ← modal para realizar el sorteo
    │   │   ├── GanadorBanner.tsx    ← banner con confetti al anunciar ganador
    │   │   └── RifaStats.tsx        ← estadísticas rápidas de una rifa
    │   │
    │   ├── listas/
    │   │   ├── ListaCard.tsx
    │   │   ├── ListaForm.tsx
    │   │   └── ListaNumeros.tsx
    │   │
    │   └── admin/
    │       ├── StatsCard.tsx
    │       ├── RevenueChart.tsx
    │       ├── UsuariosTable.tsx
    │       ├── PagosTable.tsx
    │       └── RifasTable.tsx
    │
    ├── hooks/
    │   ├── useAuth.ts               ← hook para usuario actual y sesión
    │   ├── useRifa.ts               ← fetch + mutaciones de una rifa
    │   ├── useNumeros.ts            ← disponibilidad de números en tiempo real
    │   ├── useLista.ts
    │   ├── useUpload.ts             ← subida de archivos a Storage
    │   └── useAdmin.ts             ← datos del dashboard admin
    │
    ├── lib/
    │   ├── supabase/
    │   │   ├── client.ts            ← cliente browser (createBrowserClient)
    │   │   ├── server.ts            ← cliente server (createServerClient)
    │   │   ├── middleware.ts        ← helper para middleware de Next.js
    │   │   └── admin.ts             ← cliente con service_role (solo server)
    │   ├── validations/
    │   │   ├── rifa.ts              ← schemas Zod para rifas
    │   │   ├── lista.ts
    │   │   ├── compra.ts
    │   │   └── usuario.ts
    │   └── utils/
    │       ├── cn.ts                ← helper clsx + tailwind-merge
    │       ├── format.ts            ← formatCurrency, formatDate, etc.
    │       ├── numeros.ts           ← generación y shuffle de números
    │       └── storage.ts          ← helpers para Supabase Storage
    │
    ├── types/
    │   ├── database.ts              ← tipos generados desde Supabase (supabase gen types)
    │   ├── app.ts                   ← tipos de dominio de la app
    │   └── api.ts                   ← tipos de request/response de la API
    │
    ├── store/
    │   ├── authStore.ts             ← estado global de autenticación
    │   ├── cartStore.ts             ← números seleccionados antes de pagar
    │   └── uiStore.ts               ← modales abiertos, toasts, etc.
    │
    └── middleware.ts                ← protección de rutas + refresh de sesión
```

---

## 3. Base de datos — Esquema PostgreSQL

Todas las tablas tienen `created_at` y `updated_at` con triggers automáticos.
**Row Level Security (RLS) está habilitado en todas las tablas.**

### 3.1 Tabla `profiles`
Extiende `auth.users` de Supabase. Se crea automáticamente vía trigger.

```sql
create table profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  full_name   text,
  phone       text,
  avatar_url  text,
  role        text not null default 'user' check (role in ('admin', 'user')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
```

### 3.2 Tabla `rifas`
Una rifa única con venta de números del 1 a N.

```sql
create table rifas (
  id              uuid primary key default gen_random_uuid(),
  organizador_id  uuid not null references profiles(id),
  titulo          text not null,
  descripcion     text,
  imagen_url      text,
  precio_numero   numeric(10,2) not null check (precio_numero > 0),
  total_numeros   int not null check (total_numeros between 1 and 10000),
  estado          text not null default 'borrador'
                  check (estado in ('borrador','activa','vendida','sorteada','cancelada')),
  fecha_sorteo    timestamptz,
  ganador_numero  int,
  ganador_id      uuid references profiles(id),
  premio          text,
  notas           text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
```

### 3.3 Tabla `listas_rifas`
Una lista agrupa múltiples series (cada lista puede vender de 1 a N números).

```sql
create table listas_rifas (
  id              uuid primary key default gen_random_uuid(),
  organizador_id  uuid not null references profiles(id),
  titulo          text not null,
  descripcion     text,
  imagen_url      text,
  precio_numero   numeric(10,2) not null check (precio_numero > 0),
  numeros_por_lista int not null check (numeros_por_lista between 1 and 1000),
  total_listas    int not null check (total_listas between 1 and 500),
  estado          text not null default 'borrador'
                  check (estado in ('borrador','activa','sorteada','cancelada')),
  fecha_sorteo    timestamptz,
  premio          text,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);
```

### 3.4 Tabla `numeros_rifa`
Cada número de cada rifa. Se generan automáticamente al crear la rifa.

```sql
create table numeros_rifa (
  id          uuid primary key default gen_random_uuid(),
  rifa_id     uuid not null references rifas(id) on delete cascade,
  numero      int not null,
  estado      text not null default 'disponible'
              check (estado in ('disponible','reservado','pagado')),
  comprador_id     uuid references profiles(id),       -- null si es invitado
  comprador_nombre text,                               -- para invitados
  comprador_email  text,
  comprador_phone  text,
  compra_id   uuid references compras(id),
  reservado_hasta  timestamptz,                        -- expiración de reserva (15 min)
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique(rifa_id, numero)
);
```

### 3.5 Tabla `numeros_lista`
Números dentro de una lista de rifas.

```sql
create table numeros_lista (
  id              uuid primary key default gen_random_uuid(),
  lista_id        uuid not null references listas_rifas(id) on delete cascade,
  numero_serie    int not null,  -- número de la lista (ej: lista #3)
  numero_valor    int not null,  -- número dentro de esa lista (ej: número 47)
  estado          text not null default 'disponible'
                  check (estado in ('disponible','reservado','pagado')),
  comprador_id    uuid references profiles(id),
  comprador_nombre text,
  comprador_email  text,
  comprador_phone  text,
  compra_id       uuid references compras(id),
  reservado_hasta  timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique(lista_id, numero_serie, numero_valor)
);
```

### 3.6 Tabla `compras`
Registro de cada transacción de compra (uno o más números).

```sql
create table compras (
  id                uuid primary key default gen_random_uuid(),
  tipo              text not null check (tipo in ('rifa','lista')),
  rifa_id           uuid references rifas(id),
  lista_id          uuid references listas_rifas(id),
  comprador_id      uuid references profiles(id),   -- null si invitado
  comprador_nombre  text not null,
  comprador_email   text not null,
  comprador_phone   text,
  cantidad_numeros  int not null,
  monto_total       numeric(10,2) not null,
  estado_pago       text not null default 'pendiente'
                    check (estado_pago in ('pendiente','confirmado','rechazado','reembolsado')),
  metodo_pago       text,                           -- 'transferencia','efectivo','otro'
  comprobante_url   text,                           -- archivo subido a Storage
  notas             text,
  confirmado_por    uuid references profiles(id),   -- admin que confirmó
  confirmado_at     timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
```

### 3.7 Storage buckets

| Bucket | Acceso | Descripción |
|--------|--------|-------------|
| `rifas-imagenes` | Público | Imágenes y banners de rifas |
| `comprobantes` | Privado | Comprobantes de pago (solo admin + dueño) |
| `avatares` | Público | Fotos de perfil de usuarios |
| `documentos` | Privado | Documentos generales |

---

## 4. Row Level Security (RLS)

### Regla general
- `admin` puede ver y modificar todo.
- `user` puede ver rifas activas y gestionar sus propias compras y rifas.
- Anónimo puede ver rifas activas y comprar como invitado.

### Políticas críticas

```sql
-- profiles: solo el dueño o admin puede ver/editar
create policy "profiles_select" on profiles for select
  using (auth.uid() = id or is_admin());

-- rifas: públicas si están activas
create policy "rifas_public_select" on rifas for select
  using (estado = 'activa' or auth.uid() = organizador_id or is_admin());

-- rifas: solo el organizador puede crear/editar
create policy "rifas_insert" on rifas for insert
  with check (auth.uid() = organizador_id);

-- numeros: cualquiera puede ver, solo lógica de negocio puede modificar
create policy "numeros_select" on numeros_rifa for select using (true);
create policy "numeros_update" on numeros_rifa for update
  using (auth.uid() = comprador_id or is_admin());

-- compras: el comprador o admin puede ver
create policy "compras_select" on compras for select
  using (auth.uid() = comprador_id or is_admin());
```

### Helper function
```sql
create or replace function is_admin()
returns boolean as $$
  select exists (
    select 1 from profiles
    where id = auth.uid() and role = 'admin'
  );
$$ language sql security definer stable;
```

---

## 5. API Routes — Contratos

### `GET /api/rifas`
Retorna rifas activas con paginación.
```typescript
// Query params: page?, limit?, estado?, organizador_id?
// Response: { data: Rifa[], total: number, page: number }
```

### `POST /api/rifas`
Crea una nueva rifa. **Requiere autenticación.**
```typescript
// Body (validated with Zod):
{
  titulo: string          // min 5, max 100 chars
  descripcion?: string    // max 1000 chars
  precio_numero: number   // > 0
  total_numeros: number   // 1–10000
  fecha_sorteo?: string   // ISO date
  premio?: string
}
// Response: { data: Rifa }
```

### `POST /api/numeros/comprar`
Reserva o compra uno o más números. Acepta usuarios registrados e invitados.
```typescript
// Body:
{
  rifa_id?: string
  lista_id?: string
  numeros: number[]               // lista de números a comprar
  comprador_nombre: string
  comprador_email: string
  comprador_phone?: string
  metodo_pago: string
}
// Response: { compra_id: string, numeros: number[], monto_total: number }
```

### `POST /api/pagos/confirmar`
Confirma el pago de una compra. **Solo admin.**
```typescript
// Body: { compra_id: string, comprobante_url?: string }
// Response: { success: true }
```

### `GET /api/admin/stats`
Estadísticas del dashboard. **Solo admin.**
```typescript
// Response:
{
  total_rifas: number
  rifas_activas: number
  total_recaudado: number
  compras_hoy: number
  numeros_vendidos: number
  usuarios_registrados: number
}
```

### `POST /api/storage/upload`
Sube un archivo a Supabase Storage.
```typescript
// FormData: { file: File, bucket: string, path?: string }
// Response: { url: string }
```

---

## 6. Flujos de negocio

### 6.1 Flujo de compra de número (usuario registrado)
```
1. Usuario visita /rifas/[id]
2. Ve la grilla de números (verde=disponible, rojo=comprado, amarillo=reservado)
3. Selecciona uno o más números disponibles → aparecen en "carrito"
4. Clic en "Comprar" → modal de CompraModal
5. Datos precargados desde perfil, usuario puede editar
6. Selecciona método de pago
7. POST /api/numeros/comprar → números pasan a estado 'reservado' por 15 minutos
8. Si hay comprobante, lo sube → POST /api/storage/upload
9. Admin confirma → POST /api/pagos/confirmar → estado pasa a 'pagado'
10. Subscripción Realtime actualiza la grilla para todos los viewers
```

### 6.2 Flujo de compra como invitado
```
1. Igual al anterior pero sin sesión
2. En el modal CompraModal se muestra GuestForm
3. Usuario ingresa nombre, email, teléfono
4. El resto del flujo es idéntico
5. El invitado recibe email de confirmación con detalles de su compra
```

### 6.3 Flujo de sorteo
```
1. Organizador (o admin) accede al dashboard de la rifa
2. Estado de la rifa debe ser 'activa' o 'vendida'
3. Clic en "Realizar Sorteo" → SorteoModal
4. Modal muestra animación de ruleta con todos los números pagados
5. POST /api/rifas/[id]/sorteo → selecciona número aleatorio en el servidor
6. Actualiza rifa: estado='sorteada', ganador_numero, ganador_id
7. GanadorBanner con confetti se muestra a todos los viewers vía Realtime
```

### 6.4 Flujo de creación de lista de rifas
```
1. Organizador autenticado va a /listas/crear
2. Configura: título, precio, numeros_por_lista, total_listas
3. El sistema genera total_listas × numeros_por_lista entradas en numeros_lista
4. Cada "lista" es una serie numerada que puede venderse completa o por números
5. Estado inicial: 'borrador' → organizador activa manualmente
```

---

## 7. Realtime

Usar Supabase Realtime para sincronización en vivo de la grilla de números.

```typescript
// En useNumeros.ts — suscribirse a cambios de números de una rifa
const channel = supabase
  .channel(`rifa-${rifaId}`)
  .on('postgres_changes', {
    event: 'UPDATE',
    schema: 'public',
    table: 'numeros_rifa',
    filter: `rifa_id=eq.${rifaId}`,
  }, (payload) => {
    // Actualizar estado local del número cambiado
    updateNumero(payload.new)
  })
  .subscribe()

// Cleanup al desmontar componente
return () => { supabase.removeChannel(channel) }
```

---

## 8. Variables de entorno

```bash
# .env.local
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJ...
SUPABASE_SERVICE_ROLE_KEY=eyJ...          # solo server-side, NUNCA exponer al cliente

# App config
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_APP_NAME="Rifas App"

# Opcional: para notificaciones por email
RESEND_API_KEY=re_...
```

**Regla crítica:** `SUPABASE_SERVICE_ROLE_KEY` solo se usa en:
- `src/lib/supabase/admin.ts`
- Route Handlers de `/api/admin/*`
- Nunca en componentes del cliente ni en archivos con prefijo `NEXT_PUBLIC_`

---

## 9. Convenciones de código

### Componentes
- Siempre **nombrados** (no default anonymous)
- Props tipadas con `interface` nunca `type` para objetos
- Server Components por defecto; agregar `'use client'` solo cuando se necesite
- Separar lógica de presentación: hooks en `/hooks/`, UI en `/components/`

```typescript
// ✅ Correcto
interface RifaCardProps {
  rifa: Rifa
  onComprar?: (numero: number) => void
}

export function RifaCard({ rifa, onComprar }: RifaCardProps) { ... }

// ❌ Evitar
export default ({ rifa }: any) => { ... }
```

### API Routes
- Validar siempre con Zod antes de tocar la DB
- Retornar `NextResponse.json` con status codes correctos
- Manejar errores con try/catch y log estructurado
- Nunca confiar en datos del cliente sin validación

```typescript
// Estructura base de un Route Handler
export async function POST(request: Request) {
  try {
    const supabase = createServerClient()
    const { data: { user } } = await supabase.auth.getUser()

    const body = await request.json()
    const parsed = CreateRifaSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    // ... lógica de negocio

    return NextResponse.json({ data: result }, { status: 201 })
  } catch (error) {
    console.error('[POST /api/rifas]', error)
    return NextResponse.json({ error: 'Error interno' }, { status: 500 })
  }
}
```

### Queries a Supabase
- Usar siempre el cliente correcto: `createBrowserClient` en client components, `createServerClient` en server components y route handlers
- Seleccionar solo las columnas necesarias (nunca `select('*')` en tablas grandes)
- Manejar el error de Supabase: `const { data, error } = await supabase.from(...)`

```typescript
// ✅ Correcto
const { data, error } = await supabase
  .from('rifas')
  .select('id, titulo, precio_numero, total_numeros, estado, imagen_url')
  .eq('estado', 'activa')
  .order('created_at', { ascending: false })
  .range(offset, offset + limit - 1)

if (error) throw error
```

### Nombrado
| Elemento | Convención | Ejemplo |
|----------|-----------|---------|
| Componentes | PascalCase | `RifaCard.tsx` |
| Hooks | camelCase con prefijo `use` | `useNumeros.ts` |
| Funciones utilitarias | camelCase | `formatCurrency()` |
| Variables de entorno públicas | `NEXT_PUBLIC_` | `NEXT_PUBLIC_APP_URL` |
| Tablas DB | snake_case plural | `numeros_rifa` |
| Columnas DB | snake_case | `comprador_id` |
| Tipos TypeScript | PascalCase | `type Rifa = ...` |
| Constantes | SCREAMING_SNAKE_CASE | `MAX_NUMEROS_POR_RIFA` |

---

## 10. Mobile-first y responsividad

**Breakpoints Tailwind usados:**
```
sm:  640px  → tablets pequeñas
md:  768px  → tablets
lg:  1024px → laptops
xl:  1280px → desktops
```

**Reglas obligatorias:**
- Toda vista debe funcionar perfectamente en 375px (iPhone SE)
- La grilla de números usa CSS Grid responsivo:
  ```html
  <div class="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-15 gap-1">
  ```
- El navbar colapsa a menú hamburguesa en móvil (`< md`)
- El sidebar del admin es drawer en móvil, fijo en `lg:`
- Los modales son `fullscreen` en móvil, `max-w-md centered` en desktop
- Usar `touch-manipulation` en todos los elementos clickeables de la grilla
- Mínimo de área táctil: 44×44px para todos los botones

---

## 11. Estados de número (NumeroCell)

| Estado | Color Tailwind | Descripción |
|--------|---------------|-------------|
| `disponible` | `bg-green-100 hover:bg-green-200 text-green-800` | Libre para comprar |
| `reservado` | `bg-yellow-100 text-yellow-800 cursor-not-allowed` | Reservado (expira en 15 min) |
| `pagado` | `bg-red-100 text-red-800 cursor-not-allowed` | Vendido y confirmado |
| `seleccionado` | `bg-brand-500 text-white ring-2 ring-brand-300` | Seleccionado por el usuario actual |
| `ganador` | `bg-gold-400 text-gold-900 animate-pulse-slow` | Número ganador del sorteo |

---

## 12. Gestión de reservas temporales

Los números se reservan por **15 minutos** al iniciar el proceso de compra.
Un cron job o función de Supabase libera las reservas expiradas:

```sql
-- Función SQL para limpiar reservas expiradas
create or replace function limpiar_reservas_expiradas()
returns void as $$
  update numeros_rifa
  set estado = 'disponible',
      comprador_id = null,
      comprador_nombre = null,
      comprador_email = null,
      compra_id = null,
      reservado_hasta = null
  where estado = 'reservado'
    and reservado_hasta < now();

  -- Igual para numeros_lista
  update numeros_lista
  set estado = 'disponible', ...
  where estado = 'reservado'
    and reservado_hasta < now();
$$ language sql;

-- Programar cada minuto vía pg_cron (habilitar extensión en Supabase)
select cron.schedule('limpiar-reservas', '* * * * *', 'select limpiar_reservas_expiradas()');
```

---

## 13. Dashboard Administrativo — Secciones

### `/dashboard` — Estadísticas generales
- Cards: total recaudado, rifas activas, números vendidos hoy, usuarios nuevos
- Gráfico de barras: ventas por día (últimos 30 días) con Recharts
- Gráfico de pie: distribución de rifas por estado
- Tabla de últimas compras pendientes de confirmación

### `/dashboard/rifas` — Gestión de rifas
- Tabla con todas las rifas: título, organizador, estado, progreso de ventas, acciones
- Filtros: por estado, por organizador, por fecha
- Acciones: ver detalle, cambiar estado, realizar sorteo, exportar lista de compradores

### `/dashboard/usuarios` — Gestión de usuarios
- Tabla de usuarios registrados con rol, fecha de registro, compras totales
- Acción: cambiar rol (user ↔ admin)
- Ver historial de compras de cada usuario

### `/dashboard/pagos` — Gestión de pagos
- Tabla de compras: comprador, rifa, números, monto, estado, comprobante
- Filtros: pendientes, confirmados, rechazados
- Acción: confirmar pago (con o sin comprobante), rechazar, ver comprobante

### `/dashboard/sorteos` — Historial de sorteos
- Lista de rifas sorteadas con número ganador, ganador, fecha
- Certificado de sorteo descargable en PDF

---

## 14. Testing y calidad

### Antes de hacer commit
- [ ] `npm run type-check` sin errores
- [ ] `npm run lint` sin warnings
- [ ] Todas las rutas protegidas redirigen si no hay sesión
- [ ] Los formularios tienen validación tanto cliente como servidor
- [ ] Las imágenes tienen `alt` descriptivo
- [ ] No hay `console.log` de debug en producción
- [ ] Las variables de entorno están en `.env.example` (sin valores reales)

### Checklist de seguridad
- [ ] Nunca se expone `SUPABASE_SERVICE_ROLE_KEY` al cliente
- [ ] Todos los Route Handlers validan permisos antes de operar
- [ ] RLS activo en todas las tablas
- [ ] Las queries a la DB nunca construyen strings con input del usuario (usar parámetros)
- [ ] Los archivos subidos a Storage tienen validación de tipo y tamaño máximo (5MB)

---

## 15. Comandos útiles

```bash
# Desarrollo
npm run dev

# Generar tipos de TypeScript desde Supabase
npx supabase gen types typescript --project-id <id> --schema public > src/types/database.ts

# Aplicar migraciones locales
npx supabase db push

# Resetear DB local de desarrollo
npx supabase db reset

# Ver logs de funciones Edge
npx supabase functions logs

# Build para producción
npm run build && npm run start
```

---

## 16. Decisiones de diseño y por qué

| Decisión | Razón |
|----------|-------|
| App Router de Next.js 14 | Server Components reducen JS al cliente; layouts anidados simplifican auth guards |
| Supabase en lugar de API propia | Auth, DB, Storage y Realtime integrados; RLS evita escribir middleware de autorización manualmente |
| Zustand en lugar de Redux | API minimalista suficiente para el estado de esta app (carrito, auth cache) |
| Zod en cliente Y servidor | Single source of truth para validaciones; errores tipados end-to-end |
| Reservas de 15 minutos | Evita bloqueo permanente si el usuario abandona; mejora UX sin perder concurrencia |
| Grid de números con Realtime | Experiencia colaborativa: los usuarios ven en tiempo real qué números quedan disponibles |
| Invitados permitidos en compra | Maximiza conversión: no obligar a registro para comprar un número |
| Registro obligatorio para crear rifas | Control de abuso y responsabilidad del organizador |

---

*Última actualización: generado automáticamente al inicializar el proyecto.*
*Mantener este archivo actualizado con cada cambio significativo de arquitectura.*
