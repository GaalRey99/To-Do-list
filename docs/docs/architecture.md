#  Arquitectura del Sistema

## Visión General

Todo List App es una aplicación full-stack que sigue una arquitectura de microservicios desacoplados, donde cada servicio tiene una responsabilidad específica y se comunican mediante APIs y webhooks.

## Diagrama de Alto Nivel
```
┌─────────────────────────────────────────────────────────────┐
│                     CLIENTE (Browser)                        │
│                                                              │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Landing    │  │  Dashboard   │  │  Admin Panel │      │
│  │     Page     │  │   (Tasks)    │  │  (Manage)    │      │
│  │  (Sanity)    │  │  (Convex)    │  │   (Convex)   │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
└────────────┬─────────────────┬──────────────┬──────────────┘
             │                 │              │
    ┌────────▼────────┐ ┌─────▼──────┐ ┌────▼─────┐
    │  Next.js API    │ │   Clerk    │ │  Convex  │
    │    Routes       │ │   Auth     │ │  Backend │
    └────────┬────────┘ └────────────┘ └──────────┘
             │
    ┌────────┴────────┐
    │                 │
┌───▼────┐      ┌────▼────┐
│ Stripe │      │ Sanity  │
│Webhooks│      │Webhooks │
└────────┘      └─────────┘
```

## Capas de la Aplicación

### 1. Frontend (Next.js + React)

**Tecnología:** React 19, Next.js 16 (App Router), Tailwind CSS 4

**Responsabilidades:**
- Renderizado de UI
- Routing y navegación
- Server Components para SEO
- Client Components para interactividad
- Manejo de estado local

**Estructura de carpetas:**
```
app/
├── page.tsx                    # Landing (Server Component)
├── sign-in/[[...sign-in]]/    # Clerk auth pages
├── sign-up/[[...sign-up]]/
├── dashboard/
│   ├── layout.tsx             # Auth wrapper
│   ├── tareas/                # User tasks
│   │   └── page.tsx          # (Client Component)
│   └── admin/                 # Admin panel
│       ├── layout.tsx        # Admin protection
│       └── page.tsx          # (Client Component)
└── api/
    ├── create-checkout-session/
    ├── sanity-webhook/
    └── webhooks/stripe/
```

**Componentes clave:**
- `RoleRedirect.tsx` - Protección de rutas por rol
- `TodoForm.tsx` - Formulario de creación con límite y upgrade
- Server Components para landing (mejor SEO)
- Client Components para interactividad (dashboard)

---

### 2. Backend (Convex)

**Tecnología:** Convex (Backend as a Service)

**Responsabilidades:**
- Base de datos (NoSQL)
- Lógica de negocio
- Validaciones
- Queries en tiempo real
- Autenticación JWT (integrado con Clerk)

**Schema de Base de Datos:**
```typescript
// users: Información de usuarios
{
  _id: Id<"users">
  clerkUserId: string           // ID de Clerk
  role: "admin" | "user"        // Rol del usuario
  email: string
  name: string
  createdAt: number
  isPremium: boolean            // Si tiene plan premium
  stripeCustomerId?: string     // ID de Stripe
  stripeSubscriptionId?: string
  subscriptionStatus?: string   // "active" | "canceled"
}

// todos: Tareas de usuarios
{
  _id: Id<"todos">
  userId: string                // clerkUserId del dueño
  title: string
  completed: boolean
  createdAt: number
  updatedAt?: number
}

// settings: Configuración global
{
  _id: Id<"settings">
  key: string                   // "taskLimit"
  value: string | number        // 5, 10, etc
}
```

**Funciones principales:**

**`convex/users.ts`:**
- `upsertUser()` - Crear/actualizar usuario en login
- `getCurrentUser()` - Query del usuario actual
- `getAllUsers()` - Admin-only: lista todos los usuarios
- `deleteUser()` - Admin-only: eliminar usuarios
- `updateSubscriptionStatus()` - Webhook: actualizar premium
- `updateTaskLimit()` - Webhook: cambiar límite dinámico
- `getTaskLimit()` - Query del límite actual

**`convex/todos.ts`:**
- `getTodos()` - Query de tareas del usuario actual
- `createTodo()` - **Validación de límite aquí**
- `toggleTodo()` - Marcar completada/incompleta
- `deleteTodo()` - Eliminar tarea
- `getAllTodos()` - Admin-only: todas las tareas del sistema

**Validación de límite (core logic):**
```typescript
// En createTodo()
const limitSetting = await ctx.db
  .query("settings")
  .withIndex("by_key", (q) => q.eq("key", "taskLimit"))
  .first();

const TASK_LIMIT = (limitSetting?.value as number) || 5;

if (user.role !== "admin" && !user.isPremium && userTodos.length >= TASK_LIMIT) {
  throw new Error("LIMIT_REACHED");
}
```

---

### 3. Autenticación (Clerk)

