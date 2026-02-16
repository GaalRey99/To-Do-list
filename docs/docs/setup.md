# Guía de Instalación Detallada

Esta guía explica paso a paso cómo configurar el proyecto desde cero.

## Prerequisitos

### Software Requerido
- **Node.js:** v20.x o superior
- **npm:** v10.x o superior (viene con Node.js)
- **Git:** Para control de versiones
- **Editor:** VS Code (recomendado)

### Cuentas Necesarias
1. **Clerk** - https://clerk.com (Autenticación)
2. **Convex** - https://convex.dev (Backend/DB)
3. **Stripe** - https://stripe.com (Pagos)
4. **Sanity** - https://sanity.io (CMS)
5. **ngrok** - https://ngrok.com (Webhooks en desarrollo)

---

## Instalación Paso a Paso

### Paso 1: Clonar el Repositorio
```bash
git clone https://github.com/TU-USUARIO/todo-list-app.git
cd todo-list-app/todo-list
```

### Paso 2: Instalar Dependencias
```bash
npm install
```

Esto instalará:
- Next.js, React
- Convex, Clerk
- Stripe, Sanity
- Tailwind CSS
- Y todas las dependencias

---

## Configuración de Servicios

### 1. Configurar Clerk (Autenticación)

#### 1.1 Crear Aplicación
1. Ve a https://dashboard.clerk.com
2. Click en **"Create application"**
3. Nombre: `Todo List App`
4. Selecciona providers:
   - ✅ Email
   - ✅ Google
5. Click **"Create application"**

#### 1.2 Obtener Keys
1. En el dashboard, ve a **"API Keys"**
2. Copia:
   - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`
   - `CLERK_SECRET_KEY`

#### 1.3 Configurar URLs
En **"Paths"** (menú lateral):
- Sign-in URL: `/sign-in`
- Sign-up URL: `/sign-up`
- After sign-in: `/dashboard/tareas`
- After sign-up: `/dashboard/tareas`

---

### 2. Configurar Convex (Backend)

#### 2.1 Instalar CLI
```bash
npm install -g convex
```

#### 2.2 Inicializar Proyecto
```bash
npx convex dev
```

Esto:
1. Te pedirá crear cuenta (si es tu primera vez)
2. Creará un proyecto nuevo
3. Te dará la URL: `NEXT_PUBLIC_CONVEX_URL`

#### 2.3 Configurar Auth con Clerk
1. En Convex dashboard: https://dashboard.convex.dev
2. Ve a **"Settings"** → **"Authentication"**
3. Click **"Add Provider"** → **"Clerk"**
4. Pega tu Clerk Issuer URL (de Clerk dashboard → API Keys)

---

### 3. Configurar Stripe (Pagos)

#### 3.1 Crear Cuenta
1. Ve a https://dashboard.stripe.com/register
2. Completa el registro
3. Activa **"Test mode"** (toggle arriba a la derecha)

#### 3.2 Crear Producto
1. Ve a **"Products"** → **"Add product"**
2. Llena:
   - Name: `Plan Premium`
   - Description: `Tareas ilimitadas`
   - Pricing: `$10.00 USD`
   - Billing period: `Monthly`
3. Click **"Save product"**
4. **Copia el Price ID** (empieza con `price_...`)

#### 3.3 Obtener Keys
1. Ve a **"Developers"** → **"API keys"**
2. Copia:
   - `Publishable key` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `Secret key` → `STRIPE_SECRET_KEY`

#### 3.4 Configurar Webhook (Local)
```bash
# Instalar Stripe CLI
scoop install stripe
# O descarga: https://stripe.com/docs/stripe-cli

# Autenticar
stripe login

# Escuchar webhooks
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

