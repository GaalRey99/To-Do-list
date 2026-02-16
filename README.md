#  Todo List App

> Aplicación full-stack de gestión de tareas con autenticación por roles, suscripciones premium y contenido dinámico.

## ¿Qué es este proyecto?

Todo List App es una plataforma moderna de gestión de tareas que permite a los usuarios organizar su trabajo diario. Implementa un modelo free y premium donde:

- **Usuarios gratuitos:** Tienen un límite de tareas (configurable desde CMS)
- **Usuarios premium:** Acceso ilimitado mediante suscripción mensual de Stripe
- **Administradores:** Panel de gestión con estadísticas y control total

### Características Principales

-  Autenticación completa (Google OAuth, Email/Password)
-  Sistema de roles (Admin, User)
-  Panel de administrador con métricas
-  Pagos recurrentes con Stripe
-  CMS headless (Sanity) para contenido dinámico
-  Límite de tareas configurable sin redeploy
-  Webhooks de Stripe y Sanity
-  Diseño responsive

## Stack Tecnológico

### Frontend
- **Next.js 16** (App Router)
- **React 19**
- **Tailwind CSS 4**
- **TypeScript**

### Backend & Services
- **Convex** - Base de datos y backend
- **Clerk** - Autenticación
- **Stripe** - Pagos y suscripciones
- **Sanity** - CMS headless

### DevOps
- **Vercel** - Hosting (producción)
- **ngrok** - Webhooks (desarrollo)
- **Git & GitHub** - Control de versiones

## Arquitectura General
```
┌─────────────────────────────────────────────────────────┐
│                    FRONTEND (Next.js)                    │
│  Landing Page • Dashboard • Admin Panel                 │
└────────────┬──────────────┬──────────────┬──────────────┘
             │              │              │
        ┌────▼────┐   ┌────▼────┐   ┌────▼────┐
        │  Clerk  │   │ Convex  │   │ Sanity  │
        │  Auth   │   │Database │   │   CMS   │
        └─────────┘   └────┬────┘   └────┬────┘
                           │              │
                    ┌──────▼──────┐  ┌───▼────┐
                    │   Stripe    │  │Webhooks│
                    │  Payments   │  │        │
                    └─────────────┘  └────────┘
```

### Flujo de Datos Principal

1. **Usuario se registra** → Clerk → Convex crea registro
2. **Usuario crea tarea** → Convex valida límite → Guarda en DB
3. **Usuario alcanza límite** → Redirige a Stripe → Paga → Webhook actualiza a Premium
4. **Admin cambia límite en Sanity** → Webhook → Convex actualiza configuración

**Más detalles:** Ver [docs/architecture.md](./docs/architecture.md)

## Cómo Correrlo Localmente

### Prerequisitos

- Node.js 20+ 
- npm 10+
- Cuentas en: Clerk, Convex, Stripe, Sanity, ngrok

### Instalación Rápida
```bash
# 1. Clonar repositorio
git clone https://github.com/TU-USUARIO/todo-list-app.git
cd todo-list-app/todo-list

# 2. Instalar dependencias
npm install

# 3. Configurar variables de entorno
cp .env.example .env.local
# Editar .env.local con tus keys

# 4. Iniciar Convex
npx convex dev

# 5. Correr Next.js
npm run dev
```

### Variables de Entorno Requeridas
```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Convex
NEXT_PUBLIC_CONVEX_URL=

# Stripe
STRIPE_SECRET_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
NEXT_PUBLIC_STRIPE_PRICE_ID=
STRIPE_WEBHOOK_SECRET=

# Sanity
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

### Correr en Desarrollo

Necesitas **4 terminales:**
```bash
# Terminal 1: Next.js
npm run dev

# Terminal 2: Convex
npx convex dev

# Terminal 3: Stripe webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe

# Terminal 4: ngrok (para Sanity)
ngrok http 3000
```

**URLs:**
- App: http://localhost:3000
- Sanity Studio: http://localhost:3333 (en carpeta `todo-list-cms`)

**Guía detallada:** Ver [docs/setup.md](./docs/setup.md)

## Estructura del Proyecto
```
todo-list/
├── app/                    # Next.js App Router
│   ├── api/               # API Routes (webhooks)
│   ├── dashboard/         # Rutas protegidas
│   └── page.tsx           # Landing page
├── components/            # Componentes React
├── convex/                # Backend (Convex)
│   ├── schema.ts         # Database schema
│   ├── users.ts          # User functions
│   └── todos.ts          # Task functions
├── lib/                   # Utilidades
│   └── sanity/           # Cliente Sanity
├── docs/                  # Documentación
│   ├── architecture.md   # Arquitectura detallada
│   ├── decisions.md      # ADRs
│   ├── setup.md          # Guía de instalación
│   └── learnings.md      # Aprendizajes del equipo
└── .github/               # Configuración GitHub
    ├── ISSUE_TEMPLATE/
    ├── PULL_REQUEST_TEMPLATE.md
    └── CONTRIBUTING.md
```

## Roles de Usuario

| Rol | Límite de Tareas | Acceso Admin | Pago |
|-----|------------------|--------------|------|
| **User (Free)** | Configurable (ej: 5) | ❌ | Gratis |
| **User (Premium)** | Ilimitado | ❌ | $10/mes |
| **Admin** | Ilimitado | ✅ | Gratis |

## Contribuir

1. Crea un Issue describiendo el cambio
2. Fork el repositorio
3. Crea un branch: `git checkout -b feature/123-descripcion`
4. Commits siguiendo [Conventional Commits](./.github/COMMIT_CONVENTION.md)
5. Push: `git push origin feature/123-descripcion`
6. Abre un Pull Request hacia `develop`

**Guía completa:** [CONTRIBUTING.md](./.github/CONTRIBUTING.md)

## Documentación

- [ Arquitectura](./docs/architecture.md) - Diseño del sistema
- [ Decisiones](./docs/decisions.md) - ADRs
- [Setup](./docs/setup.md) - Instalación paso a paso
- [ Learnings](./docs/learnings.md) 

## Troubleshooting

### "Cannot find module 'convex'"
```bash
npm install convex
```

### "Clerk session not found"
Verifica que las keys de Clerk estén correctas en `.env.local`

### "Stripe webhook failed"
Asegúrate de que `stripe listen` esté corriendo

### "Sanity webhook timeout"
Verifica que `ngrok` esté activo y la URL actualizada en Sanity

**Más soluciones:** [docs/setup.md](./docs/setup.md#troubleshooting)

## License

MIT

## Autor

**[Tu Nombre]** - [GitHub](https://github.com/tu-usuario)

---

**¿Preguntas o problemas?** Abre un [Issue](https://github.com/tu-usuario/todo-list-app/issues) 💬