**Responsabilidades:**
- Sign up / Sign in
- OAuth providers (Google)
- Session management
- JWT token generation
- User profile management

**Integración con Convex:**
1. Usuario se autentica en Clerk
2. Clerk genera JWT token
3. Frontend incluye token en requests a Convex
4. Convex valida token automáticamente
5. Convex accede a `ctx.auth.getUserIdentity()`

**Flujo de autenticación:**
```
User → Clerk (login) → JWT token → Frontend → Convex
                                      ↓
                                Valida token
                                      ↓
                            ctx.auth.getUserIdentity()
```

---

### 4. Pagos (Stripe)

**Modo:** Subscriptions (recurrente mensual)

**Producto:**
- **Plan Premium:** $100/mes
- **Features:** Tareas ilimitadas

**Flujo de pago completo:**
```
1. User alcanza límite (5 tareas)
   ↓
2. Frontend muestra prompt "Upgrade to Premium?"
   ↓
3. User acepta → POST /api/create-checkout-session
   ↓
4. API crea Stripe Checkout Session
   ↓
5. API devuelve sessionId + URL
   ↓
6. Frontend redirige a Stripe Checkout
   ↓
7. User ingresa datos de tarjeta
   ↓
8. User completa pago
   ↓
9. Stripe → Webhook → POST /api/webhooks/stripe
   ↓
10. Webhook valida firma de Stripe
   ↓
11. Webhook llama Convex.updateSubscriptionStatus()
   ↓
12. Convex actualiza user.isPremium = true
   ↓
13. Stripe redirige a /dashboard/tareas?success=true
   ↓
14. Frontend muestra mensaje "¡Pago exitoso!"
   ↓
15. Badge "PREMIUM" aparece
   ↓
16. User puede crear tareas ilimitadas
```

**Eventos de webhook escuchados:**
- `checkout.session.completed` → Activar premium
- `customer.subscription.deleted` → Cancelar premium

**Seguridad:**
- Verificación de firma con `STRIPE_WEBHOOK_SECRET`
- Metadata incluye `userId` para vincular pago con usuario

---

### 5. CMS (Sanity)

**Responsabilidades:**
- Contenido de landing page
- Mensajes del sistema
- Configuración de límite de tareas
- Imágenes (CDN)

**Schemas:**

**Landing Page:**
- `title` - Título principal
- `description` - Descripción
- `heroImage` - Imagen hero
- `ctaText` - Texto del botón
- `infoMessages` - Array de mensajes informativos

**System Messages:**
- `limitReachedMessage` - Mensaje cuando alcanza límite
- `paymentSuccessMessage` - Mensaje de pago exitoso
- `paymentCanceledMessage` - Mensaje de pago cancelado
- `errorGenericMessage` - Mensaje de error genérico

**Plan Settings:**
- `freeTaskLimit` - **Número** de tareas gratis (5, 10, etc)
- `freePlanName` - Nombre del plan ("Gratis")
- `freePlanLimitText` - Texto ("hasta 5 tareas")
- `premiumPlanName` - Nombre ("Premium")
- `premiumPlanFeatures` - Array de features

**Flujo de actualización de límite:**
```
1. Admin abre Sanity Studio (localhost:3333)
   ↓
2. Edita "Límite Numérico" de 5 a 10
   ↓
3. Click "Publish"
   ↓
4. Sanity → Webhook → POST /api/sanity-webhook
   ↓
5. API recibe body con freeTaskLimit: 10
   ↓
6. API llama Convex.updateTaskLimit(10)
   ↓
7. Convex actualiza settings.taskLimit = 10
   ↓
8. Próxima validación usa límite 10
```

---

## Flujos de Datos Principales

### Flujo 1: Registro de Usuario
```
1. User → Clerk sign-up page
2. User completa formulario
3. Clerk crea cuenta
4. Clerk genera JWT token
5. User redirigido a /dashboard/tareas
6. Frontend con JWT → Convex
7. Convex.upsertUser() detecta nuevo usuario
8. Convex inserta registro en tabla users
   - role: "user"
   - isPremium: false
9. Dashboard muestra "0/5 tareas usadas"
```

### Flujo 2: Creación de Tarea
```
1. User escribe título en TodoForm
2. User presiona "Agregar"
3. Frontend → useMutation(api.todos.createTodo)
4. Convex recibe request con JWT
5. Convex valida autenticación
6. Convex obtiene user de DB
7. Convex cuenta tareas del usuario
8. Convex consulta settings.taskLimit
9. Convex compara:
   - Si user.role === "admin" → ✅ Permite
   - Si user.isPremium === true → ✅ Permite
   - Si userTodos.length < LIMIT → ✅ Permite
   - Sino → ❌ Throw "LIMIT_REACHED"
10. Si OK: Inserta tarea en DB
11. Frontend actualiza UI (optimistic update)
```