Copia el **webhook secret** (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`

---

### 4. Configurar Sanity (CMS)

#### 4.1 Instalar Proyecto
```bash
cd ../todo-list-cms
npm install
```

#### 4.2 Iniciar Studio
```bash
npm run dev
```

Studio disponible en: http://localhost:3333

#### 4.3 Obtener Project ID
1. Ve a https://sanity.io/manage
2. Selecciona tu proyecto
3. Copia el **Project ID**

#### 4.4 Configurar CORS
1. En Sanity dashboard → **"API"** → **"CORS origins"**
2. Click **"Add CORS origin"**
3. Agrega: `http://localhost:3000`
4. Marca: ✅ **Allow credentials**
5. Save

#### 4.5 Poblar Contenido Inicial

En http://localhost:3333, crea:

**Landing Page:**
- Título: `Gestiona tus tareas de forma simple`
- Descripción: `Organiza tu día con nuestra app`
- CTA: `Comenzar gratis`
- Imagen: Sube una imagen hero

**Mensajes del Sistema:**
- Límite alcanzado: `Has alcanzado el límite de 5 tareas del plan gratuito. ¿Quieres actualizar a Premium?`
- Pago exitoso: `¡Pago exitoso! Ahora tienes tareas ilimitadas 🎉`
- Pago cancelado: `Pago cancelado. Puedes intentarlo cuando quieras`
- Error genérico: `Hubo un error. Intenta de nuevo.`

**Configuración de Planes:**
- Límite numérico: `5`
- Plan gratuito: `Gratis`
- Texto límite: `hasta 5 tareas`
- Plan premium: `Premium`
- Features: `Tareas ilimitadas`, `Sin anuncios`, `Soporte prioritario`

---

### 5. Configurar ngrok (Webhooks Sanity)

#### 5.1 Instalar
```bash
# Descarga: https://ngrok.com/download
# O con Chocolatey:
choco install ngrok
```

#### 5.2 Autenticar
```bash
ngrok config add-authtoken TU_TOKEN
```

(Token de https://dashboard.ngrok.com/get-started/your-authtoken)

#### 5.3 Iniciar Túnel
```bash
ngrok http 3000
```

Copia la URL: `https://abc123.ngrok-free.app`

#### 5.4 Configurar Webhook en Sanity
1. Ve a https://sanity.io/manage
2. Tu proyecto → **"API"** → **"Webhooks"**
3. **"Create webhook"**:
   - Name: `Update Task Limit`
   - URL: `https://tu-ngrok-url.ngrok-free.app/api/sanity-webhook`
   - Dataset: `production`
   - Trigger:  Create,  Update
   - Filter: `_type == "planSettings"`
   - API version: `v2021-03-25`
4. Save

---

## Crear Variables de Entorno

Crea `.env.local` en la raíz de `todo-list`:
```env
# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_xxxxx
CLERK_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up

# Convex
NEXT_PUBLIC_CONVEX_URL=https://xxxxx.convex.cloud
CONVEX_DEPLOYMENT=prod:xxxxx

# Stripe
STRIPE_SECRET_KEY=sk_test_xxxxx
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_xxxxx
NEXT_PUBLIC_STRIPE_PRICE_ID=price_xxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxx

# Sanity
NEXT_PUBLIC_SANITY_PROJECT_ID=xxxxx
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2024-01-01

# App
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

** IMPORTANTE:** Nunca commitees `.env.local` a Git (ya está en `.gitignore`)

---

## Correr el Proyecto

Necesitas **4 terminales abiertas:**

### Terminal 1: Next.js
```bash
cd todo-list
npm run dev
```
→ http://localhost:3000

### Terminal 2: Convex
```bash
cd todo-list
npx convex dev
```

### Terminal 3: Stripe Webhooks
```bash
stripe listen --forward-to localhost:3000/api/webhooks/stripe
```

### Terminal 4: ngrok (Sanity)
```bash
ngrok http 3000
```

### Terminal 5 (Opcional): Sanity Studio
```bash
cd todo-list-cms
npm run dev
```
→ http://localhost:3333

---

## Crear Usuario Admin

1. Regístrate en http://localhost:3000
2. Ve a https://dashboard.convex.dev
3. Data → tabla `users`
4. Busca tu usuario
5. Edita: `role` → cambiar de `"user"` a `"admin"`
6. Save
7. Recarga la app → ahora tienes acceso al panel admin

---

## Verificar Instalación

### Checklist:
- [ ] Next.js corre en puerto 3000
- [ ] Convex sincroniza cambios
- [ ] Puedes registrarte/iniciar sesión
- [ ] Puedes crear tareas
- [ ] Al crear 6ta tarea, aparece mensaje de límite
- [ ] Stripe CLI muestra eventos
- [ ] ngrok está corriendo
- [ ] Sanity Studio abre en 3333
- [ ] Admin puede ver panel de administrador

---

## Troubleshooting

### Error: "Cannot find module 'convex'"
```bash
npm install convex
```

### Error: "Clerk session not found"
- Verifica que las keys de Clerk estén correctas
- Recarga la página
- Cierra sesión y vuelve a iniciar

### Error: "Stripe webhook failed"
- Verifica que Stripe CLI esté corriendo
- Copia el nuevo webhook secret cada vez que reinicias CLI

### Error: "Sanity webhook timeout"
- Verifica que ngrok esté corriendo
- Actualiza la URL del webhook en Sanity si ngrok cambió la URL

### Error: "Task limit not working"
- Ve a Convex dashboard → Data → `settings`
- Verifica que exista registro con `key: "taskLimit"`
- Si no existe, crea una tarea desde admin para inicializar

---

## Próximos Pasos

Una vez todo funcione:
1. Lee [architecture.md](./architecture.md) para entender el sistema
2. Lee [decisions.md](./decisions.md) para contexto de decisiones
3. Lee [CONTRIBUTING.md](../.github/CONTRIBUTING.md) para contribuir
4. Crea tu primer Issue y PR de prueba

---

**¿Problemas?** Abre un Issue en GitHub con:
- Descripción del error
- Logs de las terminales
- Pasos para reproducir