### Flujo 3: Alcanzar Límite y Upgrade
```
1. User intenta crear 6ta tarea
2. Convex valida límite → Throw "LIMIT_REACHED"
3. Frontend captura error
4. Frontend muestra confirm():
   "Has alcanzado el límite de 5 tareas. ¿Upgrade?"
5. User acepta
6. Frontend → fetch('/api/create-checkout-session')
7. API crea Stripe session con:
   - price_id
   - metadata: { userId }
   - success_url, cancel_url
8. API devuelve { url: "stripe.com/..." }
9. Frontend → window.location.href = url
10. User ve página de Stripe
11. User ingresa tarjeta 4242...
12. Stripe procesa pago
13. Stripe → Webhook
14. Webhook actualiza Convex
15. User redirigido con ?success=true
16. Frontend muestra toast verde
17. Badge "PREMIUM" aparece
18. User puede crear más tareas
```

### Flujo 4: Cambio Dinámico de Límite
```
1. Admin abre Sanity Studio
2. Admin cambia límite de 5 a 10
3. Sanity publica cambio
4. Sanity → POST https://ngrok-url/api/sanity-webhook
5. Next.js API route recibe:
   {
     _type: "planSettings",
     freeTaskLimit: 10
   }
6. API → Convex.updateTaskLimit({ limit: 10 })
7. Convex busca settings con key="taskLimit"
8. Convex actualiza value a 10
9. Próxima creación de tarea usa límite 10
10. Panel admin muestra "Límite actual: 10"
```

---

## Seguridad

### Autenticación
-  JWT tokens con expiración (1 hora)
-  HTTPS en producción
-  Clerk maneja hashing de passwords (bcrypt)
-  OAuth con Google (evita passwords débiles)

### Autorización
-  Validación de roles en **Convex** (backend)
-  Queries filtran por `userId` automáticamente
-  Mutations verifican permisos antes de ejecutar
-  Admin-only functions protegidas

### Webhooks
-  Stripe: Verificación de firma con `constructEvent()`
-  Sanity: Rate limiting (100 requests/hora)
-  Secrets en variables de entorno (`.env.local`)

### Datos Sensibles
-  No guardamos números de tarjeta
-  Stripe maneja PCI compliance
-  `.env.local` en `.gitignore`
-  Stripe keys diferentes para dev/prod

---

## Escalabilidad

### Convex
- Auto-scaling automático
- Sin límite de conexiones simultáneas
- Queries cacheadas inteligentemente
- Pay-as-you-grow pricing

### Next.js (Vercel)
- Edge functions distribuidas globalmente
- CDN automático para assets estáticos
- Serverless functions con auto-scaling
- 0ms cold starts

### Sanity
- CDN global para imágenes
- Cache inteligente con stale-while-revalidate
- Webhook delivery garantizado
- 99.9% uptime SLA

### Stripe
- PCI Level 1 certified
- 99.99% uptime
- Maneja millones de transacciones/día
- Retry automático de webhooks

---

## Performance

### Optimizaciones Implementadas

**Frontend:**
- Next.js Image optimization (WebP, lazy loading)
- Server Components reducen bundle size
- Code splitting automático
- Prefetching de rutas

**Backend:**
- Convex queries indexed (rápidas)
- Queries reactivas (no polling)
- Optimistic UI updates

**Assets:**
- Tailwind CSS JIT (solo clases usadas)
- Sanity CDN para imágenes
- Fonts optimizados

### Métricas Objetivo (Core Web Vitals)

- **LCP (Largest Contentful Paint):** < 2.5s
- **FID (First Input Delay):** < 100ms
- **CLS (Cumulative Layout Shift):** < 0.1

---

## Monitoreo (Futuro)

### Logs
- **Convex:** Dashboard nativo con logs
- **Next.js:** Vercel logs en producción
- **Stripe:** Dashboard de eventos y webhooks

### Alertas (recomendado agregar)
- Sentry para errores de JavaScript
- Webhook failures (email alerts)
- Payment failures (Stripe dashboard)
- Latency spikes

---

## Disaster Recovery

### Backups
- **Convex:** Backups automáticos diarios
- **Sanity:** Content versioning (rollback)
- **Git:** Código versionado

### Rollback
- **Vercel:** Deploy anterior con 1 click
- **Convex:** Rollback de schema si es necesario
- **Sanity:** Restaurar versión anterior de contenido

---

## Decisiones de Diseño Clave

1. **¿Por qué validar en backend?**
   - Seguridad: Usuario no puede bypassear límite con DevTools
   - Consistencia: Una fuente de verdad

2. **¿Por qué Sanity para configuración?**
   - Admin no técnico puede cambiar límites
   - Sin redeploy necesario
   - UI visual intuitiva

3. **¿Por qué webhooks y no polling?**
   - Más eficiente (push vs pull)
   - Tiempo real (segundos vs minutos)
   - Menos carga en servidores

4. **¿Por qué Server Components?**
   - Mejor SEO (landing page)
   - Menos JavaScript al cliente
   - Mejor performance (LCP)

---

**Última actualización:** 16/02/2026